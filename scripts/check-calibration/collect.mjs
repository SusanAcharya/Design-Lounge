// Step 1 of the site check's calibration (see README.md). Collect a dataset per site: served HTML, rendered HTML, CSS, measure() at both frames, axe, errors split by kind, site files.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const R = path.resolve(here, '..', '..');
const { chromium } = await import(`${R}/node_modules/playwright/index.mjs`);
const { measure } = await import(`${R}/mcp/src/render.mjs`);
const AXE = fs.readFileSync(`${R}/node_modules/axe-core/axe.min.js`, 'utf8');
const list = JSON.parse(fs.readFileSync(path.join(here, 'sites.json'), 'utf8')).map((s) => (s.path ? { ...s, path: path.join(R, s.path) } : s));
const OUT = path.join(here, 'data');
fs.mkdirSync(OUT, { recursive: true });
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 DesignLoungeCheck/0.1';
function serve(root) {
  const s = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } const ext = path.extname(f); r.writeHead(200, { 'content-type': { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' }[ext] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok({ s, origin: `http://127.0.0.1:${s.address().port}` })));
}
const browser = await chromium.launch();
async function one(item) {
  const dir = path.join(OUT, item.id);
  if (fs.existsSync(path.join(dir, 'meta.json'))) return;
  fs.mkdirSync(dir, { recursive: true });
  let local, target = item.url;
  if (item.path) { local = await serve(path.dirname(item.path)); target = `${local.origin}/`; }
  const meta = { ...item, target, frames: {}, errors: { page: [], console: [], requests: [] }, css: [] };
  try {
    for (const frame of ['web', 'phone']) {
      const size = frame === 'web' ? { width: 1280, height: 800 } : { width: 390, height: 844 };
      const ctx = await browser.newContext({ viewport: size, reducedMotion: 'reduce', deviceScaleFactor: 1, isMobile: frame === 'phone', hasTouch: frame === 'phone', userAgent: UA, bypassCSP: true });
      const tab = await ctx.newPage();
      const cssJobs = [];
      if (frame === 'web') {
        tab.on('pageerror', (e) => meta.errors.page.push(String(e.message).split('\n')[0].slice(0, 200)));
        tab.on('console', (m) => { if (m.type() === 'error') meta.errors.console.push(m.text().slice(0, 200)); });
        tab.on('requestfailed', (r) => meta.errors.requests.push(`${r.failure()?.errorText} ${r.url().slice(0, 120)}`));
        tab.on('response', (r) => { const ct = r.headers()['content-type'] || ''; if (/text\/css/.test(ct) && meta.css.length + cssJobs.length < 16) cssJobs.push(r.text().then((t) => ({ url: r.url(), text: t })).catch(() => null)); });
      }
      const t0 = Date.now();
      let res = null;
      try { res = await tab.goto(target, { waitUntil: 'load', timeout: 35000 }); } catch (e) { meta.errors.page.push('goto: ' + String(e.message).split('\n')[0]); }
      if (frame === 'web') {
        meta.status = res?.status() ?? 0; meta.finalUrl = tab.url(); meta.ms = Date.now() - t0;
        meta.headers = res ? res.headers() : {};
        try { fs.writeFileSync(path.join(dir, 'served.html'), res ? await res.text() : ''); } catch { fs.writeFileSync(path.join(dir, 'served.html'), ''); }
      }
      await tab.evaluate(() => document.fonts?.ready).catch(() => {});
      await tab.waitForTimeout(900);
      meta.frames[frame] = await tab.evaluate(measure, frame).catch((e) => ({ error: String(e.message).slice(0, 200) }));
      await tab.screenshot({ path: path.join(dir, `${frame}.jpg`), type: 'jpeg', quality: 55 }).catch(() => {});
      if (frame === 'web') {
        fs.writeFileSync(path.join(dir, 'rendered.html'), await tab.content().catch(() => ''));
        try { await tab.addScriptTag({ content: AXE }); meta.axe = await tab.evaluate(async () => { const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] }, resultTypes: ['violations'] }); return r.violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length })); }); } catch (e) { meta.axe = { error: String(e.message).slice(0, 120) }; }
        meta.css = (await Promise.all(cssJobs)).filter(Boolean);
        fs.writeFileSync(path.join(dir, 'css.json'), JSON.stringify(meta.css));
        meta.css = meta.css.map((c) => c.url);
        // Site files from the page's own origin, as the page sees them.
        meta.site = await tab.evaluate(async () => { const out = {}; for (const f of ['robots.txt', 'sitemap.xml', 'llms.txt']) { try { const r = await fetch('/' + f, { credentials: 'omit' }); const t = await r.text(); out[f] = { status: r.status, html: /<html|<!doctype html/i.test(t.slice(0, 500)), len: t.length, head: t.slice(0, 3000) }; } catch (e) { out[f] = { error: String(e) }; } } return out; }).catch(() => null);
      }
      await ctx.close();
    }
  } catch (e) { meta.fatal = String(e.message).slice(0, 300); }
  local?.s.close();
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 1));
  console.log('ok', item.id, meta.status, meta.fatal || '');
}
const queue = [...list];
await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await one(queue.shift()); }));
await browser.close();
console.log('ALL DONE');
