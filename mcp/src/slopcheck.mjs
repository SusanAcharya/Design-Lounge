// The words for check_ai_slop: the public analysis (analyze.mjs) written up for an agent to read back to a person,
// and the checklist for a screenshot, which the agent judges itself because a picture has no code to read.
// Every rate comes from review-rates.mjs, the same calibration /check and /review show.
import { RATES, NOT_SIGNS, CORPUS, MEASURED, verdictOf } from './analyze.mjs';

const pct = ([a, h]) => `AI-built ${a}%, hand-made ${h}%`;
const NOT_SIGN_NAME = {
  dash: 'Em dashes', gradients: 'Gradients', buzzwords: 'Marketing buzzwords', 'gradient-text': 'Gradient lettering', 'ai-purple': 'The indigo-to-violet palette',
  'generic-cta': '“Get started” and “Learn more” buttons', 'glass-everywhere': 'Frosted glass panels', 'round-numbers': 'Round numbers such as 10x or 99.9%', 'stock-phrases': 'Stock marketing lines',
};

// How the Lounge removes each pattern, with the tool that does it. Kept short: the agent expands it when it fixes.
const LOUNGE_FIX = {
  fingerprint: 'Nothing to remove for its own sake. What makes a builder site look generated is the rest of this list.',
  'js-shell': 'Render the text on the server or at build time (Astro, Next static export, plain HTML). The Lounge’s demos are plain HTML for this reason.',
  shadcn: 'Lock a kit before building: start_design, then pick_direction, get_theme, get_pairing and get_family. Map the component kit onto those tokens so its type, colour, radius and density are yours.',
  lucide: 'Keep icons for labelling, not decoration. get_icons gives Lounge Icons in one stroke weight; drop the tinted squares.',
  'dash-density': 'Rewrite the copy with the person’s own facts; the Lounge’s rule is full stops, commas and colons.',
  'star-rows': 'Show a real review with a name and a source, or leave it out. The Lounge never invents quotes or ratings.',
  'icon-tiles': 'Replace the icon cards with the product itself: search_pieces for a hero or feature piece that shows a real screen, and build it with get_piece.',
  'tiny-labels': 'Three small labels per screen at most. Let headings carry the structure.',
};

const line = (f) => `- ${f.level === 'fail' ? '✗' : '!'} **${f.title}**${f.evidence?.length ? `\n  \`${f.evidence.slice(0, 2).map((e) => String(e).replace(/`/g, "'")).join(' · ')}\`` : ''}\n  Fix: ${f.fix}`;

/** The report on a page, from analyzePage's result. */
export function formatSlopCheck(report, { source, note, hosted = false } = {}) {
  const out = [];
  const v = report.verdict;
  out.push(`# Does it look AI-made? ${source}`, '');
  if (note) out.push(note, '');
  out.push(`**${v.label}.** ${v.line}`, '');
  const signs = report.giveaways.filter((g) => !(g.id === 'fingerprint' && v.tier === 'builder'));
  if (report.giveaways.length) {
    out.push('## Signs of an AI-built site found on this page');
    out.push(`Only patterns measured to be far more common on AI-built sites count here (${CORPUS.ai} AI-built and ${CORPUS.human} hand-made sites, ${CORPUS.date}).`, '');
    for (const g of (v.tier === 'builder' ? report.giveaways : signs)) {
      out.push(`- **${g.title}**${g.rate ? ` (${pct(g.rate)})` : ''}. ${g.why}${g.evidence?.length ? `\n  \`${g.evidence.join(' · ').replace(/`/g, "'")}\`` : ''}`);
    }
    out.push('');
  } else out.push('No measured sign of an AI-built site on this page.', '');

  const seenNot = NOT_SIGNS.filter((n) => report.suggestions.some((f) => f.id === n.id));
  if (seenNot.length) {
    out.push('## Also on the page, but not evidence of AI');
    out.push(seenNot.map((n) => `- ${NOT_SIGN_NAME[n.id] || n.id} (${pct(n.rate)})`).join('\n'), '');
  }

  const craft = report.craft.findings.slice(0, 6);
  out.push(`## What is broken for visitors (${report.craft.score}/100)`);
  out.push(craft.length ? craft.map(line).join('\n') : 'Nothing the checks can see.', '');

  const fixes = report.giveaways.map((g) => LOUNGE_FIX[g.id] && `- ${g.title}: ${LOUNGE_FIX[g.id]}`).filter(Boolean);
  const taste = report.suggestions.slice(0, 5);
  out.push('## How Design Lounge would fix it');
  if (fixes.length) out.push(...fixes);
  if (taste.length) out.push(...taste.map((f) => `- ${f.title}: ${f.fix}`));
  if (!fixes.length && !taste.length) out.push('- Little to change. It already follows the Lounge’s rules.');
  out.push('');
  if (report.passes?.length) out.push('## What works', report.passes.map((p) => `- ${p}`).join('\n'), '');
  const s = report.search;
  out.push(`Search: SEO ${s.seo}, answer engines ${s.aeo}, AI search ${s.geo}. ${hosted ? `The full report, with screenshots, is at https://www.designlounge.live/check?url=${encodeURIComponent(report.url)}` : /^https?:/.test(report.url) ? `Anyone can run the same check at https://www.designlounge.live/check?url=${encodeURIComponent(report.url)}&run=1` : ''}`, '');
  out.push('## For you, the agent');
  out.push('- Tell the person what was found in plain words. Say “patterns common on AI-built sites”, never “this was made by AI”, unless a builder’s mark was found. A careful AI page can pass and a person can make a page full of these.');
  out.push('- Then offer to fix it with Design Lounge. If it is their project: start_design with their request (a redesign keeps their brand, words and links), build from the kit and pieces it locks, then review_page until it has no fails. If it is someone else’s site they like: match_reference, then build their own from the kit it names.');
  return out.join('\n');
}

