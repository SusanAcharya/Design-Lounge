// The public site check (designlounge.live/check): the same checks as review_page, sorted for a person who did not
// build with the Lounge. Runs inside the checked page in Cloudflare's browser, so it uses no Node APIs.
//
// Four groups, kept apart on purpose:
//   giveaways   patterns measured to be far more common on AI-built sites than on hand-designed ones (RATES)
//   craft       problems whoever made the page: contrast, accessibility, phone layout, motion, script errors
//   suggestions the Lounge's house rules (em dashes, easing, one primary...). Advice, not evidence of AI
//   search      SEO, AEO and GEO, as review_page reports them
// Most of the Lounge's rules fire more often on hand-designed sites than on AI-built ones (Stripe's gradients, The New
// Yorker's em dashes), so none of them count as a giveaway here. See RATES for what does.
import { parseHtml, gatherStyles, visibleText } from './html.mjs';
import { auditSlop } from './slop.mjs';
import { auditSearch } from './search.mjs';
import { renderFindings } from './render-core.mjs';

// The rates come from the calibration (scripts/check-calibration in the site repo): 44 AI-built sites (32 Lovable
// builds, 9 v0 builds, 3 pages Claude wrote without the Lounge) and 60 hand-designed ones (product sites such as Stripe,
// Linear, GOV.UK and Supabase, studios and portfolios, and 10 of Tailwind's own templates). Each pair is the percent of
// AI-built and of hand-designed sites that showed the pattern; builder host names were hidden, so the fingerprint is
// counted from the page's code alone. With these rules no hand-designed site reached "builder" or "many" (4 of 60 got
// "some"), and 39 of the 44 AI-built sites did (re-measured 2026-11-30 after the shell and number fixes). Run the calibration again before changing a rule or a number.
import measured from './review-rates.mjs';

export const CORPUS = { date: measured.date, ai: measured.ai, human: measured.human, caught: 39, falseAlarms: 0, someHuman: 4 };
const GIVEAWAY_IDS = ['fingerprint', 'js-shell', 'shadcn', 'lucide', 'dash-density', 'star-rows', 'icon-tiles', 'tiny-labels'];
export const RATES = Object.fromEntries(GIVEAWAY_IDS.map((id) => [id, measured.rates[id]]));
/** Patterns people take for AI tells that the sample showed are not (more common, or as common, on hand-made sites). */
export const NOT_SIGNS = ['dash', 'gradients', 'buzzwords', 'gradient-text', 'ai-purple', 'generic-cta', 'glass-everywhere', 'round-numbers', 'stock-phrases']
  .filter((id) => measured.rates[id]).map((id) => ({ id, rate: measured.rates[id] }));
export const MEASURED = measured;

