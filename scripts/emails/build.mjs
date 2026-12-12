#!/usr/bin/env node
// Builds the Design Lounge email library.
//   node scripts/emails/build.mjs                 check everything, write the outputs
//   node scripts/emails/build.mjs --check <file>  check one templates file, write nothing
// Outputs (skills/design-lounge/library/emails/):
//   email-library.json  concrete blocks documents + MJML per template, palette variants. No credit line. For
//                       platforms that vendor the library (schema blocks-v2).
//   exports.local.json (optional, not in git) lists private exports: the same library with names swapped and its own
//                       schema label, written to a path outside the published skill.
//   kit.json            palettes, layouts and template patterns (colours as roles) for the MCP tools, which fill
//                       any template with any palette at call time.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildPalettes } from './palettes.mjs';
import { LAYOUTS } from './layouts.mjs';
import { fill, withIds, docToMjml, CATEGORIES, MOODS, SCHEMA, docText, contrast } from '../../mcp/src/email.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const outDir = path.join(root, 'skills/design-lounge/library/emails');
const args = process.argv.slice(2);
const checkOnly = args[0] === '--check' ? path.resolve(args[1]) : null;

const BANNED = /\b(lorem|ipsum|seamless(ly)?|elevate|unlock|supercharge|game-?chang\w*|revolutioni[sz]\w*|cutting-edge|delve|leverage|robust|stunning|sleek|world-class|best-in-class|synergy|empower\w*)\b/i;
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

const palettes = buildPalettes();
const P = new Map(palettes.map((p) => [p.id, p]));

async function load(file) {
  const mod = await import(pathToFileURL(file).href);
  return (mod.default || []).map((t) => ({ ...t, file: path.basename(file) }));
}

function findUndefined(v, at = '') {
  if (v === undefined || v === null) return at || 'value';
  if (typeof v === 'string' && /undefined|NaN/.test(v)) return `${at} ("${v.slice(0, 40)}")`;
  if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) { const r = findUndefined(v[i], `${at}[${i}]`); if (r) return r; } }
  else if (typeof v === 'object') { for (const [k, x] of Object.entries(v)) { if (k === 'color' && x === undefined) continue; const r = findUndefined(x, `${at}.${k}`); if (r) return r; } }
  return null;
}