/** What to look for in a screenshot. The agent has the image; this gives it the measured checklist and the colours. */
export function screenshotChecklist({ source, palette }) {
  const r = MEASURED.rates;
  const out = [`# Does it look AI-made? ${source}`, ''];
  out.push('A screenshot has no code, so the strongest signs (a builder’s mark, an empty page until JavaScript runs) cannot be seen. Look at the image yourself and check it against the patterns below. Each one was measured to be far more common on AI-built sites; the rates are the share of sites that had it.', '');
  out.push('## Look for these');
  out.push(`- Component kit at its defaults (shadcn/ui look: zinc greys, small rounded cards with a hairline, black and white buttons) (${pct(r.shadcn)})`);
  out.push(`- The Lucide icon set, often inside tinted rounded squares (${pct(r.lucide)})`);
  out.push(`- Icon tiles over three or four identical cards: icon, title, one sentence (${pct(RATES['icon-tiles'])})`);
  out.push(`- Four or more tiny uppercase tracked labels in the first screen (${pct(RATES['tiny-labels'])})`);
  out.push(`- Rows of five stars on testimonials (${pct(RATES['star-rows'])})`);
  out.push(`- Dashes in sentence after sentence (${pct(RATES['dash-density'])})`);
  out.push(`- A builder’s badge, such as “Edit with Lovable” or a v0 or Bolt mark, near a corner (${pct(RATES.fingerprint)} carried a builder’s mark in the code)`, '');
  out.push('## Do not count these as signs of AI');
  out.push(NOT_SIGNS.map((n) => `- ${NOT_SIGN_NAME[n.id] || n.id} (${pct(n.rate)})`).join('\n'), '');
  if (palette?.roles) {
    const p = palette.roles;
    out.push('## Colours measured from the image');
    out.push(`- Ground ${p.bg || '?'}, ink ${p.ink || '?'}, accent ${p.accent || 'none found'}${p.mode ? ` (${p.mode})` : ''}`, '');
  }
  out.push('## Then');
  out.push('- Give the verdict the way the site check does: “Many patterns typical of AI-built sites” for three or more, “A few patterns” for one or two, “Few signs” for none. Name what you saw and where. Never say it was made by AI unless you can see a builder’s badge.');
  out.push('- For a full check with the code, accessibility and search, run check_ai_slop with the page’s URL instead.');
  out.push('- Offer to fix it with Design Lounge: start_design with their request, then the kit and pieces it locks, then review_page.');
  return out.join('\n');
}

/** The report on a whole site: the verdict from every page together, one line per page, and what repeats. */
export function formatSiteCheck({ pages, signedIn, origin }) {
  const out = [`# Does it look AI-made? ${origin}, ${pages.length} page${pages.length > 1 ? 's' : ''}${signedIn ? ' (signed in)' : ''}`, ''];
  const byId = new Map();
  for (const p of pages) for (const g of p.report.giveaways) if (!byId.has(g.id)) byId.set(g.id, { ...g, on: [] });
  for (const p of pages) for (const g of p.report.giveaways) byId.get(g.id).on.push(new URL(p.url).pathname);
  const all = [...byId.values()];
  const v = verdictOf(all);
  out.push(`**${v.label}, across the site.** ${v.line.replace(/\bthis page\b/g, 'these pages')}`, '');
  if (all.length) {
    out.push('## Signs of an AI-built site, and where');
    for (const g of all) out.push(`- **${g.title}**${g.rate ? ` (${pct(g.rate)})` : ''}: ${g.on.length === pages.length ? 'every page' : g.on.join(', ')}`);
    out.push('');
  }
  out.push('## Page by page', '| Page | Verdict | Broken (of 100) | First thing to fix |', '| --- | --- | --- | --- |');
  for (const p of pages) {
    const r = p.report;
    const first = r.craft.findings.find((f) => f.level === 'fail') || r.giveaways.find((g) => g.id !== 'fingerprint') || r.suggestions[0];
    out.push(`| ${new URL(p.url).pathname} | ${r.verdict.label} | ${r.craft.score} | ${first ? first.title.replace(/\|/g, '/') : 'Nothing'} |`);
  }
  out.push('');
  // Problems on at least half the pages are the site's habits, worth fixing once in the shared layout or styles.
  const count = new Map();
  for (const p of pages) for (const f of [...p.report.craft.findings, ...p.report.suggestions]) { const c = count.get(f.id) || { f, n: 0 }; c.n++; count.set(f.id, c); }
  const habits = [...count.values()].filter((c) => pages.length > 1 && c.n >= Math.ceil(pages.length / 2)).sort((a, b) => b.n - a.n).slice(0, 8);
  if (habits.length) {
    out.push('## On most pages, so fix it once in the shared layout');
    out.push(...habits.map((c) => `- ${c.f.title} (${c.n} of ${pages.length} pages): ${c.f.fix}`), '');
  }
  const faces = new Map();
  for (const p of pages) for (const f of p.report.facts.faces || []) if (!/emoji/i.test(f)) faces.set(f, (faces.get(f) || 0) + 1);
  if (faces.size > 3) out.push('## The pages do not share one type system', `${faces.size} faces across the pages: ${[...faces.keys()].join(', ')}. One pairing for the whole site, three faces at most with a monospace.`, '');
  out.push('## For you, the agent');
  out.push('- Say “patterns common on AI-built sites”, never “this was made by AI”, unless a builder’s mark was found.');
  out.push('- Offer to fix it with Design Lounge, starting with what repeats on most pages: start_design with their request (a redesign keeps their brand, words and links), lock the kit once, rebuild the shared layout from pieces, then review_page each page until it has no fails.');
  return out.join('\n');
}
