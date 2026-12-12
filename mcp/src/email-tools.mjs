// The email tools: get_email_direction, browse_emails, get_email, compose_email.
// They read library/emails/kit.json (palettes, layouts, template patterns) and fill any template with any palette.
// The credit line ("Designed using Design Lounge") is on by default; credit: false or DESIGN_LOUNGE_EMAIL_CREDIT=off
// leaves it out. Platforms that vendor the library (library/emails/email-library.json) get it without the credit.
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { fill, withIds, docToMjml, CATEGORIES, MOODS, SCHEMA, CREDIT_LINE, FONT_STACKS, isHex, readableOn, contrast } from './email.mjs';
import { terms } from './library.mjs';
import { LAYOUTS } from './email-layouts.mjs';

let KIT = null;
export function emailKit(lib) {
  if (KIT) return KIT;
  const file = path.join(lib.lib, 'emails', 'kit.json');
  if (!fs.existsSync(file)) return null;
  KIT = JSON.parse(fs.readFileSync(file, 'utf8'));
  KIT.byId = new Map(KIT.templates.map((t) => [t.id, t]));
  KIT.paletteById = new Map(KIT.palettes.map((p) => [p.id, p]));
  KIT.layoutById = new Map(KIT.layouts.map((l) => [l.id, l]));
  return KIT;
}

const creditDefault = () => !/^(off|0|false|no)$/i.test(process.env.DESIGN_LOUNGE_EMAIL_CREDIT || '');

const MOOD_WORDS = {
  simple: 'plain basic straightforward', professional: 'corporate business formal b2b finance legal serious', minimal: 'minimalist quiet spare whitespace',
  subtle: 'soft gentle muted calm understated', editorial: 'magazine newsletter journal writerly serif', bold: 'loud strong big confident punchy',
  funky: 'retro groovy quirky fun colourful colorful wild', playful: 'fun friendly cute kids cheerful', cool: 'dark night sleek calm blue',
  luxury: 'luxe premium elegant fashion high-end fine', brutalist: 'raw blunt brutal stark harsh', warm: 'cosy cozy food cafe craft earthy', techy: 'developer dev saas technical api terminal engineering',
};

function score(t, q) {
  const hay = [t.name, t.category, t.mood, t.layout, t.subject, ...(t.tags || []), MOOD_WORDS[t.mood]].join(' ').toLowerCase();
  return q.reduce((s, w) => s + (hay.includes(w) ? (t.category.includes(w) || t.mood === w ? 3 : 1) : 0), 0);
}

function guessMood(words) {
  for (const m of MOODS) if (words.includes(m)) return m;
  for (const [m, w] of Object.entries(MOOD_WORDS)) if (w.split(' ').some((x) => words.includes(x))) return m;
  return null;
}
function guessCategory(words) {
  const alias = { launch: 'product-launch', release: 'product-launch', sale: 'promo-sale', discount: 'promo-sale', offer: 'promo-sale', coupon: 'promo-sale', webinar: 'event-webinar', event: 'event-webinar', invite: 'event-webinar', winback: 're-engagement', inactive: 're-engagement', survey: 'feedback-survey', feedback: 'feedback-survey', nps: 'feedback-survey', review: 'feedback-survey', changelog: 'feature-update', update: 'feature-update', receipt: 'notice', invoice: 'notice', password: 'notice', security: 'notice', order: 'notice', holiday: 'holiday-seasonal', christmas: 'holiday-seasonal', seasonal: 'holiday-seasonal', anniversary: 'milestone', thanks: 'milestone', roundup: 'digest', weekly: 'digest', welcome: 'welcome', onboarding: 'onboarding', newsletter: 'newsletter', announcement: 'announcement' };
  for (const w of words) if (CATEGORIES.includes(w)) return w;
  for (const w of words) if (alias[w]) return alias[w];
  return null;
}