function check(t, seen) {
  const errs = [];
  const e = (m) => errs.push(`${t.file} › ${t.id || '?'}: ${m}`);
  for (const k of ['id', 'name', 'category', 'mood', 'layout', 'theme', 'subject', 'previewText', 'copy']) if (!t[k]) e(`missing ${k}`);
  if (errs.length) return { errs };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id)) e('id must be kebab-case');
  if (seen.has(t.id)) e(`duplicate id (also in ${seen.get(t.id)})`);
  seen.set(t.id, t.file);
  if (!CATEGORIES.includes(t.category)) e(`category "${t.category}" not in ${CATEGORIES.join('|')}`);
  if (!MOODS.includes(t.mood)) e(`mood "${t.mood}" not in ${MOODS.join('|')}`);
  const layout = LAYOUTS[t.layout];
  if (!layout) { e(`layout "${t.layout}" not in ${Object.keys(LAYOUTS).join('|')}`); return { errs }; }
  const pal = P.get(t.theme);
  if (!pal) { e(`theme "${t.theme}" not in ${[...P.keys()].join('|')}`); return { errs }; }
  if (!pal.moods.includes(t.mood)) e(`theme ${t.theme} suits ${pal.moods.join('/')}, not ${t.mood}; pick one of: ${palettes.filter((p) => p.moods.includes(t.mood)).map((p) => p.id).join(', ')}`);
  let blocks;
  try { blocks = layout.build(t.copy); } catch (err) { e(`layout ${t.layout} failed on this copy: ${err.message}`); return { errs }; }
  const bad = findUndefined(blocks);
  if (bad) e(`copy is missing a field layout ${t.layout} needs (at blocks${bad}). Layout uses: ${layout.build.toString().match(/c\.[a-zA-Z]+/g)?.filter((v, i, a) => a.indexOf(v) === i).join(', ')}`);
  const pattern = { blocks };
  const words = [t.subject, t.previewText, bad ? '' : docText({ blocks })].join('\n');
  if (BANNED.test(words)) e(`banned word: "${words.match(BANNED)[0]}"`);
  if (EMOJI.test(words)) e('emoji');
  if (words.includes('`')) e('backticks: email text has no code style; use **bold** for commands and keys');
  if (/—|–/.test(words)) e('em or en dash: use a comma, colon, full stop or "to"');
  if (/\{\{\s*first_name\s*\}\}/.test(words)) e('first_name needs a fallback: {{first_name | there}}');
  if (/unsubscribe_url|company_address/.test(words)) e('no unsubscribe_url / company_address: the platform adds them');
  if (/https?:\/\/(?!example\.com)/.test(JSON.stringify(blocks))) e('links must be https://example.com...');
  // brand / signoff: the made-up company name and the signer's name, which a platform swaps for the sender's own.
  const everything = [t.subject, t.previewText, bad ? '' : docText({ blocks })].join('\n');
  if (t.brand && !everything.includes(t.brand)) e(`brand "${t.brand}" does not appear in the copy`);
  if (t.signoff && !everything.includes(t.signoff)) e(`signoff "${t.signoff}" does not appear in the copy`);
  // A platform swaps these as whole strings: they must never sit inside a longer word ("Anna" in "Annabel").
  for (const name of [t.brand, t.signoff].filter(Boolean)) {
    const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const inside = new RegExp(`[A-Za-z0-9]${esc}|${esc}(?![’']s\\b)[A-Za-z0-9]`);
    if (inside.test(everything)) e(`"${name}" appears inside a longer word: ${everything.match(inside)[0]}`);
  }
  if (t.brand && t.signoff && (t.brand.includes(t.signoff) || t.signoff.includes(t.brand))) e('brand and signoff overlap');
  if (t.layout === 'plain-note' && !/\]\(https:\/\/example\.com/.test(JSON.stringify(t.copy.body || ''))) e('plain-note needs one inline [link](https://example.com/...) in its body');
  // Word targets per category (v5): a template reads like a full email a real company sent.
  const MIN = { newsletter: 300, digest: 300, onboarding: 150, welcome: 150, 'product-launch': 180, 'feature-update': 180, announcement: 180, 'promo-sale': 120, 'holiday-seasonal': 120, 'event-webinar': 150, notice: 90, 're-engagement': 100, 'feedback-survey': 100, milestone: 100 };
  const MAX = { newsletter: 650, digest: 650 };
  const count = (bad ? '' : docText({ blocks })).replace(/\]\([^)]*\)/g, ']').split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;
  if (process.env.EMAIL_WORDS !== 'off' && count < (MIN[t.category] || 0)) e(`${count} words; ${t.category} needs at least ${MIN[t.category]}`);
  if (count > (MAX[t.category] || 400)) e(`${count} words; ${t.category} allows at most ${MAX[t.category] || 400}`);
  // Postwick: only the claims in scripts/emails/PLATFORM-FACTS.md (corrections section).
  if (t.brand === 'Postwick') {
    const P = [
      [t.signoff && t.signoff !== 'Mara', 'a Postwick email is signed by Mara or "The Postwick team"'],
      // "Claude Code" is a true fact; any other code is an invented offer.
      [/\b(FIRSTSEND|BLACKFRIDAY|GROWTH50|YEARLY26)\b|(?<!Claude )\b[Cc]ode\b/.test(everything) && !/Founding 20/.test(everything), 'no invented Postwick codes or offers'],
      [/Sessions|Sign out everywhere|Settings, Data|Settings → Data/i.test(everything), 'no Sessions page, Sign out everywhere or Settings → Data'],
      [/roadmap|in progress|planned|coming soon|\bFixed\b|\bwebinar\b|\blive session\b/i.test(everything), 'no roadmap, release history, fixes or webinars for Postwick'],
      [/sign up free|start (your )?free trial|free trial/i.test(everything), 'invite-only: use "Request an invite" or "Open your workspace"'],
      [/export is ready|export ready/i.test(everything), 'contact export downloads straight away'],
      [/\*\*Extra emails|Extra emails, (January|February|March|April|May|June|July|August|September|October|November|December)|billed on your next invoice|charged to your card for extra/i.test(everything), 'extra emails are invoiced separately after the month, never on the card invoice'],
      [['changelog', 'roadmap', 'agenda', 'event-ticket', 'ticket'].includes(t.layout) || t.category === 'event-webinar', 'changelog, roadmap and event layouts use invented brands'],
    ];
    for (const [bad, why] of P) if (bad) e(`Postwick: ${why}`);
  }
  if (t.subject.length > 70) e(`subject is ${t.subject.length} chars (max 70)`);
  if (t.previewText.length > 110) e('previewText over 110 chars');
  // Every palette that suits the mood must fill this legibly.
  for (const p of palettes.filter((x) => x.moods.includes(t.mood))) {
    if (bad) break;
    const doc = fill(pattern, p);
    for (const b of doc.blocks) if (b.type === 'section' && contrast(b.textColor, b.background) < 4.5) e(`section text unreadable with palette ${p.id}`);
  }
  return { errs, pattern };
}

