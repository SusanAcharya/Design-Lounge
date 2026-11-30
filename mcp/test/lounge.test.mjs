import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Library } from '../src/library.mjs';
import { nameNumber, checkPick, pickDirection, recordPick, readHistory, sites } from '../src/picks.mjs';
import { readRequest } from '../src/route.mjs';
import { loadPage, siteFiles, imageSize } from '../src/source.mjs';
import { auditSlop, resolveKit, parseDesignMd, fontShorthandFamilies } from '../src/slop.mjs';
import { auditSearch, parseRobots, robotsAllows, suggestSchema } from '../src/search.mjs';
import { ensureUserSkill, installProjectSkill } from '../src/skill-install.mjs';
import { connect } from './client.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = (...p) => path.join(here, 'fixtures', ...p);
const lib = new Library();
const ids = (findings, level) => findings.filter((f) => !level || f.level === level).map((f) => f.id);

/* ---------- library ---------- */

test('library reads the skill folder', () => {
  assert.ok(lib.counts.pieces > 500);
  assert.ok(lib.piece('kpi-delta').brief.includes('Optional below this line'));
  assert.equal(lib.piece('no-such-piece'), null);
  assert.equal(lib.searchPieces({ query: 'pricing toggle' }).pieces[0].category, 'pricing');
  assert.equal(lib.resolveId('theme', 'Paper & Ink'), 'paper-ink');
  assert.equal(lib.resolveId('pairing', 'https://www.designlounge.live/type/gallery-wall'), 'gallery-wall');
  assert.match(lib.guideSection('practice.md', 'Recent picks'), /^### Recent picks/);
});

test('recipes rank by the kind map and everyday nouns', () => {
  assert.equal(lib.rankRecipes('a website for my momo counter in Patan')[0].id, 'restaurant');
  assert.equal(lib.rankRecipes('portfolio for a product designer')[0].id, 'portfolio-builder');
  assert.equal(lib.rankRecipes('a landing page for my bike repair shop')[0].id, 'landing');
  assert.equal(lib.rankRecipes('admin dashboard for warehouse ops')[0].id, 'dashboard');
});

test('requests route the way the table in SKILL.md does', () => {
  assert.equal(readRequest('go wild: an awwwards space site', lib).mode, 'Show, Free');
  assert.deepEqual(readRequest('a clean simple site for my dentist', lib).signals.calm, ['clean', 'simple']);
  assert.match(readRequest('redesign our bakery website', lib).flow, /^Adopt flow/);
  assert.match(readRequest('a neo-brutalist landing page', lib).flow, /^Named aesthetic/);
  assert.match(readRequest('a date picker component', lib).flow, /^Piece flow/);
  assert.match(readRequest('admin dashboard for ops', lib).flow, /recipe dashboard/);
});

/* ---------- picks ---------- */

test('name number matches the worked example in practice.md', () => {
  assert.equal(nameNumber('Tsering').sum, 92);
  assert.equal(nameNumber('Happy Easel!').sum, nameNumber('happyeasel').sum);
});

test('a claimed line and its finished line are one site', () => {
  const lines = [{ product: 'A', recipe: 'food', status: 'claimed' }, { product: 'B', recipe: 'food' }, { product: 'A', recipe: 'food', status: 'finished' }];
  assert.deepEqual(sites(lines).map((l) => l.product), ['B', 'A']);
});

test('the uniqueness check follows Recent picks', () => {
  const lines = [
    { product: 'Old Cafe', recipe: 'restaurant', direction: 'garden-supper (pairing swapped)', hero: 'editorial-landing-hero', work: 'gallery-contact-sheet', footer: 'footer-newsletter-split', shape: 'object', frame: ['navbar-split-centered-logo', 'none', 'contact-booking-hours'] },
    { product: 'Hotel', recipe: 'hotel', hero: 'x', work: 'restaurant-menu-page', footer: 'footer-centered-colophon', shape: 'type' },
  ];
  const same = checkPick({ recipe: 'restaurant', direction: 'garden-supper' }, lines);
  assert.equal(same.ok, false);
  assert.equal(same.problems[0].rule, 'direction');
  // Two of hero, work, footer against a recent site in the group ("a place").
  const group = checkPick({ recipe: 'food', hero: 'y', work: 'restaurant-menu-page', footer: 'footer-centered-colophon' }, lines);
  assert.ok(group.problems.some((p) => p.rule === 'group'));
  assert.ok(checkPick({ recipe: 'food', hero: 'y', work: 'restaurant-menu-page', footer: 'z' }, lines).ok);
  // Shape against the last two in the group, frame on all three parts.
  assert.ok(checkPick({ recipe: 'restaurant', shape: 'type' }, lines).problems.some((p) => p.rule === 'shape'));
  assert.ok(checkPick({ recipe: 'restaurant', frame: ['navbar-split-centered-logo', 'none', 'contact-booking-hours'] }, lines).problems.some((p) => p.rule === 'frame'));
  // A new page of the same product is allowed to match.
  assert.ok(checkPick({ recipe: 'restaurant', product: 'Old Cafe', direction: 'garden-supper' }, lines).ok);
});

test('pick_direction applies calm words, history, and the name number', () => {
  const recipe = lib.recipe('restaurant');
  const calm = pickDirection(recipe, { product: 'Tsering', fitting: ['market-kitchen', 'garden-supper', 'bistro-riso'], calm: true }, []);
  assert.ok(['quiet', 'editorial', 'sharp'].includes(calm.chosen.family));
  const open = pickDirection(recipe, { product: 'Tsering', fitting: ['market-kitchen', 'corner-cafe'] }, []);
  assert.equal(open.chosen.id, 'market-kitchen'); // 92 mod 2 = 0
  const used = [{ product: 'X', recipe: 'restaurant', direction: 'market-kitchen' }, { product: 'Y', recipe: 'restaurant', direction: 'corner-cafe' }];
  const reuse = pickDirection(recipe, { product: 'Tsering', fitting: ['market-kitchen', 'corner-cafe'] }, used);
  assert.equal(reuse.reuse, true);
  assert.equal(reuse.chosen.id, 'market-kitchen'); // used longest ago
});

test('record_pick appends and reports an earlier claim', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lounge-history-')), 'history.jsonl');
  const line = { recipe: 'restaurant', direction: 'tea-house', theme: 'sakura-desk', pairing: 'literary', status: 'claimed' };
  assert.equal(recordPick({ ...line, product: 'First' }, file).conflict, null);
  assert.equal(recordPick({ ...line, product: 'Second' }, file).conflict.product, 'First');
  assert.equal(readHistory(file).lines.length, 2);
});