/** A palette from the kit, optionally overridden by the sender's brand. */
function paletteWith(kit, id, brand) {
  const base = kit.paletteById.get(id);
  if (!base) return null;
  if (!brand) return base;
  const theme = { ...base.theme };
  const roles = { ...base.roles };
  if (isHex(brand.accent)) { theme.accent = brand.accent; theme.buttonText = readableOn(brand.accent); roles.brand = brand.accent; roles.brandText = readableOn(brand.accent); roles.brandButton = roles.brandText; roles.brandButtonText = brand.accent; if (contrast(brand.accent, theme.surface) >= 4.5) roles.hi = brand.accent; }
  if (isHex(brand.background)) theme.background = brand.background;
  if (isHex(brand.surface)) theme.surface = brand.surface;
  if (isHex(brand.text)) theme.text = brand.text;
  for (const k of ['font', 'headingFont']) if (brand[k] && FONT_STACKS[brand[k]]) theme[k] = brand[k];
  if (Number.isFinite(brand.radius)) theme.radius = Math.max(0, Math.min(28, Math.round(brand.radius)));
  for (const k of ['softButton', 'bandButton', 'popButton', 'deepButton']) {
    const bg = roles[k.replace('Button', '')];
    if (roles[k] === base.theme.accent) roles[k] = contrast(theme.accent, bg) >= 3 ? theme.accent : roles[`${k.replace('Button', '')}Text`];
    roles[`${k}Text`] = readableOn(roles[k]);
  }
  return { ...base, theme, roles };
}

function render(kit, pattern, palette, credit, seed) {
  const doc = withIds(fill(pattern, palette), seed);
  if (credit) doc.footer = [doc.footer, CREDIT_LINE].filter(Boolean).join('\n');
  return { doc, mjml: docToMjml({ ...doc, footer: '' }, { credit }) };
}

const brandShape = z.object({
  accent: z.string().optional().describe('Brand colour #RRGGBB: buttons, links, the brand band'),
  background: z.string().optional(), surface: z.string().optional(), text: z.string().optional(),
  font: z.enum(Object.keys(FONT_STACKS)).optional(), headingFont: z.enum(Object.keys(FONT_STACKS)).optional(),
  radius: z.number().optional(),
}).optional().describe('The sender\'s brand, laid over the palette. Section colours keep the palette; buttons are re-checked for contrast');