const files = checkOnly ? [checkOnly] : fs.readdirSync(path.join(here, 'templates')).filter((f) => f.endsWith('.mjs')).sort().map((f) => path.join(here, 'templates', f));
const seen = new Map();
const all = [];
const errors = [];
for (const f of files) for (const t of await load(f)) { const r = check(t, seen); errors.push(...r.errs); if (!r.errs.length) all.push({ ...t, pattern: r.pattern }); }

const layoutUse = {};
for (const t of all) layoutUse[t.layout] = (layoutUse[t.layout] || 0) + 1;
console.log(`${all.length} templates ok, ${errors.length} problems.`);
if (errors.length) { console.log(errors.map((x) => `  ✗ ${x}`).join('\n')); process.exitCode = 1; }
if (checkOnly || errors.length) process.exit();

// Variants: up to four other palettes that suit the mood, spread over light and dark, picked the same way each time.
function variantsFor(t) {
  const fit = palettes.filter((p) => p.moods.includes(t.mood) && p.id !== t.theme);
  const h = [...t.id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const sorted = fit.map((p, i) => ({ p, k: (h ^ ((i + 1) * 2654435761)) >>> 0 })).sort((a, b) => a.k - b.k).map((x) => x.p);
  const light = sorted.filter((p) => p.mode === 'light'), dark = sorted.filter((p) => p.mode === 'dark');
  const pick = [...light.slice(0, 3), ...dark.slice(0, 1)];
  return (pick.length >= 4 ? pick : sorted.slice(0, 4)).slice(0, 4);
}

const templates = all.map((t) => {
  const doc = withIds(fill(t.pattern, P.get(t.theme)), t.id);
  return {
    id: t.id, name: t.name, category: t.category, mood: t.mood, tags: t.tags || [], subject: t.subject, previewText: t.previewText,
    ...(t.brand ? { sampleBrand: t.brand } : {}), ...(t.signoff ? { sampleSignoff: t.signoff } : {}),
    layout: t.layout, sections: LAYOUTS[t.layout].sections, themeId: t.theme,
    doc, mjml: docToMjml(doc, { credit: false }),
    variants: variantsFor(t).map((p) => ({ themeId: p.id, doc: withIds(fill(t.pattern, p), t.id) })),
  };
});

fs.mkdirSync(outDir, { recursive: true });
const themes = palettes.map((p) => ({ id: p.id, name: p.name, mood: p.mood, moods: p.moods, mode: p.mode, theme: p.theme }));
fs.writeFileSync(path.join(outDir, 'email-library.json'), JSON.stringify({ version: 1, schema: SCHEMA, generatedAt: new Date().toISOString().slice(0, 10), counts: { templates: templates.length, themes: themes.length, layouts: Object.keys(layoutUse).length }, themes, templates }, null, 1));
fs.writeFileSync(path.join(outDir, 'kit.json'), JSON.stringify({
  version: 1, schema: SCHEMA,
  palettes,
  layouts: Object.entries(LAYOUTS).map(([id, l]) => ({ id, name: l.name, use: l.use, sections: l.sections })),
  templates: all.map((t) => ({ id: t.id, name: t.name, brand: t.brand, signoff: t.signoff, category: t.category, mood: t.mood, tags: t.tags || [], subject: t.subject, previewText: t.previewText, layout: t.layout, themeId: t.theme, copy: t.copy, pattern: t.pattern })),
}));
// Private exports (exports.local.json, not in git): [{ "out": "path", "schema": "label", "replace": { "From": "To" } }].
const exportsFile = path.join(here, 'exports.local.json');
if (fs.existsSync(exportsFile)) {
  const lib = fs.readFileSync(path.join(outDir, 'email-library.json'), 'utf8');
  for (const x of JSON.parse(fs.readFileSync(exportsFile, 'utf8'))) {
    let text = lib.replace(`"schema": "${SCHEMA}"`, `"schema": "${x.schema || SCHEMA}"`);
    for (const [from, to] of Object.entries(x.replace || {})) text = text.split(from).join(to);
    const out = path.resolve(root, x.out);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, text);
    console.log(`Private export: ${path.relative(root, out)}`);
  }
}
const kb = (f) => Math.round(fs.statSync(path.join(outDir, f)).size / 1024);
console.log(`Wrote emails/email-library.json (${kb('email-library.json')} KB) and emails/kit.json (${kb('kit.json')} KB). ${palettes.length} palettes, layouts used: ${JSON.stringify(layoutUse)}`);
