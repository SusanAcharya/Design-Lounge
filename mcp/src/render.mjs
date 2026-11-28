// Open the page in Chromium at the frame sizes from Look in practice.md, with reduced motion on, and measure what a
// screenshot can hide: sideways scroll, faces in use, label count, the primary buttons, tap targets, contrast.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { measure, renderFindings } from './render-core.mjs';

export { measure, renderFindings };

const require = createRequire(import.meta.url);
const FRAMES = { web: { width: 1280, height: 800 }, phone: { width: 390, height: 844 } };

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.mp4': 'video/mp4', '.webm': 'video/webm', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm' };

/** Serve a folder on 127.0.0.1, the way a static host would: / is index.html, /about is about.html or about/index.html. */
function serve(root) {
  const server = http.createServer((req, res) => {
    let url;
    try { url = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400); return res.end(); }
    // Resolve after decoding, then require the root itself or a path under it, so %2F..%2F and a sibling folder
    // that shares the root's name (site-old next to site) are both refused. Dotfiles (.env, .git) are never served; .well-known is.
    let file = path.resolve(root, '.' + path.sep + url);
    const base = path.resolve(root);
    if ((file !== base && !file.startsWith(base + path.sep)) || file.slice(base.length).split(path.sep).some((seg) => seg.startsWith('.') && seg !== '.well-known')) { res.writeHead(403); return res.end(); }
    const tries = [file, path.join(file, 'index.html'), `${file}.html`];
    file = tries.find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
    if (!file) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, origin: `http://127.0.0.1:${server.address().port}` })));
}

async function chromium() {
  try { return (await import('playwright')).chromium; } catch { return null; }
}

export async function renderChecks(page, { outDir, runAxe = true } = {}) {
  const browserType = await chromium();
  if (!browserType) return { skipped: 'Playwright is not installed. Run `npm i -D playwright && npx playwright install chromium` to turn on the rendered checks.' };
  let target, tmp, local;
  if (page.kind === 'url') target = page.url;
  else {
    let root = page.dir, name = path.basename(page.file || 'index.html');
    if (page.kind === 'html') { tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'design-lounge-')); fs.writeFileSync(path.join(tmp, 'index.html'), page.html); root = tmp; name = 'index.html'; }
    local = await serve(root);
    target = `${local.origin}/${name === 'index.html' ? '' : encodeURIComponent(name)}`;
  }

  const dir = outDir || path.join(os.tmpdir(), 'design-lounge', `${(page.label || 'page').replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/gi, '-').slice(0, 60)}-${Date.now().toString(36)}`);
  fs.mkdirSync(dir, { recursive: true });
  let browser;
  try { browser = await browserType.launch(); } catch (e) {
    local?.server.close();
    const missing = /Executable doesn't exist|install/i.test(String(e.message));
    return { skipped: missing ? 'Chromium is not installed yet. Ask the person, then call install_browser (about 100 MB, once) and review again.' : `Chromium did not start (${String(e.message).split('\n')[0]}).` };
  }
  const F = [];
  const frames = {}, shots = [], images = [], errors = [], pageErrors = [];
  let renderedHtml = null;
  let axe = null;
  try {
    for (const [name, size] of Object.entries(FRAMES)) {
      const ctx = await browser.newContext({ viewport: size, reducedMotion: 'reduce', deviceScaleFactor: 1, isMobile: name === 'phone', hasTouch: name === 'phone' });
      const tab = await ctx.newPage();
      tab.on('pageerror', (e) => { errors.push(`${name}: ${String(e.message).split('\n')[0]}`); if (name === 'web') pageErrors.push(String(e.message).split('\n')[0].slice(0, 200)); });
      tab.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errors.push(`${name}: ${m.text().slice(0, 160)}`); });
      tab.on('response', (r) => { if (r.status() >= 400) errors.push(`${name}: ${r.status()} ${r.url().replace(/^http:\/\/127\.0\.0\.1:\d+/, '')}`); });
      tab.on('requestfailed', (r) => { if (!/favicon/.test(r.url())) errors.push(`${name}: ${r.failure()?.errorText || 'failed'} ${r.url().replace(/^http:\/\/127\.0\.0\.1:\d+/, '')}`); });
      try { await tab.goto(target, { waitUntil: 'load', timeout: 30000 }); } catch (e) { errors.push(`${name}: ${String(e.message).split('\n')[0]}`); }
      await tab.evaluate(() => document.fonts?.ready).catch(() => {});
      await tab.waitForTimeout(700);
      frames[name] = await tab.evaluate(measure, name);
      const file = path.join(dir, `${name}-${size.width}x${size.height}.png`);
      await tab.screenshot({ path: file });
      shots.push(file);
      // A small JPEG of the same frame goes back inline, so the agent sees the page without opening a file.
      images.push({ frame: name, data: await tab.screenshot({ type: 'jpeg', quality: 70 }) });
      if (name === 'web') {
        // The page as a person sees it, for check_ai_slop's giveaways (component kits, icon sets, builder marks).
        renderedHtml = await tab.content().catch(() => null);
        const full = path.join(dir, `web-full-${size.width}.png`);
        await tab.screenshot({ path: full, fullPage: true, timeout: 15000 }).then(() => shots.push(full)).catch(() => {});
        if (runAxe) {
          try {
            await tab.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
            axe = await tab.evaluate(async () => {
              const r = await window.axe.run({ exclude: [['[data-review-ignore]']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] }, resultTypes: ['violations'] });
              return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, count: v.nodes.length, targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
            });
          } catch (e) { axe = { error: String(e.message).split('\n')[0] }; }
        }
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
    local?.server.close();
    if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
  }

  F.push(...renderFindings(frames, axe, errors));
  return { findings: F, frames, shots, images, dir, axe: Array.isArray(axe) ? axe.length : axe, axeList: Array.isArray(axe) ? axe : null, renderedHtml, pageErrors };
}