/* ---------- review ---------- */

test('the slop fixture trips the tells it was written with', async () => {
  const page = await loadPage({ path: fixture('slop.html') });
  const found = ids(auditSlop(page, resolveKit(lib, page), lib));
  for (const id of ['dash', 'buzzwords', 'stock-phrases', 'placeholder', 'emoji-icons', 'icon-card-trio', 'gradient-text', 'ai-purple', 'reduced-motion', 'placeholder-images', 'font-count', 'generic-cta', 'numbered-eyebrows', 'scroll-cue', 'made-up-brands', 'round-numbers', 'z-index', '100vh', 'two-primaries']) {
    assert.ok(found.includes(id), `expected ${id}`);
  }
});

test('the clean fixture passes, with its kit read from DESIGN.md', async () => {
  const page = await loadPage({ path: fixture('good') });
  const kit = resolveKit(lib, page);
  assert.deepEqual([kit.theme, kit.pairing, kit.family], ['paper-ink', 'gallery-wall', 'editorial']);
  assert.deepEqual(ids(auditSlop(page, kit, lib), 'fail'), []);
  const { findings, facts } = await auditSearch(page, await siteFiles(page));
  assert.deepEqual(ids(findings, 'fail'), []);
  assert.equal(facts.ogImage, '1200×630 png');
  assert.deepEqual(facts.aiCrawlers.blockedAnswer, []);
  assert.deepEqual(facts.aiCrawlers.blockedTraining, ['GPTBot']);
});

