// The site check behind designlounge.live/check. A person gives a URL; Cloudflare's browser opens it at phone and
// desktop size, the Lounge's review runs inside the page (dist/_check/analyze.js, built from mcp/src), and the report
// comes back with two screenshots. The Worker only steers the browser, so it stays inside the free plan's CPU.
//
//   POST /api/check {url, again?}   run a check, or return today's saved one
//   GET  /api/check?url=            a saved report, for share links (never starts a browser)
//   GET  /api/check/css?u=          a stylesheet from another site, passed through so the page can read it
//
// Limits, in the order a request meets them. The free plan gives 10 minutes of browser a day and 3 browsers at once.
// 1. Only public http(s) addresses on ports 80 and 443. No IP addresses, no local names.
// 2. A report under 24 hours old is returned as is. "Check again" works once it is 10 minutes old.
// 3. 3 checks a minute and 5 a day per visitor. A visitor is a hash of their address and the date; no address is kept.
// 4. 540 browser seconds a day for everyone together. After that the page says to come back tomorrow.
import puppeteer from '@cloudflare/puppeteer';

const DAILY_SECONDS = 540;
const PER_VISITOR_DAY = 5;
// Bump when the rules change what a report says. A saved report from older rules is never reused or shown.
const RULES_VERSION = 2;
const current = (r) => r && r.rules === RULES_VERSION;
const FRESH_S = 24 * 3600;
const AGAIN_AFTER_S = 600;
const KEEP_S = 30 * 24 * 3600;
const MAX_CSS = 3_000_000;
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 DesignLoungeCheck/1.0 (+https://www.designlounge.live/check)';

const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', ...extra } });
const problem = (code, message, status, extra) => json({ error: code, message }, status, extra);

/** The address to check, or an error a person can act on. The query string and hash are dropped. */
export function normalize(raw) {
  let s = String(raw || '').trim();
  if (!s) throw new Error('Type a website address, such as example.com.');
  if (s.length > 500) throw new Error('That address is too long.');
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(s) && !/^https?:\/\//i.test(s)) throw new Error('Only http and https addresses can be checked.');
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  let u;
  try { u = new URL(s); } catch { throw new Error('That does not look like a website address.'); }
  if (!/^https?:$/.test(u.protocol)) throw new Error('Only http and https addresses can be checked.');
  if (u.username || u.password) throw new Error('Addresses with a username or password are not checked.');
  if (u.port && !['80', '443'].includes(u.port)) throw new Error('Only the standard web ports can be checked.');
  const host = u.hostname.toLowerCase();
  if (/^\[|^\d+\.\d+\.\d+\.\d+$/.test(host)) throw new Error('Give the site by its name, not an IP address.');
  if (!host.includes('.') || /(?:^|\.)(?:localhost|local|internal|intranet|lan|home|corp|test|example|invalid)$/.test(host)) throw new Error(`${host} is not a public website.`);
  u.hash = ''; u.search = '';
  return u.href;
}
const keyOf = (href) => { const u = new URL(href); return `${u.hostname}${u.pathname.replace(/\/+$/, '') || '/'}`; };

async function visitor(request) {
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const day = new Date().toISOString().slice(0, 10);
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`design-lounge-check|${day}|${ip}`));
  return { ip, day, id: [...new Uint8Array(buf)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('') };
}

/** A stylesheet from another site, for the page under check. Only text/css, at most 3 MB, nothing kept. */
async function passCss(request) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET' } });
  let target;
  try { target = normalize(new URL(request.url).searchParams.get('u')); } catch { return new Response('bad address', { status: 400 }); }
  // normalize drops the query, which some stylesheets need for their version: put it back from the original.
  const original = new URL(new URL(request.url).searchParams.get('u'));
  target = new URL(target); target.search = original.search;
  let res;
  try { res = await fetch(target.href, { headers: { 'user-agent': UA, accept: 'text/css,*/*;q=0.1' }, redirect: 'follow', cf: { cacheTtl: 3600, cacheEverything: true } }); } catch { return new Response('unreachable', { status: 502 }); }
  const type = res.headers.get('content-type') || '';
  const length = Number(res.headers.get('content-length') || 0);
  if (!res.ok || !/text\/css/i.test(type) || length > MAX_CSS) return new Response('not a stylesheet', { status: 415, headers: { 'access-control-allow-origin': '*' } });
  return new Response(res.body, { status: 200, headers: { 'content-type': 'text/css; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=3600', 'x-robots-tag': 'noindex' } });
}