const NO_KIT = { locked: false, free: false, named: '' };
const WEIGHT = { fail: 14, warn: 5, info: 0 };
const score = (fs) => Math.max(0, 100 - fs.reduce((n, f) => n + (WEIGHT[f.level] || 0), 0));
const words = (s) => (String(s).match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;
const clip = (s, n = 110) => { s = String(s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

/* ---------- AI builders that leave a mark ---------- */
const BUILDERS = [
  { name: 'Lovable', host: /\.lovable\.app$/i, markup: /lovable-tagger|data-lov-id|gptengineer\.js|cdn\.gpteng\.co|lovable\.dev\/opengraph-image|<meta[^>]+content="Lovable(?: Generated Project)?"/i },
  { name: 'v0', host: /^v0-[a-z0-9-]+\.vercel\.app$/i, markup: /<meta[^>]+name="generator"[^>]+content="v0|content="Created with v0"|<title>v0 App<\/title>/i },
  { name: 'Bolt', host: /\.bolt\.host$/i },
  { name: 'Replit', host: /\.replit\.app$/i },
  { name: 'Base44', host: /\.base44\.app$/i },
];

/** The patterns that separate AI-built pages from hand-designed ones, each with its points and its measured rate. */
export function detectGiveaways({ url, served, rendered, findings }) {
  const G = [];
  const add = (id, points, title, why, evidence, fix) => G.push({ id, points, title, why, evidence: (evidence || []).filter(Boolean).slice(0, 3).map((e) => clip(e)), fix, rate: RATES[id] || null });
  const has = (id) => findings.some((f) => f.id === id);
  let host = '';
  try { host = new URL(url).hostname; } catch {}
  const html = served.toString() + rendered.toString();
  const cls = rendered.querySelectorAll('[class]').map((e) => e.getAttribute('class')).join(' ');
  const text = visibleText(rendered);
  const n = words(text);

  for (const b of BUILDERS) {
    const byHost = b.host.test(host);
    const byMark = b.markup && b.markup.test(html);
    if (byHost || byMark) {
      add('fingerprint', 10, `Built with ${b.name}`, byHost ? `The site is served from ${b.name}'s own hosting.` : `${b.name} left its mark in the page's code.`,
        [byHost ? host : (html.match(b.markup) || [''])[0]], 'Nothing to fix: it says how the site was made. The design notes below are what make it look generated or not.');
      break;
    }
  }
  if (has('js-only')) add('js-shell', 2, 'The page is an empty shell until JavaScript runs', 'AI builders ship a single-page app by default: the server sends an empty <div id="root"> and the text arrives by script.',
    [findings.find((f) => f.id === 'js-only').evidence?.[0]], 'Render the text on the server or at build time. It also matters for search: most AI crawlers do not run scripts.');
  if (/\bring-offset-background\b|\btext-primary-foreground\b|\btext-muted-foreground\b|\bbg-primary\/\d+/.test(cls)) add('shadcn', 2, 'shadcn/ui components, unchanged', 'The default component kit of AI builders. Plenty of people use it too; left at its defaults it gives the same buttons, cards and spacing as every generated site.',
    [(cls.match(/\b(?:ring-offset-background|text-primary-foreground|text-muted-foreground)\b/) || [])[0]], 'Give it your own type, colour, radius and density. A locked Lounge kit does this in one step.');
  if (/\blucide\b|\blucide-[a-z]/.test(cls)) add('lucide', 1.5, 'Lucide icons', 'The icon set AI builders reach for first. A fine set, but the same icons in the same tinted squares read as a template.',
    [(cls.match(/\blucide-[a-z-]+/) || ['lucide'])[0]], 'Fine to keep. Use fewer of them, and never as decoration in a tinted square above every card.');
  const dashes = (text.match(/[—–]/g) || []).length;
  if (n >= 80 && (dashes * 1000) / n >= 5) add('dash-density', 1, `${dashes} em or en dashes in ${n.toLocaleString('en')} words`, 'Generated copy leans on dashes. A dash now and then is just punctuation; this many, in marketing copy, is the tell people notice first.',
    [], 'Rewrite most of them as a full stop, a comma, or a colon.');
  const stars = (text.match(/★/g) || []).length + rendered.querySelectorAll('svg.lucide-star, svg[class*="star"]').length;
  if (stars >= 5) add('star-rows', 1, 'Rows of five stars', 'Star rows on testimonials are a staple of generated landing pages, and the reviews are often invented.',
    [`${stars} stars`], 'Show a real review with a name and where it came from, or leave it out.');
  const tiles = rendered.querySelectorAll('div, span').filter((e) => { const c = e.getAttribute('class') || ''; return /\b(?:bg-[a-z]+(?:-\d{2,3})?\/(?:5|10|15|20)|bg-[a-z]+-(?:50|100))\b/.test(c) && /\brounded/.test(c) && e.querySelector('svg') && e.text.trim().length < 3; }).length;
  if (tiles >= 3 || has('icon-card-trio')) add('icon-tiles', 1, 'Icons in tinted tiles above identical cards', 'Icon, title, one sentence, three times: the most common block on a generated page. It stands in for showing the product.',
    findings.find((f) => f.id === 'icon-card-trio')?.evidence || [`${tiles} tinted icon tiles`], 'Show the product instead: a real screen, a list, one large thing.');
  if (has('labels')) add('tiny-labels', 0.5, 'Many small uppercase labels in the first screen', 'Tiny tracked labels over everything is a generated habit, and it makes the page look like a dashboard.',
    findings.find((f) => f.id === 'labels')?.evidence, 'Three per view at most. Let the headings say what each part is.');
  return G;
}

/** The verdict from the giveaways. Worded as patterns, never as proof: nobody can tell a careful AI page from a hand-made one. */
export function verdictOf(giveaways) {
  const fp = giveaways.find((g) => g.id === 'fingerprint');
  const points = giveaways.filter((g) => g.id !== 'fingerprint').reduce((n, g) => n + g.points, 0);
  if (fp) return { tier: 'builder', points, label: fp.title, line: `${fp.why} ${points >= 2 ? 'It also shows the patterns that make AI-built sites look alike.' : 'Few of the usual AI patterns show on the page itself.'}` };
  if (points >= 5) return { tier: 'many', points, label: 'Many patterns typical of AI-built sites', line: 'Several things on this page are far more common on AI-built sites than on hand-designed ones. That is not proof, but it is how visitors read it.' };
  if (points >= 2) return { tier: 'some', points, label: 'A few patterns common on AI-built sites', line: 'One or two things here are typical of AI-built sites. Plenty of hand-made sites share them; fixing them still helps the page look like yours.' };
  return { tier: 'few', points, label: 'Few signs of AI generation', line: 'Nothing on this page is much more common on AI-built sites than on hand-designed ones. A careful AI page can look like this too; nobody can tell for sure from the outside.' };
}

// Where each of review_page's findings goes. Anything not listed in craft or search is a Lounge suggestion.
const CRAFT = new Set(['contrast', 'overflow', 'reduced-motion', 'body-size', 'small-text', 'placeholder', 'page-errors']);
const SUGGEST_ORDER = ['no-picture', 'primaries', 'two-primaries', 'display', 'labels', 'faces', 'icon-card-trio', 'emoji-icons', 'gradient-text', 'gradients', 'ai-purple', 'glass-everywhere', 'glow',
  'stock-phrases', 'buzzwords', 'triad', 'generic-cta', 'round-numbers', 'made-up-brands', 'dash', 'numbered-eyebrows', 'dot-strip', 'scroll-cue', 'version-label', 'poetic-labels', 'step-labels',
  'h1-lines', 'long-h1', 'tap-targets', 'easing', 'pure-black', '100vh', 'z-index', 'radius-drift', 'no-tokens', 'tailwind-defaults', 'hex-in-class', 'custom-cursor', 'markers'];
const NOT_PUBLIC = new Set(['font-count', 'console', 'credit', 'off-theme', 'off-pairing', 'off-radius', 'off-shadow', 'display-body', 'default-face', 'drawing-colours']);

// review_page's fixes are written for an agent building with the Lounge (tokens, files, tools). A visitor gets the
// same advice in plain words. Fixes not listed here lose any sentence that only makes sense inside the Lounge.
const PUBLIC_FIX = {
  contrast: 'Darken the text or lighten what is behind it until body text reaches 4.5:1 and large text 3:1. Light grey text is the usual cause.',
  gradients: 'Lounge builds keep backgrounds flat and let one picture or one colour carry the page. A wash of colour behind every section is a look people now read as generated.',
  'gradient-text': 'Set headings in one solid colour. Gradient lettering is harder to read and dates quickly.',
  'glass-everywhere': 'Use solid surfaces. Blur behind many panels costs speed on phones and flattens the hierarchy.',
  glow: 'Drop the coloured glow. Let the accent colour mark actions and live states, nothing else.',
  'ai-purple': 'Take a colour from the world of your subject instead of the indigo-to-violet that default templates use.',
  'pure-black': 'Use a very dark grey, or the darkest colour of your palette, instead of pure #000.',
  easing: 'Give moves a deliberate curve, such as cubic-bezier(0.2, 0.7, 0.2, 1): about 200 ms for small moves and 320 ms for layout.',
  'z-index': 'Keep a few named layers (sticky nav, overlay, modal, tooltip) instead of values in the thousands.',
  'radius-drift': 'Pick one corner radius for controls and one for cards, and reuse them everywhere.',
  'no-tokens': 'Define the colours once as CSS variables and use those everywhere, so the palette stays one palette.',
  'tailwind-defaults': 'Replace Tailwind\'s stock colours with your own palette in the Tailwind theme.',
  'hex-in-class': 'Move colours written into class names into the theme, so a change happens in one place.',
  labels: 'Keep small uppercase labels to three per screen. Let the headings say what each part is.',
  display: 'Keep one thing at headline size per screen and step the others down.',
  'no-picture': 'Show the product, the place or the work in the first screen, not big type alone.',
  faces: 'Use two typefaces, three with a monospace, so the page speaks in one voice.',
  'tap-targets': 'Make buttons and links at least 44px tall on a phone (24px is the legal minimum in WCAG 2.2).',
  'emoji-icons': 'Use one icon set where an icon is meant, instead of emoji.',
  dash: 'Lounge copy uses full stops, commas and colons instead of em dashes. A few are fine; many read as generated.',
  buzzwords: 'Replace vague words with what the product actually does, in its own nouns.',
  favicon: 'Add favicon.svg, favicon.ico and a 180 × 180 apple-touch-icon.png. Search results show the favicon.',
  'og-image': 'Make the share image exactly 1200 × 630, the size chat apps and social sites expect.',
  'icon-card-trio': 'Show the product instead of three icon cards: a real screen, a list, one large picture.',
};
const LOUNGE_ONLY = /--[a-z]|Named aesthetic|Show mode|\bget_[a-z]+|suggest_schema|record_pick|\.md\b|›|\bpiece\b|\bthe family\b|\bthe pairing\b|\bthe kit\b|\blocked\b|Lounge Icons/i;
const plainFix = (f) => {
  if (PUBLIC_FIX[f.id]) return PUBLIC_FIX[f.id];
  const parts = String(f.fix || '').split(/(?<=[.!?])\s+/);
  const kept = parts.filter((p) => !LOUNGE_ONLY.test(p));
  return (kept.length ? kept : parts.slice(0, 1).map((p) => p.replace(/\s*\([^)]*›[^)]*\)/g, ''))).join(' ');
};
const forPublic = (f) => ({ level: f.level, area: f.area, id: f.id, title: f.title, evidence: f.evidence || [], fix: plainFix(f) });

/** Sort review_page's findings for the public report. */
export function publicReport({ url, findings, giveaways, facts, frames, axeRan, pageErrors }) {
  const search = findings.filter((f) => ['seo', 'aeo', 'geo'].includes(f.area));
  const craft = findings.filter((f) => f.area === 'a11y' || CRAFT.has(f.id)).map((f) => {
    // "Acme" is often a deliberate stand-in in a product demo; only filler text such as lorem ipsum is a craft fail.
    if (f.id === 'placeholder' && f.evidence.every((e) => /^Acme/.test(e))) return null;
    return f;
  }).filter(Boolean);
  const acme = findings.find((f) => f.id === 'placeholder' && f.evidence.every((e) => /^Acme/.test(e)));
  // A finding already shown as a giveaway is not repeated as a suggestion.
  const shown = new Set(giveaways.flatMap((g) => ({ 'icon-tiles': ['icon-card-trio'], 'tiny-labels': ['labels'] })[g.id] || []));
  const suggestions = findings.filter((f) => !search.includes(f) && !craft.includes(f) && f !== acme && !NOT_PUBLIC.has(f.id) && !shown.has(f.id) && f.level !== 'info')
    .concat(acme ? [{ ...acme, level: 'warn', title: 'A stand-in brand name ("Acme")' }] : [])
    .sort((a, b) => (SUGGEST_ORDER.indexOf(a.id) + 1 || 99) - (SUGGEST_ORDER.indexOf(b.id) + 1 || 99));
  const passes = passesOf({ findings, facts, frames, axeRan, pageErrors });
  const area = (a) => search.filter((f) => f.area === a);
  return {
    url,
    verdict: verdictOf(giveaways),
    giveaways,
    craft: { score: score(craft), findings: craft.map(forPublic) },
    suggestions: suggestions.map(forPublic),
    search: { seo: score(area('seo')), aeo: score(area('aeo')), geo: score(area('geo')), findings: search.map(forPublic) },
    passes,
    facts,
    corpus: CORPUS,
  };
}

/** What the page does well. Only checks that ran and passed: no claim without a measurement behind it. */
function passesOf({ findings, facts, frames, axeRan, pageErrors }) {
  const has = (id) => findings.some((f) => f.id === id);
  const P = [];
  if (!has('js-only') && !has('thin') && facts.serverWords >= 150) P.push(`Readable without JavaScript: ${facts.serverWords.toLocaleString('en')} words in the HTML as served`);
  if (axeRan && !has('contrast')) P.push('Text passes the automated contrast check');
  if (axeRan && !findings.some((f) => f.area === 'a11y' && f.level === 'fail')) P.push('No serious accessibility errors found by axe');
  if (frames?.phone && !has('overflow')) P.push('No sideways scrolling on a phone');
  if (facts.reducedMotion) P.push('Motion respects the reduced-motion setting');
  if (frames?.web?.bodySize >= 16 && !has('body-size')) P.push(`Body text at a readable ${frames.web.bodySize}px`);
  const faces = (frames?.web?.faces || []).filter((f) => f.chars >= 12 && !/emoji/i.test(f.family));
  if (faces.length && faces.length <= 3) P.push(`A tight type system: ${faces.length} ${faces.length === 1 ? 'face' : 'faces'} (${faces.map((f) => f.family).join(', ')})`);
  if (!has('placeholder') && !has('made-up-brands')) P.push('No placeholder copy or made-up brand names');
  if (!has('gradients') && !has('gradient-text') && !has('glow') && !has('glass-everywhere')) P.push('No gradients, glows or glass layered on for effect');
  if (frames?.web?.pictures > 0) P.push('The first screen shows a picture, not just type');
  if (!has('title') && !has('description') && !has('h1')) P.push('A title, a description and one main heading');
  if (!has('open-graph') && !has('og-image')) P.push('A complete share card for links in chat apps');
  if (!has('entity') && facts.jsonLd?.length) P.push(`Structured data that says what it is (${facts.jsonLd.slice(0, 2).join(', ')})`);
  if (pageErrors === 0) P.push('No script errors while the page loaded');
  return P;
}

/**
 * Everything, from what the browser collected. `read(href, from)` fetches a stylesheet, `imageInfo(href)` measures the
 * share image, `site` holds robots.txt, sitemap.xml and llms.txt. The served HTML is what a crawler gets; the rendered
 * HTML is what a person sees.
 */
export async function analyzePage(input) {
  const { url, status, ms, headers = {}, servedHtml, renderedHtml, read, imageInfo, site, frames, axe, pageErrors = [] } = input;
  const page = { kind: 'url', url, label: url, html: servedHtml, status, headers, ms, bytes: new TextEncoder().encode(servedHtml).length, root: parseHtml(servedHtml), imageInfo };
  page.styles = input.styles || await gatherStyles(page, read);
  const search = await auditSearch(page, site);
  const findings = [...auditSlop(page, NO_KIT, null), ...search.findings];
  const errors = pageErrors.map((e) => `web: ${e}`);
  const rendered = renderFindings(frames, Array.isArray(axe) ? axe : null, []);
  const dup = { 'axe-html-has-lang': 'lang', 'axe-image-alt': 'alt', 'axe-link-name': 'empty-links' };
  findings.push(...rendered.filter((f) => !(dup[f.id] && findings.some((g) => g.id === dup[f.id]))));
  // Script errors are reported, not failed: some come from the check's own browser (blocked trackers, bot walls).
  if (errors.length) findings.push({ level: 'warn', area: 'craft', id: 'page-errors', title: `The page threw ${errors.length} script error${errors.length > 1 ? 's' : ''} while it loaded`, evidence: [...new Set(pageErrors)].slice(0, 3).map((e) => clip(e)), fix: 'Open the browser console on the page and fix them. Some may come from a blocked tracker; the rest are bugs your visitors hit too.' });
  const facts = { ...search.facts, renderedWords: frames?.web?.words, bodySize: frames?.web?.bodySize, faces: (frames?.web?.faces || []).slice(0, 4).map((f) => f.family), reducedMotion: page.styles.some((s) => /prefers-reduced-motion/.test(s.text)) || /prefers-reduced-motion/.test(servedHtml) };
  if (facts.serverWords != null && facts.renderedWords > 200 && facts.serverWords < facts.renderedWords * 0.5 && !findings.some((f) => f.id === 'js-only')) {
    findings.push({ level: 'fail', area: 'geo', id: 'js-rendered', title: `${facts.renderedWords - facts.serverWords} words only appear after scripts run`, evidence: [`served: ${facts.serverWords} words · rendered: ${facts.renderedWords}`], fix: 'Render that text on the server or at build time. Most AI crawlers read the HTML as served.' });
  }
  const giveaways = detectGiveaways({ url, served: page.root, rendered: parseHtml(renderedHtml || servedHtml), findings });
  return publicReport({ url, findings, giveaways, facts, frames, axeRan: Array.isArray(axe), pageErrors: pageErrors.length });
}