test('kit drift: faces, colours, and shadow against the locked kit', async () => {
  const html = `<html><head><style>
    body { font-family: Poppins, sans-serif; color: #123456; }
    .card { box-shadow: 0 8px 20px rgba(0,0,0,.2); border-radius: 16px; }
  </style></head><body><p>Hi</p></body></html>`;
  const page = await loadPage({ html });
  const found = ids(auditSlop(page, resolveKit(lib, page, { theme: 'paper-ink', pairing: 'gallery-wall', family: 'editorial' }), lib));
  for (const id of ['off-pairing', 'off-theme', 'off-shadow', 'off-radius']) assert.ok(found.includes(id), `expected ${id}`);
});

test('the font shorthand gives its families, not the size glued to the first one', async () => {
  assert.equal(fontShorthandFamilies('600 12px system-ui'), 'system-ui');
  assert.equal(fontShorthandFamilies('700 50px/1.08 "Iowan Old Style","Charter",Georgia,serif'), '"Iowan Old Style","Charter",Georgia,serif');
  assert.equal(fontShorthandFamilies('italic 700 clamp(2rem, 5vw, 4rem)/1 Inter, sans-serif'), 'Inter, sans-serif');
  assert.equal(fontShorthandFamilies('16px / 1.5 "Familjen Grotesk", Arial'), '"Familjen Grotesk", Arial');
  assert.equal(fontShorthandFamilies('small-caps bold large Futura !important'), 'Futura');
  assert.equal(fontShorthandFamilies('inherit'), null);
  // agents404.com: three faces, written through the shorthand with a weight in front.
  const html = `<html><head><style>:root { --font-display: "Iowan Old Style", Georgia, serif; --font-text: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; --font-mono: ui-monospace, Menlo, monospace; }
    h1 { font: 700 50px/1.08 var(--font-display); } .a { font: 600 12px var(--font-text); } .b { font: 400 18px var(--font-text); } .c { font: 500 14px var(--font-mono); }</style></head><body></body></html>`;
  const page = await loadPage({ html });
  assert.ok(!ids(auditSlop(page, resolveKit(lib, page), lib)).includes('font-count'));
});

test('radius drift counts the radii written as numbers, not tokens or shapes', async () => {
    const drift = `<html><head><style>
      .a { border-radius: 3px; } .b { border-radius: 5px; } .c { border-radius: 7px; }
      .d { border-radius: 9px; } .e { border-radius: 11px; } .f { border-radius: 13px 13px 0 0; }
    </style></head><body></body></html>`;
    assert.ok(ids(auditSlop(await loadPage({ html: drift }), resolveKit(lib, await loadPage({ html: drift })), lib)).includes('radius-drift'));
    const scale = `<html><head><style>
      :root { --r-xs: 4px; --r: 8px; --r-md: 12px; --r-lg: 14px; --frame: 58px; --screen: 55px; }
      .a { border-radius: var(--r-xs); } .b { border-radius: var(--r); } .c { border-radius: var(--r-md); }
      .d { border-radius: var(--r-lg); } .e { border-radius: var(--frame); } .f { border-radius: var(--screen) var(--screen) 0 0; }
      .pill { border-radius: 999px; } .dot { border-radius: 50%; } .flat { border-radius: 0; }
    </style></head><body></body></html>`;
    assert.ok(!ids(auditSlop(await loadPage({ html: scale }), resolveKit(lib, await loadPage({ html: scale })), lib)).includes('radius-drift'));
});