/** The page a bot wall serves instead of the site, by its status and title. */
function botWall(status, title) {
  if (/just a moment|attention required|access denied|are you a robot|verify you are human|captcha|request blocked|pardon our interruption|security check/i.test(title || '')) return true;
  return status === 403 || status === 429 || status === 503;
}

async function open(page, url) {
  let res = null;
  try { res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 }); } catch (e) { if (!/timeout/i.test(String(e?.message))) throw e; }
  await page.waitForNetworkIdle({ idleTime: 500, timeout: 6000 }).catch(() => {});
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  await new Promise((r) => setTimeout(r, 600));
  return res;
}

/** Add one of the check's scripts. By URL first (no Worker CPU); if the page refuses it, as its text from our files. */
async function inject(page, env, url) {
  try { await page.addScriptTag({ url }); }
  catch { await page.addScriptTag({ content: await (await env.ASSETS.fetch(new Request(url))).text() }); }
}

async function runCheck(browser, target, origin, env) {
  const page = await browser.newPage();
  await page.setUserAgent(UA);
  await page.setBypassCSP(true);
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e?.message || e).split('\n')[0].slice(0, 200)));
  const analyzer = `${origin}/_check/analyze.js`;

  // Phone first: its measurements go into the desktop pass, which runs the whole review.
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const first = await open(page, target);
  const status0 = first?.status() ?? 0;
  const title0 = await page.title().catch(() => '');
  if (!first) throw new Error('slow');
  if (botWall(status0, title0) && status0 >= 400) {
    return { blocked: true, status: status0, title: title0, final: page.url(), shots: { phone: await page.screenshot({ type: 'jpeg', quality: 55, encoding: 'base64' }) } };
  }
  await inject(page, env, analyzer);
  const phone = await page.evaluate(() => window.__DL.measure('phone'));
  const phoneShot = await page.screenshot({ type: 'jpeg', quality: 55, encoding: 'base64' });

  pageErrors.length = 0;
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false });
  const t0 = Date.now();
  const res = await open(page, target);
  const ms = Date.now() - t0;
  const status = res?.status() ?? status0;
  const title = await page.title().catch(() => '');
  if (botWall(status, title) && (status >= 400 || /just a moment|attention required|verify you are human/i.test(title))) {
    return { blocked: true, status, title, final: page.url(), shots: { web: await page.screenshot({ type: 'jpeg', quality: 55, encoding: 'base64' }), phone: phoneShot } };
  }
  await inject(page, env, analyzer);
  await inject(page, env, `${origin}/_check/axe.min.js`);
  const headers = res ? { 'x-robots-tag': res.headers()['x-robots-tag'] || '' } : {};
  const report = await page.evaluate((a) => window.__DL.run(a), { proxy: `${origin}/api/check/css`, phone, status, ms, headers, pageErrors: pageErrors.slice(0, 20) });
  report.shots = { web: await page.screenshot({ type: 'jpeg', quality: 55, encoding: 'base64' }), phone: phoneShot };
  report.final = page.url();
  return report;
}

export async function handleCheck(request, env, ctx) {
  const url = new URL(request.url);
  if (url.pathname === '/api/check/css') return passCss(request);
  if (url.pathname !== '/api/check') return problem('not-found', 'No such endpoint.', 404);
  if (!env.CHECKS || !env.BROWSER) return problem('not-ready', 'The site check is not set up on this server yet.', 503);

  if (request.method === 'GET') {
    let target;
    try { target = normalize(url.searchParams.get('url')); } catch (e) { return problem('bad-url', e.message, 400); }
    const saved = await env.CHECKS.get(`r:${keyOf(target)}`, 'json');
    return current(saved) ? json(saved) : json({ cached: false, url: target }, 404);
  }
  if (request.method !== 'POST') return problem('method', 'POST a URL to check it.', 405, { allow: 'GET, POST' });

  const raw = await request.text();
  if (raw.length > 2000) return problem('too-large', 'Send only the address.', 413);
  let body;
  try { body = JSON.parse(raw); } catch { return problem('bad-json', 'Send JSON: {"url": "example.com"}.', 400); }
  const { status, body: out } = await checkUrl(env, ctx, body.url, { again: Boolean(body.again), request, origin: url.origin });
  return json(out, status, status === 429 || status === 503 ? { 'retry-after': '60' } : {});
}

/**
 * One check with every limit applied, for /api/check and for the hosted MCP's check_ai_slop. Returns the HTTP status
 * and the body: a report, a saved report, or { error, message }. The MCP caller counts against the same daily budget.
 */
