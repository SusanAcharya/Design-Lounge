// check_ai_slop across a whole site, on the person's own machine: sign in once if they give a login, follow the site's
// own links, and check every page at desktop and phone size with the same analysis as one page.
//
// A login stays in this process. It fills the sign-in form once, lives in the browser's memory for the crawl, and is
// never logged, written to disk, or returned. The crawl only follows links on the site's own origin, skips sign-out,
// delete and unsubscribe links and file downloads, and never submits a form other than the sign-in.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { measure } from './render-core.mjs';
import { siteFile, imageSize } from './html.mjs';
import { analyzePage } from './analyze.mjs';

const require = createRequire(import.meta.url);
const SKIP = /\/(?:log-?out|sign-?out|logoff|exit|delete|remove|destroy|unsubscribe|deactivate|cancel(?:-account)?)(?:[/?#]|$)|[?&](?:action|do)=(?:delete|remove|logout)|[?&]logout\b/i;
const FILES = /\.(?:pdf|zip|gz|png|jpe?g|gif|webp|avif|svg|ico|mp4|webm|mp3|wav|docx?|xlsx?|pptx?|csv|dmg|exe|apk)(?:$|[?#])/i;
const USER_FIELD = 'input[type="email"], input[autocomplete="username"], input[autocomplete="email"], input[name*="user" i], input[name*="email" i], input[name*="login" i], input[id*="user" i], input[id*="email" i], input[type="text"]';

async function chromium() {
  try { return (await import('playwright')).chromium; } catch { return null; }
}

/** The site's own links on the open page, the header and navigation first, without sign-out links or downloads. */
async function linksOn(page, origin) {
  const hrefs = await page.evaluate(() => {
    const first = [...document.querySelectorAll('header a[href], nav a[href]')].map((a) => a.href);
    const rest = [...document.querySelectorAll('main a[href], a[href]')].map((a) => a.href);
    return [...first, ...rest];
  }).catch(() => []);
  const out = [];
  for (const h of hrefs) {
    let u;
    try { u = new URL(h); } catch { continue; }
    if (u.origin !== origin || SKIP.test(u.pathname + u.search) || FILES.test(u.pathname)) continue;
    u.hash = '';
    if (!out.includes(u.href)) out.push(u.href);
  }
  return out;
}

async function signIn(context, login) {
  const page = await context.newPage();
  try {
    await page.goto(login.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    const user = page.locator(login.username_selector || USER_FIELD).first();
    const pass = page.locator(login.password_selector || 'input[type="password"]').first();
    if (!(await pass.count())) return 'No password field on the sign-in page. Give login_url as the page with the sign-in form.';
    if (login.username && (await user.count())) await user.fill(login.username);
    await pass.fill(login.password);
    const before = page.url();
    if (login.submit_selector) await page.locator(login.submit_selector).first().click();
    else await pass.press('Enter');
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(800);
    const stillThere = await page.locator('input[type="password"]').first().isVisible().catch(() => false);
    if (stillThere && page.url() === before) return 'The sign-in did not go through: the page still shows the password field. Check the login with the person, or give the field selectors.';
    return null;
  } finally { await page.close(); }
}

/**
 * Crawl from start and check each page. login: { url, username, password, username_selector?, password_selector?,
 * submit_selector? }. basicAuth: { username, password } for a staging site behind HTTP authentication.
 */
export async function crawlSite({ start, maxPages = 8, login = null, basicAuth = null }) {
  const browserType = await chromium();
  if (!browserType) return { error: 'Chromium is not installed. Ask the person, then run install_browser and try again.' };
  let browser;
  try { browser = await browserType.launch(); } catch (e) { return { error: `Chromium did not start (${String(e.message).split('\n')[0]}). Ask the person, then run install_browser.` }; }
  const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  const origin = new URL(start).origin;
  const pages = [];
  try {
    const web = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: 'reduce', ...(basicAuth ? { httpCredentials: basicAuth } : {}) });
    if (login) {
      const problem = await signIn(web, login);
      if (problem) return { error: problem };
    }
    const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: 'reduce', storageState: await web.storageState(), ...(basicAuth ? { httpCredentials: basicAuth } : {}) });
    const site = {};
    for (const f of ['robots.txt', 'sitemap.xml', 'llms.txt']) {
      try { const r = await web.request.get(`${origin}/${f}`); site[f] = siteFile(f, `${origin}/${f}`, { ok: r.ok(), status: r.status(), url: r.url(), body: (await r.text()).slice(0, 200_000) }); } catch { site[f] = { where: `${origin}/${f}`, missing: true, status: 0 }; }
    }
    const queue = [start], seen = new Set();
    while (queue.length && pages.length < maxPages) {
      const url = queue.shift();
      if (seen.has(url)) continue;
      seen.add(url);
      const tab = await web.newPage();
      const css = new Map(), pageErrors = [];
      tab.on('response', (r) => { if (/text\/css/.test(r.headers()['content-type'] || '') && css.size < 16) r.text().then((t) => css.set(r.url(), t)).catch(() => {}); });
      tab.on('pageerror', (e) => pageErrors.push(String(e.message).split('\n')[0].slice(0, 200)));
      const t0 = Date.now();
      let res = null;
      try { res = await tab.goto(url, { waitUntil: 'load', timeout: 30000 }); } catch {}
      const ms = Date.now() - t0;
      // A redirect off the site (to a sign-in provider, say) is not a page of this site.
      if (!res || new URL(tab.url()).origin !== origin) { await tab.close(); continue; }
      await tab.evaluate(() => document.fonts?.ready).catch(() => {});
      await tab.waitForTimeout(700);
      const servedHtml = await res.text().catch(() => '');
      const webFrame = await tab.evaluate(measure, 'web').catch(() => null);
      const renderedHtml = await tab.content().catch(() => servedHtml);
      let axe = null;
      try { await tab.addScriptTag({ content: AXE }); axe = await tab.evaluate(async () => { const r = await window.axe.run({ exclude: [['[data-review-ignore]']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] }, resultTypes: ['violations'] }); return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, count: v.nodes.length, targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) })); }); } catch {}
      const shot = pages.length < 4 ? await tab.screenshot({ type: 'jpeg', quality: 60 }).catch(() => null) : null;
      for (const l of await linksOn(tab, origin)) if (!seen.has(l) && !queue.includes(l)) queue.push(l);
      await tab.close();

      const ptab = await phone.newPage();
      let phoneFrame = null, phoneShot = null;
      try { await ptab.goto(url, { waitUntil: 'load', timeout: 30000 }); await ptab.waitForTimeout(500); phoneFrame = await ptab.evaluate(measure, 'phone'); if (!pages.length) phoneShot = await ptab.screenshot({ type: 'jpeg', quality: 60 }); } catch {}
      await ptab.close();

      const read = async (href, from) => { try { return css.get(new URL(href, from && /^https?:/.test(from) ? from : url).href) ?? null; } catch { return null; } };
      const imageInfo = async (href) => { try { const r = await web.request.get(new URL(href, url).href); if (!r.ok()) return { ok: false }; return { ok: true, size: imageSize(await r.body()) }; } catch { return { ok: false }; } };
      const report = await analyzePage({ url, status: res.status(), ms, headers: res.headers(), servedHtml: servedHtml || renderedHtml, renderedHtml, read, imageInfo, site, frames: { web: webFrame, phone: phoneFrame }, axe, pageErrors });
      pages.push({ url, report, shot, phoneShot });
    }
  } finally { await browser.close(); }
  if (!pages.length) return { error: `No page of ${origin} could be opened${login ? ' after signing in' : ''}.` };
  return { pages, signedIn: Boolean(login), origin };
}