export function registerEmailTools(server, { lib, text, fail }) {
  const kit = () => emailKit(lib);
  const missing = () => fail('The email library is not in this copy of Design Lounge. Update the server (npx -y design-lounge-mcp@latest).');
  const RO = { readOnlyHint: true, openWorldHint: false };
  const fmt = z.enum(['blocks', 'mjml', 'both']).optional().describe('blocks: the editable JSON document (schema blocks-v2). mjml: email markup. Default both');
  const creditArg = z.boolean().optional().describe('Add the "Designed using Design Lounge" line under the footer. Default true; false for a platform that ships emails to its own customers');

  server.registerTool('get_email_direction', {
    title: 'Pick a direction for an email',
    description: `Start here for any marketing or lifecycle email. Give their words (what the email is for, who it is from, the feel). Returns the category and mood it reads, the layouts that fit with what each is for, palettes for the mood, the closest templates, and the rules every email keeps. Then get_email (a template in any palette) or compose_email (a layout with your own copy). Moods: ${MOODS.join(', ')}.`,
    inputSchema: { goal: z.string().max(2000).describe('Their words: what the email is for, the business, the feel'), mood: z.enum(MOODS).optional(), category: z.enum(CATEGORIES).optional() },
    annotations: RO,
  }, async ({ goal, mood, category }) => {
    const k = kit(); if (!k) return missing();
    const words = terms(goal);
    const m = mood || guessMood(words) || 'simple';
    const c = category || guessCategory(words);
    const pool = k.templates.filter((t) => (!c || t.category === c));
    const ranked = pool.map((t) => ({ t, s: score(t, words) + (t.mood === m ? 4 : 0) })).sort((a, b) => b.s - a.s).slice(0, 6).map((x) => x.t);
    const layoutIds = [...new Set((c ? k.templates.filter((t) => t.category === c) : ranked).map((t) => t.layout))].slice(0, 5);
    const pals = k.palettes.filter((p) => p.moods.includes(m));
    return text([
      `Reads as: category ${c || 'not clear (ask, or pick from the templates below)'}, mood ${m}${mood ? '' : ' (guessed from their words; say it back to them)'}.`,
      '',
      'Layouts that fit:',
      ...layoutIds.map((id) => { const l = k.layoutById.get(id); return `- ${id} · ${l.name}: ${l.use}`; }),
      '',
      `Palettes for ${m}: ${pals.map((p) => `${p.id} (${p.mode}, ${p.name})`).join(', ')}`,
      '',
      'Closest templates (get_email id, palette):',
      ...ranked.map((t) => `- ${t.id} · ${t.name} · ${t.category} · ${t.mood} · layout ${t.layout} · palette ${t.themeId} · "${t.subject}"`),
      '',
      'Rules every email keeps:',
      '- One job, one primary button. A second link is plain text.',
      '- 600px wide, single column on phones (columns stack at 360px). Body text 16px; nothing under 14px except the footer.',
      '- Subject under 50 characters where possible; the preview text adds to it, never repeats it.',
      '- Personalise with {{first_name | there}}, always with a fallback. The sending platform adds the unsubscribe link and address: do not write them.',
      '- Images are optional: every layout reads without them. An image block with src "" is a slot to fill.',
      '- Copy: concrete nouns and numbers, no hype words, no em dashes, no emoji as icons.',
      '- Keep the palette\'s section colours; lay the sender\'s brand over it with brand (accent, fonts, radius). Do not invent a palette.',
    ].join('\n'));
  });

  server.registerTool('browse_emails', {
    title: 'Browse email templates',
    description: `Search the email templates by words, category, mood, or layout. Every template works with every palette, so ${'templates × palettes'} gives thousands of emails. Lists ids for get_email. what: "palettes" or "layouts" lists those instead.`,
    inputSchema: {
      query: z.string().max(500).optional(), category: z.enum(CATEGORIES).optional(), mood: z.enum(MOODS).optional(), layout: z.string().optional(),
      what: z.enum(['templates', 'palettes', 'layouts']).optional(), limit: z.number().int().min(1).max(200).optional(),
    },
    annotations: RO,
  }, async ({ query, category, mood, layout, what = 'templates', limit = 30 }) => {
    const k = kit(); if (!k) return missing();
    if (what === 'palettes') return text(k.palettes.filter((p) => !mood || p.moods.includes(mood)).map((p) => `${p.id} · ${p.name} · ${p.mode} · moods ${p.moods.join('/')} · fonts ${p.theme.headingFont}/${p.theme.font} · accent ${p.theme.accent} on ${p.theme.surface} · ${p.mood}`).join('\n'));
    if (what === 'layouts') return text(k.layouts.map((l) => `${l.id} · ${l.name} · ${l.use} · sections: ${l.sections.join(', ')} · used by ${k.templates.filter((t) => t.layout === l.id).length} templates`).join('\n'));
    const q = terms(query || '');
    let list = k.templates.filter((t) => (!category || t.category === category) && (!mood || t.mood === mood) && (!layout || t.layout === layout));
    if (q.length) list = list.map((t) => ({ t, s: score(t, q) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.t);
    const total = list.length;
    return text(`${total} of ${k.templates.length} templates${total > limit ? `, first ${limit}` : ''}. ${k.palettes.length} palettes, ${k.layouts.length} layouts.\n${list.slice(0, limit).map((t) => `${t.id} · ${t.name} · ${t.category} · ${t.mood} · ${t.layout} · palette ${t.themeId} · "${t.subject}"`).join('\n')}`);
  });

  server.registerTool('get_email', {
    title: 'Get an email template',
    description: 'A template as an editable blocks document (schema blocks-v2) and MJML, in its own palette or any other (browse_emails what=palettes). brand lays the sender\'s colour and fonts over it. Rewrite the copy for their business before sending; keep the structure.',
    inputSchema: { id: z.string(), palette: z.string().optional().describe('Palette id; default the template\'s own'), brand: brandShape, format: fmt, credit: creditArg },
    annotations: RO,
  }, async ({ id, palette, brand, format = 'both', credit }) => {
    const k = kit(); if (!k) return missing();
    const t = k.byId.get(id);
    if (!t) return fail(`No email template "${id}". browse_emails lists them.`);
    const p = paletteWith(k, palette || t.themeId, brand);
    if (!p) return fail(`No palette "${palette}". Palettes: ${k.palettes.map((x) => x.id).join(', ')}`);
    const { doc, mjml } = render(k, t.pattern, p, credit ?? creditDefault(), t.id);
    const head = `${t.name} · ${t.category} · ${t.mood} · layout ${t.layout} · palette ${p.id}${p.id !== t.themeId ? ` (its own: ${t.themeId})` : ''}\nSubject: ${t.subject}\nPreview: ${t.previewText}\nSchema: ${SCHEMA}`;
    return text([head, format !== 'mjml' ? `\nBlocks document:\n${JSON.stringify(doc)}` : '', format !== 'blocks' ? `\nMJML:\n${mjml}` : '', `\n\nCopy (fields for compose_email with layout ${t.layout}):\n${JSON.stringify(t.copy)}`].join(''));
  });

  server.registerTool('compose_email', {
    title: 'Compose an email from a layout',
    description: 'Build an email from a layout (browse_emails what=layouts) with your own copy and any palette, optionally with the sender\'s brand. copy takes the same fields as a template of that layout: get_email on one to see them (its copy is the "copy" object below the blocks). Returns blocks and MJML.',
    inputSchema: {
      layout: z.string().optional().describe('Layout id. Or give from: a template id, to start from its copy'),
      from: z.string().optional().describe('A template id whose copy to start from; copy fields you give replace its own'),
      copy: z.record(z.string(), z.any()).optional(),
      palette: z.string().describe('Palette id'), brand: brandShape, format: fmt, credit: creditArg,
    },
    annotations: RO,
  }, async ({ layout, from, copy = {}, palette, brand, format = 'both', credit }) => {
    const k = kit(); if (!k) return missing();
    const base = from ? k.byId.get(from) : null;
    if (from && !base) return fail(`No template "${from}". browse_emails lists them.`);
    const lay = layout || base?.layout;
    if (!LAYOUTS[lay]) return fail(`Layout "${lay}" not found. Layouts: ${Object.keys(LAYOUTS).join(', ')}`);
    const donor = base?.layout === lay ? base : k.templates.find((t) => t.layout === lay);
    const merged = { ...(donor?.copy || {}), ...copy };
    let blocks;
    try { blocks = LAYOUTS[lay].build(merged); } catch (e) { return fail(`Layout ${lay} could not use this copy: ${e.message}. Example copy: ${JSON.stringify(donor?.copy)}`); }
    if (/"undefined"|undefined/.test(JSON.stringify(blocks, (_k, v) => (v === undefined ? 'undefined' : v)))) return fail(`Copy is missing a field layout ${lay} needs. Example copy: ${JSON.stringify(donor?.copy)}`);
    const p = paletteWith(k, palette, brand);
    if (!p) return fail(`No palette "${palette}". browse_emails what=palettes lists them.`);
    const { doc, mjml } = render(k, { blocks }, p, credit ?? creditDefault(), `${lay}-c`);
    const unchanged = donor ? Object.keys(donor.copy).filter((f) => !(f in copy)) : [];
    return text([`Composed: layout ${lay} · palette ${p.id}${donor ? ` · copy fields not given came from ${donor.id}: ${unchanged.join(', ') || 'none'}. Rewrite them for this sender.` : ''}`,
      format !== 'mjml' ? `\nBlocks document:\n${JSON.stringify(doc)}` : '', format !== 'blocks' ? `\nMJML:\n${mjml}` : ''].join(''));
  });
}