test('technique gradients are not the gradient look', async () => {
  const html = `<html><head><style>
    .u { background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat; }
    .dots { background: radial-gradient(var(--primary) 1px, transparent 1.5px) 0 0 / 8px 8px; }
    .scrim { background: linear-gradient(transparent, rgba(0,0,0,.6)); }
  </style></head><body></body></html>`;
  const page = await loadPage({ html });
  assert.ok(!ids(auditSlop(page, resolveKit(lib, page), lib)).includes('gradients'));
});

test('robots.txt: longest rule wins, groups by agent', () => {
  const r = parseRobots('User-agent: *\nDisallow: /private\nAllow: /private/ok\n\nUser-agent: GPTBot\nUser-agent: CCBot\nDisallow: /\n\nSitemap: https://x/sitemap.xml');
  assert.equal(robotsAllows(r, 'Googlebot', '/').allowed, true);
  assert.equal(robotsAllows(r, 'Googlebot', '/private/a').allowed, false);
  assert.equal(robotsAllows(r, 'Googlebot', '/private/ok').allowed, true);
  assert.equal(robotsAllows(r, 'GPTBot', '/').allowed, false);
  assert.equal(robotsAllows(r, 'CCBot/2.0', '/').allowed, false);
  assert.deepEqual(r.sitemaps, ['https://x/sitemap.xml']);
});

test('a JS-only page is invisible to AI crawlers', async () => {
  const page = await loadPage({ html: '<html lang="en"><head><title>App</title></head><body><div id="root"></div><script src="/main.js"></script></body></html>' });
  assert.ok(ids((await auditSearch(page, await siteFiles(page))).findings, 'fail').includes('js-only'));
});

test('suggest_schema uses only facts on the page', async () => {
  const page = await loadPage({ path: fixture('good') });
  const { jsonLd, missing } = suggestSchema(page, {});
  assert.equal(jsonLd[0].name, 'Kettle & Fold');
  assert.equal(jsonLd[0].image, 'https://kettleandfold.example/og.png');
  assert.equal(jsonLd[1]['@type'], 'FAQPage');
  assert.equal(jsonLd[1].mainEntity.length, 3);
  assert.deepEqual(missing, []);
  assert.ok(!('aggregateRating' in jsonLd[0]));
});

test('image sizes from file headers', () => {
  assert.deepEqual(imageSize(fs.readFileSync(fixture('good', 'og.png'))), { type: 'png', width: 1200, height: 630 });
});

test('DESIGN.md lines in either bold style', () => {
  const k = parseDesignMd('- **Mode:** Show, Free\n- Theme: **Loam**, https://www.designlounge.live/themes/loam\n- **Pairing:** The Lounge\n- Family: **Soft** (14px)', lib);
  assert.deepEqual([k.theme, k.pairing, k.family, k.free], ['loam', 'the-lounge', 'soft', true]);
});

/* ---------- the skill comes with the server ---------- */

test('core rules are read from SKILL.md and practice.md', () => {
  const rules = lib.coreRules();
  assert.match(rules, /^## Their words win/);
  assert.match(rules, /One primary button per view/);
  assert.match(rules, /These are fails/);
  assert.match(rules, /A piece you locked may use one of these/);
});

test('installing the server installs the skill, and never takes over a copy it did not make', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'lounge-home-'));
  fs.mkdirSync(path.join(home, '.claude'));
  const first = ensureUserSkill(lib.dir, { home, env: {} });
  assert.equal(first.status, 'installed');
  assert.ok(fs.existsSync(path.join(first.canonical, 'SKILL.md')));
  assert.ok(fs.existsSync(path.join(first.canonical, 'library', 'map.json')));
  assert.ok(!fs.existsSync(path.join(first.canonical, 'install.mjs')));
  assert.ok(fs.lstatSync(path.join(home, '.claude', 'skills', 'design-lounge')).isSymbolicLink());
  assert.ok(!fs.existsSync(path.join(home, '.cursor')), 'no folder for a client that is not installed');
  assert.equal(ensureUserSkill(lib.dir, { home, env: {} }).status, 'current');

  const mark = path.join(first.canonical, '.installed-by-design-lounge-mcp.json');
  fs.writeFileSync(mark, JSON.stringify({ hash: 'old' }));
  assert.equal(ensureUserSkill(lib.dir, { home, env: {} }).status, 'updated');

  fs.rmSync(mark);
  fs.appendFileSync(path.join(first.canonical, 'SKILL.md'), '\nmine');
  const kept = ensureUserSkill(lib.dir, { home, env: {} });
  assert.equal(kept.status, 'kept');
  assert.equal(kept.stale, true);
  assert.match(fs.readFileSync(path.join(first.canonical, 'SKILL.md'), 'utf8'), /mine$/);
  assert.equal(ensureUserSkill(lib.dir, { home, env: {}, replace: true }).status, 'replaced');
  assert.equal(ensureUserSkill(lib.dir, { home, env: { DESIGN_LOUNGE_SKILL_INSTALL: 'off' } }).status, 'off');
});

