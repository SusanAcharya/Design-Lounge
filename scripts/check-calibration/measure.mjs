// Step 2 of the calibration (see README.md). Run the public analyzePage over the dataset exactly as the browser will, and measure the giveaway rates.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const M = path.resolve(here, '..', '..', 'mcp', 'src');
const { analyzePage } = await import(`${M}/analyze.mjs`);
const { siteFile } = await import(`${M}/html.mjs`);
const DATA = path.join(here, 'data');
// Sites that did not load (a bot wall, a 404, an empty response) say nothing about the rules: leave them out.
const usable = (m, served) => !m.fatal && m.status > 0 && m.status < 400 && served.length > 500;
const NEUTRAL = process.argv.includes('--custom-domains');
const rows = [];
for (const id of fs.readdirSync(DATA)) {
  const dir = path.join(DATA, id);
  if (!fs.existsSync(path.join(dir, 'meta.json'))) continue;
  const m = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  if (!usable(m, fs.readFileSync(path.join(dir, 'served.html'), 'utf8'))) { console.log('skipped', id, m.status); continue; }
  const css = JSON.parse(fs.readFileSync(path.join(dir, 'css.json'), 'utf8'));
  const byUrl = new Map(css.map((c) => [c.url, c.text]));
  const base = m.finalUrl || m.target;
  const site = {};
  for (const f of ['robots.txt', 'sitemap.xml', 'llms.txt']) { const s = m.site?.[f]; site[f] = s ? siteFile(f, f, { ok: s.status === 200, status: s.status, body: s.head }) : { missing: true, unknown: true }; }
  // Local benchmark pages were served from 127.0.0.1; give them a neutral public URL so no host rule applies.
  // --custom-domains: every site on a neutral address, so only the page itself can give a builder away.
  const url = m.path || NEUTRAL ? `https://example-${id}.test/` : base;
  const r = await analyzePage({
    url, status: m.status, ms: m.ms, headers: m.headers || {},
    servedHtml: fs.readFileSync(path.join(dir, 'served.html'), 'utf8'), renderedHtml: fs.readFileSync(path.join(dir, 'rendered.html'), 'utf8'),
    read: async (href, from) => { try { return byUrl.get(new URL(href, from && /^https?:/.test(from) ? from : base).href) ?? null; } catch { return null; } },
    imageInfo: async () => ({ ok: true, size: { width: 1200, height: 630 } }), site, frames: m.frames, axe: Array.isArray(m.axe) ? m.axe : null, pageErrors: m.errors.page,
  });
  // Every finding the public report could show, as level:id. Serious accessibility errors count once, as a11y-serious.
  const shown = [...r.craft.findings, ...r.suggestions, ...r.search.findings];
  const ids = [...new Set([...r.giveaways.map((g) => g.id), ...shown.map((f) => f.id), ...(shown.some((f) => f.id.startsWith('axe-') && f.level === 'fail') ? ['a11y-serious'] : [])])];
  rows.push({ id, group: m.group, tier: r.verdict.tier, points: r.verdict.points, giveaways: r.giveaways.map((g) => g.id), ids, craft: r.craft.score, nSug: r.suggestions.length, passes: r.passes.length, search: r.search });
}
fs.writeFileSync(path.join(here, NEUTRAL ? 'results-custom-domains.json' : 'results.json'), JSON.stringify(rows, null, 1));
const H = rows.filter((r) => ['good', 'plain', 'tailwind'].includes(r.group)), A = rows.filter((r) => r.group.startsWith('ai'));
const pct = (g, id) => Math.round((100 * g.filter((r) => r.giveaways.includes(id)).length) / g.length);
console.log('human', H.length, 'ai', A.length);
for (const id of ['fingerprint', 'js-shell', 'shadcn', 'lucide', 'dash-density', 'star-rows', 'icon-tiles', 'tiny-labels']) console.log(id.padEnd(14), pct(A, id), pct(H, id));
const tiers = (g) => g.reduce((o, r) => ({ ...o, [r.tier]: (o[r.tier] || 0) + 1 }), {});
console.log('AI tiers', tiers(A)); console.log('human tiers', tiers(H));
console.log('human not few:', H.filter((r) => r.tier !== 'few').map((r) => `${r.id}:${r.tier}:${r.points}`).join(' '));
console.log('AI few:', A.filter((r) => r.tier === 'few').map((r) => r.id).join(' '));
for (const g of ['lounge', 'subject']) console.log(g, rows.filter((r) => r.group === g).map((r) => `${r.id}:${r.tier}`).join(' '));

// --write: the rate of every finding (mcp/src/review-rates.mjs), read by the website, the site check and check_ai_slop.
if (process.argv.includes('--write')) {
  const all = [...new Set(rows.flatMap((r) => r.ids))].sort();
  const rate = (g, id) => Math.round((100 * g.filter((r) => r.ids.includes(id)).length) / g.length);
  const out = { date: new Date().toISOString().slice(0, 10), ai: A.length, human: H.length, rates: Object.fromEntries(all.map((id) => [id, [rate(A, id), rate(H, id)]])) };
  const head = '// The rate of every review finding on the calibration sample: the percent of AI-built and of hand-made sites where\n// the review raised it. Written by scripts/check-calibration/measure.mjs --custom-domains --write. Do not edit by hand.\n// The website (/review, /ai-slop, the homepage), the site check and the check_ai_slop tool all read this one file.\n';
  fs.writeFileSync(path.resolve(here, '..', '..', 'mcp', 'src', 'review-rates.mjs'), `${head}export default ${JSON.stringify(out, null, 1)};\n`);
  console.log(`wrote mcp/src/review-rates.mjs: ${all.length} rules`);
}