export async function checkUrl(env, ctx, rawUrl, { again = false, request, origin }) {
  if (!env.CHECKS || !env.BROWSER) return { status: 503, body: { error: 'not-ready', message: 'The site check is not set up on this server yet.' } };
  let target;
  try { target = normalize(rawUrl); } catch (e) { return { status: 400, body: { error: 'bad-url', message: e.message } }; }
  const key = keyOf(target);

  const v = await visitor(request);
  const [saved, used, mine] = await Promise.all([env.CHECKS.get(`r:${key}`, 'json'), env.CHECKS.get(`b:${v.day}`), env.CHECKS.get(`v:${v.id}`)]);
  const left = Math.max(0, PER_VISITOR_DAY - Number(mine || 0));
  const age = saved ? (Date.now() - Date.parse(saved.checkedAt)) / 1000 : Infinity;
  // A saved report costs nothing, so it does not count against the visitor.
  if (current(saved) && age < FRESH_S && !(again && age > AGAIN_AFTER_S)) return { status: 200, body: { ...saved, saved: true, remaining: left, perDay: PER_VISITOR_DAY } };

  if (env.CHECK_RATE) {
    const { success } = await env.CHECK_RATE.limit({ key: v.ip });
    if (!success) return { status: 429, body: { error: 'slow-down', message: 'That is a lot of checks in a minute. Wait a moment and try again.' } };
  }
  if (Number(used || 0) >= DAILY_SECONDS) return { status: 429, body: { error: 'budget', message: 'Today\'s free checks are used up. They reset at midnight UTC. Meanwhile, run the same review on your own machine with the Design Lounge MCP (npx -y design-lounge-mcp@latest).' } };
  if (Number(mine || 0) >= PER_VISITOR_DAY) return { status: 429, body: { error: 'visitor-limit', remaining: 0, perDay: PER_VISITOR_DAY, message: `You have run ${PER_VISITOR_DAY} checks today, the daily limit. Come back tomorrow, or run the review locally with the Design Lounge MCP (npx -y design-lounge-mcp@latest).` } };

  const started = Date.now();
  // The free plan runs three browsers at once. When they are busy, wait for one instead of turning the visitor away:
  // up to three tries over about 25 seconds. The page keeps their place and tries again after that.
  let browser, lastError = '';
  for (let attempt = 0; attempt < 3 && !browser; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 6000));
    try { browser = await Promise.race([puppeteer.launch(env.BROWSER), new Promise((_, no) => setTimeout(() => no(new Error('launch timeout')), 10000))]); }
    catch (e) { lastError = String(e?.message || e); if (!/429|limit|concurren|timeout/i.test(lastError)) break; }
  }
  if (!browser) {
    const busy = /429|limit|concurren|timeout/i.test(lastError);
    return { status: 503, body: { error: busy ? 'busy' : 'browser', remaining: left, perDay: PER_VISITOR_DAY, message: busy ? 'Every browser is busy with other checks right now. Try again in a minute.' : 'The browser did not start. Try again in a minute.' } };
  }
  let report;
  try { report = await runCheck(browser, target, origin, env); } catch (e) {
    const msg = String(e?.message || e);
    console.error('check failed', target, msg);
    report = { failed: true, message: /unreachable|ERR_NAME_NOT_RESOLVED|ERR_CONNECTION|net::/i.test(msg) ? `${new URL(target).hostname} did not answer. Check the address.` : 'The page did not finish loading in our browser.' };
  } finally { await browser.close().catch(() => {}); }

  const seconds = Math.ceil((Date.now() - started) / 1000);
  const done = { ...report, url: target, requested: rawUrl, checkedAt: new Date().toISOString(), seconds, rules: RULES_VERSION };
  // The browser time always counts against the day's budget. A visitor's check counts only when it gave them a report:
  // a site that did not answer, or a bot wall, is not one of their five.
  const counts = !done.failed && !done.blocked;
  done.remaining = counts ? Math.max(0, left - 1) : left;
  done.perDay = PER_VISITOR_DAY;
  const writes = [env.CHECKS.put(`b:${v.day}`, String(Number(used || 0) + seconds), { expirationTtl: 2 * 86400 })];
  if (counts) writes.push(env.CHECKS.put(`v:${v.id}`, String(Number(mine || 0) + 1), { expirationTtl: 86400 }));
  if (!done.failed) writes.push(env.CHECKS.put(`r:${key}`, JSON.stringify(done), { expirationTtl: KEEP_S }));
  ctx.waitUntil(Promise.all(writes));
  return { status: done.failed ? 502 : 200, body: done };
}