test('a project install goes to every agent folder, and never into the Lounge repo', () => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'lounge-project-'));
  const dests = installProjectSkill(lib.dir, project);
  assert.deepEqual(dests.map((d) => path.relative(project, d)), ['.claude/skills/design-lounge', '.cursor/skills/design-lounge', '.agents/skills/design-lounge']);
  assert.throws(() => installProjectSkill(lib.dir, path.join(here, '..', '..')), /Design Lounge repo/);
});

/* ---------- the server, over stdio ---------- */

test('the server lists its tools and answers over MCP', async () => {
  const client = await connect({ DESIGN_LOUNGE_HISTORY: path.join(os.tmpdir(), `lounge-none-${Date.now()}.jsonl`) });
  try {
    const { tools } = await client.listTools();
    for (const name of ['start_design', 'pick_direction', 'check_pick', 'record_pick', 'search_pieces', 'get_piece', 'get_theme', 'review_page', 'audit_slop', 'audit_search', 'suggest_schema', 'install_skill', 'install_browser', 'match_reference', 'check_ai_slop']) {
      assert.ok(tools.some((t) => t.name === name), name);
    }
    const theme = await client.callTool({ name: 'get_theme', arguments: { id: 'kiln' } });
    assert.match(theme.content[0].text, /--primary: #c9693b/);
    const missing = await client.callTool({ name: 'get_piece', arguments: { id: 'hero-made-up' } });
    assert.equal(missing.isError, true);
    const start = JSON.parse((await client.callTool({ name: 'start_design', arguments: { request: 'a site for my momo counter' } })).content[0].text);
    assert.equal(start.recipes[0].id, 'restaurant');
    assert.match(start.brief, /"a site for my momo counter"/);
    assert.match(start.rules, /These are fails/);
    const piece = await client.callTool({ name: 'get_piece', arguments: { id: 'kpi-delta' } });
    assert.ok(piece.content.some((c) => c.type === 'image' && c.mimeType === 'image/webp'));
    assert.ok(!piece.content[0].text.includes('Optional below this line.**\n\n'));
    const { prompts } = await client.listPrompts();
    assert.deepEqual(prompts.map((p) => p.name).sort(), ['design', 'deslop', 'is_it_slop', 'review']);
    const { resources } = await client.listResources();
    assert.ok(resources.some((r) => r.uri === 'lounge://guide/practice.md'));
  } finally {
    await client.close();
  }
});

test('search audit: nested entities, dated creative works, and statement headings are not flagged', async () => {
  const html = `<!doctype html><html lang="en"><head><title>Kettle and Fold momo counter in Patan</title>
    <meta property="og:type" content="article">
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"WebPage","author":{"@type":"Person","name":"Tsering"},
      "isPartOf":{"@type":"WebSite","publisher":{"@type":"Organization","name":"Kettle and Fold","sameAs":["https://instagram.com/x"]}},
      "mainEntity":{"@type":"CreativeWork","name":"Menu","datePublished":"2026-10-01"}}</script></head>
    <body><main><h1>Kettle and Fold</h1><p>A twelve-seat momo counter in Patan, open from seven.</p>
    <h2>What you get</h2><p>Twelve seats.</p><h2>How it works</h2><p>Call ahead.</p><h2>Who folds them</h2><p>Tsering.</p></main></body></html>`;
  const page = await loadPage({ html });
  const found = ids((await auditSearch(page, await siteFiles(page))).findings);
  for (const id of ['entity', 'author', 'date', 'faq-schema', 'answer-first']) assert.ok(!found.includes(id), `${id} should not fire`);
});

test('the public check: builder marks, an empty app shell, and a plain hand-made page', async () => {
  const { analyzePage, verdictOf } = await import('../src/analyze.mjs');
  const base = { status: 200, ms: 120, read: async () => null, imageInfo: async () => ({ ok: false }), site: {}, frames: {}, axe: null };
  const plain = '<html lang="en"><head><title>Kettle and Fold, a momo counter in Patan</title></head><body><main><h1>Kettle and Fold</h1><p>A twelve-seat momo counter in Patan, open from seven in the morning until three, six days a week.</p></main></body></html>';
  const hand = await analyzePage({ ...base, url: 'https://kettleandfold.com/', servedHtml: plain, renderedHtml: plain });
  assert.equal(hand.verdict.tier, 'few');
  assert.deepEqual(hand.giveaways, []);
  const shell = '<html><head><title>App</title><script type="module" src="/assets/index.js"></script></head><body><div id="root"></div></body></html>';
  const app = '<html><body><div id="root" data-lov-id="x"><h1 class="text-primary-foreground">Hi</h1><svg class="lucide lucide-star"></svg></div></body></html>';
  const lov = await analyzePage({ ...base, url: 'https://my-own-domain.com/', servedHtml: shell, renderedHtml: app });
  assert.equal(lov.verdict.tier, 'builder');
  assert.ok(lov.giveaways.some((g) => g.id === 'js-shell') && lov.giveaways.some((g) => g.id === 'shadcn') && lov.giveaways.some((g) => g.id === 'lucide'));
  const host = await analyzePage({ ...base, url: 'https://cosy-site.lovable.app/', servedHtml: plain, renderedHtml: plain });
  assert.equal(host.verdict.label, 'Built with Lovable');
  // Patterns without a builder mark: worded as patterns, by points.
  assert.equal(verdictOf([{ id: 'js-shell', points: 2 }, { id: 'shadcn', points: 2 }, { id: 'lucide', points: 1.5 }]).tier, 'many');
  assert.equal(verdictOf([{ id: 'shadcn', points: 2 }]).tier, 'some');
  // Public fixes carry no Lounge-internal words.
  for (const f of [...hand.suggestions, ...hand.craft.findings, ...hand.search.findings, ...lov.suggestions]) assert.ok(!/--ink|Named aesthetic|get_theme|\.md ›/.test(f.fix), f.fix);
});

test('examples inside data-review-ignore do not count against the page', async () => {
  const html = `<html><head><style>[data-review-ignore] .g { background: linear-gradient(90deg, #6366f1, #ec4899); -webkit-background-clip: text; background-clip: text; }</style></head><body><main><h1>Rules</h1>
    <div data-review-ignore aria-hidden="true"><p class="g">Seamlessly elevate your robust workflow — lorem ipsum dolor sit amet.</p><span style="color:#8b5cf6">🚀</span><small>01 / Features</small><small>02 / Pricing</small></div></main></body></html>`;
  const page = await loadPage({ html });
  const found = ids(auditSlop(page, resolveKit(lib, page), lib));
  for (const id of ['gradient-text', 'ai-purple', 'buzzwords', 'dash', 'placeholder', 'emoji-icons', 'numbered-eyebrows']) assert.ok(!found.includes(id), id);
  const plain = await loadPage({ html: html.replace(' data-review-ignore aria-hidden="true"', '').replace('[data-review-ignore] ', '') });
  assert.ok(ids(auditSlop(plain, resolveKit(lib, plain), lib)).includes('placeholder'));
});

test('check_ai_slop: a page, a builder page, a screenshot, and the hosted server', async () => {
  const { createServer } = await import('../src/tools.mjs');
  const { Client } = await import('@modelcontextprotocol/sdk/client/index.js');
  const { InMemoryTransport } = await import('@modelcontextprotocol/sdk/inMemory.js');
  const open = async (opts) => { const server = createServer(opts); const [a, b] = InMemoryTransport.createLinkedPair(); await server.connect(a); const c = new Client({ name: 't', version: '0' }); await c.connect(b); return c; };
  const local = await open({ hosted: false, reviews: true });
  const words = (r) => r.content.filter((x) => x.type === 'text').map((x) => x.text).join('\n');
  const hand = '<html lang="en"><head><title>Kettle and Fold, a momo counter in Patan</title></head><body><main><h1>Kettle and Fold</h1><p>A twelve-seat momo counter in Patan, open from seven in the morning until three.</p></main></body></html>';
  let r = await local.callTool({ name: 'check_ai_slop', arguments: { html: hand, images: false } });
  assert.match(words(r), /Few signs of AI generation/);
  assert.doesNotMatch(words(r), /was made by AI\./);
  r = await local.callTool({ name: 'check_ai_slop', arguments: { html: hand.replace('<main>', '<main data-lov-id="x">'), images: false } });
  assert.match(words(r), /Built with Lovable/);
  r = await local.callTool({ name: 'check_ai_slop', arguments: { image: 'aGVsbG8=' } });
  assert.match(words(r), /Do not count these as signs of AI/);
  await local.close();
  // Hosted: the check runs in Cloudflare's browser (cf/check.js); here a stand-in returns a saved report.
  const { analyzePage } = await import('../src/analyze.mjs');
  const saved = await analyzePage({ url: 'https://kettleandfold.com/', status: 200, ms: 100, servedHtml: hand, renderedHtml: hand, read: async () => null, imageInfo: async () => ({ ok: false }), site: {}, frames: {}, axe: null });
  const hosted = await open({ hosted: true, reviews: false, check: async (url) => ({ ...saved, url, shots: { web: 'aGVsbG8=' } }) });
  r = await hosted.callTool({ name: 'check_ai_slop', arguments: { url: 'kettleandfold.com' } });
  assert.match(words(r), /Few signs of AI generation/);
  assert.ok(r.content.some((x) => x.type === 'image'));
  r = await hosted.callTool({ name: 'check_ai_slop', arguments: { path: '/tmp/x.html' } });
  assert.ok(r.isError || /local server/.test(words(r)));
  const { tools } = await hosted.listTools();
  assert.ok(tools.some((t) => t.name === 'check_ai_slop') && !tools.some((t) => t.name === 'review_page'));
  await hosted.close();
  // The colour sampler keeps one browser open for speed; close it so the test run can end.
  await (await import('../src/palette.mjs')).closeSampler();
});

test('check_ai_slop crawls a site behind a sign-in, never signs out, and never shows the password', async () => {
  const http = await import('node:http');
  const visits = [];
  const page = (body) => `<html lang="en"><head><title>Ledger app</title></head><body><header><nav><a href="/app">Home</a> <a href="/app/settings">Settings</a> <a href="/logout">Sign out</a></nav></header><main><h1>${body}</h1><p>Invoices for small accounting firms, sent and paid in one place.</p></main></body></html>`;
  const server = http.createServer((req, res) => {
    visits.push(req.url);
    const signedIn = /session=ok/.test(req.headers.cookie || '');
    if (req.url === '/login' && req.method === 'POST') { let b = ''; req.on('data', (c) => { b += c; }); req.on('end', () => { const ok = /password=s3cret-pass/.test(b); res.writeHead(302, { location: ok ? '/app' : '/login', ...(ok ? { 'set-cookie': 'session=ok; Path=/' } : {}) }); res.end(); }); return; }
    if (req.url === '/login') { res.writeHead(200, { 'content-type': 'text/html' }); res.end('<html><body><form method="post" action="/login"><input name="email" type="email"><input name="password" type="password"><button>Sign in</button></form></body></html>'); return; }
    if (req.url === '/logout') { res.writeHead(302, { location: '/login', 'set-cookie': 'session=; Max-Age=0; Path=/' }); res.end(); return; }
    if (!signedIn) { res.writeHead(302, { location: '/login' }); res.end(); return; }
    res.writeHead(200, { 'content-type': 'text/html' }); res.end(page(req.url === '/app/settings' ? 'Settings' : 'Your invoices'));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const { createServer } = await import('../src/tools.mjs');
  const { Client } = await import('@modelcontextprotocol/sdk/client/index.js');
  const { InMemoryTransport } = await import('@modelcontextprotocol/sdk/inMemory.js');
  const mcp = createServer({ hosted: false, reviews: true }); const [a, b] = InMemoryTransport.createLinkedPair(); await mcp.connect(a);
  const c = new Client({ name: 't', version: '0' }); await c.connect(b);
  try {
    const r = await c.callTool({ name: 'check_ai_slop', arguments: { url: `${base}/app`, crawl: true, max_pages: 5, login_url: `${base}/login`, username: 'me@firm.test', password: 's3cret-pass', images: false } });
    const out = r.content.map((x) => x.text || '').join('\n');
    assert.ok(!r.isError, out);
    assert.match(out, /2 pages \(signed in\)/);
    assert.match(out, /\/app\/settings/);
    assert.doesNotMatch(out, /s3cret-pass/);
    assert.ok(!visits.includes('/logout'), 'the crawl followed the sign-out link');
    const bad = await c.callTool({ name: 'check_ai_slop', arguments: { url: `${base}/app`, crawl: true, login_url: `${base}/login`, username: 'me@firm.test', password: 'wrong', images: false } });
    assert.equal(bad.isError, true);
    assert.match(bad.content[0].text, /sign-in did not go through/);
  } finally { await c.close(); server.close(); }
});

test('feedback cases: a short static page is not a shell, and lists of names are not copy', async () => {
  // example.com: a short page with its text in the markup and one small script.
  const short = await loadPage({ html: '<html lang="en"><head><title>Example Domain</title><script src="/s.js"></script></head><body><div><h1>Example Domain</h1><p>This domain is for use in documentation examples without needing permission.</p></div></body></html>' });
  assert.ok(!ids((await auditSearch(short, {})).findings).includes('js-only'));
  const shell = await loadPage({ html: '<html><head><title>App</title><script type="module" src="/assets/index.js"></script></head><body><div id="root"></div></body></html>' });
  assert.ok(ids((await auditSearch(shell, {})).findings).includes('js-only'));
  // Wikipedia's portal: real counts and dashes inside lists of linked names.
  const portal = await loadPage({ html: '<html><body><main><ul><li><a href="/en">English</a> 7,000,000+ articles</li><li><a href="/de">Deutsch</a> 3,000,000+ Artikel</li><li><a href="/x">Bahasa Melayu — Malay</a></li></ul><p>The free encyclopedia.</p></main></body></html>' });
  const found = auditSlop(portal, resolveKit(lib, portal), lib);
  assert.ok(!ids(found).includes('round-numbers'), JSON.stringify(found.find((f) => f.id === 'round-numbers')));
  assert.ok(!ids(found).includes('dash'));
  // The same numbers in a sentence still count, and whole: never "000,000+".
  const copy = await loadPage({ html: '<html><body><main><p>Join 1,000,000+ teams and 10,000+ agencies who switched this year.</p></main></body></html>' });
  const nums = auditSlop(copy, resolveKit(lib, copy), lib).find((f) => f.id === 'round-numbers');
  assert.ok(nums && nums.evidence.includes('1,000,000+') && !nums.evidence.includes('000,000+'), JSON.stringify(nums));
});
