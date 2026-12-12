// Email layouts: structure only. Each takes the template's copy and returns pattern blocks whose colours are roles.
// A section on a role ("band", "pop", "soft", "deep", "brand") gets that role's text colour, and its buttons that
// role's button colour, so every palette fills it legibly.

export const H = (text, level = 1, align = 'left', color) => ({ type: 'heading', text, level, align, ...(color ? { color } : {}) });
// A huge line (48/52) for a number or a few words. Longer lines stay at h1: 48px display type overflows a 360px phone.
export const BIG = (text, align = 'center') => ({ ...H(text, 1, align), ...(String(text).length <= 8 ? { size: 'display' } : {}) });
export const T = (text, o = {}) => ({ type: 'text', text, align: o.align || 'left', size: o.size || 'md', ...(o.color ? { color: o.color } : {}) });
export const E = (text, align = 'left', color = '$hi') => ({ type: 'text', text, align, size: 'sm', style: 'eyebrow', ...(color ? { color } : {}) });
export const B = (label, url = 'https://example.com', o = {}) => ({ type: 'button', label, url, align: o.align || 'left', style: o.style || 'fill', fullWidth: !!o.full, ...(o.color ? { color: o.color, textColor: o.textColor } : {}) });
export const L = (items, ordered = false) => ({ type: 'list', items, ordered });
export const Q = (text, cite = '') => ({ type: 'quote', text, cite });
export const D = () => ({ type: 'divider' });
export const S = (height = 24) => ({ type: 'spacer', height });
export const LK = (links, align = 'center') => ({ type: 'links', links: links.map(([label, url]) => ({ label, url: url || 'https://example.com' })), align });
export const IMG = (alt, o = {}) => ({ type: 'image', src: '', alt, href: '', width: o.width || 100, align: o.align || 'center', bleed: !!o.bleed });
export const COLS = (...cols) => ({ type: 'columns', columns: cols.map((blocks) => ({ blocks })) });

/** A colour band on a role. Eyebrows inside take the band's text colour; buttons take the band's button colour. */
export function SEC(role, blocks, padding = 40) {
  const r = `$${role}`;
  return {
    type: 'section', background: r, textColor: `${r}Text`, padding,
    blocks: blocks.map((b) => {
      if (b.type === 'button') return { ...b, color: `${r}Button`, textColor: `${r}ButtonText` };
      if (b.style === 'eyebrow') return { ...b, color: `${r}Text` };
      return b;
    }),
  };
}

const hello = (c) => c.greeting ?? 'Hi {{first_name | there}},';
const paras = (list, o) => (list || []).map((p) => T(p, o));
const sign = (c) => (c.signoff ? [T(c.signoff)] : []);
const ps = (c) => (c.ps ? [T(`**P.S.** ${c.ps}`, { size: 'sm' })] : []);

export const LAYOUTS = {
  letter: {
    name: 'Plain letter',
    use: 'A personal note from a person. Greeting, two to four short paragraphs, one button, a signature. Reads like an email a human wrote; best for welcome, founder notes, win-back.',
    sections: ['greeting', 'body', 'cta', 'signature'],
    build: (c) => [S(8), T(hello(c), { size: 'lg' }), ...paras(c.body), ...(c.cta ? [B(c.cta, c.url)] : []), ...sign(c), ...ps(c)],
  },
  'plain-note': {
    name: 'Plain note',
    use: 'Looks like an email a person typed: no bands, no button, the link inline in a sentence, a first-name signature. Founder notes, check-ins, asks. Pairs with the plain palette; converts well for startups.',
    sections: ['greeting', 'body-with-inline-link', 'signature'],
    build: (c) => [T(hello(c)), ...paras(c.body), ...sign(c), ...ps(c)],
  },
  'band-hero': {
    name: 'Colour band hero',
    use: 'A full-width colour band with eyebrow, big headline and one line, then body copy and a button on the card. The default announcement shape.',
    sections: ['hero-band', 'body', 'cta'],
    build: (c) => [SEC(c.role || 'band', [E(c.eyebrow), H(c.title), T(c.lede, { size: 'lg' })], 44), S(8), T(hello(c)), ...paras(c.body), B(c.cta, c.url), ...sign(c)],
  },
  'centered-hero': {
    name: 'Centred hero',
    use: 'Everything centred on a soft band: eyebrow, headline, one line, button. Then a short centred note. Calm launches and invitations.',
    sections: ['hero-centred', 'note'],
    build: (c) => [SEC(c.role || 'soft', [E(c.eyebrow, 'center'), H(c.title, 1, 'center'), T(c.lede, { size: 'lg', align: 'center' }), B(c.cta, c.url, { align: 'center' })], 56), ...paras(c.body, { align: 'center' }), ...sign(c).map((b) => ({ ...b, align: 'center' }))],
  },
  'image-hero': {
    name: 'Image hero',
    use: 'A full-bleed image slot on top, headline and copy under it, one button. Use when the product or place is the point.',
    sections: ['image', 'headline', 'body', 'cta'],
    build: (c) => [IMG(c.image, { bleed: true }), S(16), E(c.eyebrow), H(c.title), ...paras(c.body), B(c.cta, c.url), ...sign(c)],
  },
  poster: {
    name: 'Poster',
    use: 'One huge statement on a loud band, almost no copy, a full-width button. Bold, brutalist and sale emails.',
    sections: ['poster-band', 'cta'],
    build: (c) => [SEC(c.role || 'brand', [S(24), E(c.eyebrow), H(c.title), T(c.lede, { size: 'lg' }), S(16), B(c.cta, c.url, { full: true }), S(8)], 32), ...paras(c.body, { size: 'sm' })],
  },
  steps: {
    name: 'Numbered steps',
    use: 'Greeting, then three or four numbered steps as small headings with a line each, and one button. Onboarding and setup.',
    sections: ['intro', 'steps', 'cta'],
    build: (c) => [E(c.eyebrow), H(c.title), T(c.lede), D(), ...c.steps.flatMap(([h, t], i) => [H(`${i + 1}. ${h}`, 3), T(t)]), S(8), B(c.cta, c.url), ...sign(c)],
  },
  checklist: {
    name: 'Checklist',
    use: 'A short intro and a list with bold lead words. Fastest to scan. Onboarding, what-to-bring, what changed.',
    sections: ['intro', 'list', 'cta'],
    build: (c) => [H(c.title), T(c.lede), L(c.items, !!c.ordered), B(c.cta, c.url), ...ps(c)],
  },
  'grid-2': {
    name: 'Two-column features',
    use: 'Headline, then two rows of two features (small heading + line). Feature tours and product updates.',
    sections: ['intro', 'feature-grid', 'cta'],
    build: (c) => [E(c.eyebrow), H(c.title), T(c.lede), ...[0, 2].map((i) => COLS(...c.features.slice(i, i + 2).map(([h, t]) => [H(h, 3), T(t)]))), B(c.cta, c.url)],
  },
  'grid-3': {
    name: 'Three-column features',
    use: 'A hero band, then three short features in a row. Launches that have exactly three reasons.',
    sections: ['hero-band', 'three-features', 'cta'],
    build: (c) => [SEC(c.role || 'deep', [E(c.eyebrow), H(c.title), T(c.lede)], 40), COLS(...c.features.map(([h, t]) => [H(h, 3), T(t)])), B(c.cta, c.url, { align: 'center' })],
  },
  stats: {
    name: 'Numbers row',
    use: 'Three big numbers with labels in a soft band, then what they mean. Year-in-review, milestones, monthly reports.',
    sections: ['intro', 'stats-band', 'body', 'cta'],
    build: (c) => [SEC(c.role || 'soft', [E(c.eyebrow), H(c.title), T(c.lede)], 36), S(8), COLS(...c.stats.map(([n, l]) => [H(n, 1, 'center', '$hi'), T(l, { align: 'center', size: 'sm' })])), D(), ...paras(c.body), B(c.cta, c.url)],
  },
  issue: {
    name: 'Newsletter issue',
    use: 'Masthead with issue line, a lead story, then two or three shorter stories with read links. The classic editorial newsletter.',
    sections: ['masthead', 'lead-story', 'stories'],
    build: (c) => [E(c.masthead), H(c.title), T(c.lede, { size: 'lg' }), D(), ...c.stories.flatMap(([h, t, link], i) => [...(i ? [D()] : []), H(h, i ? 3 : 2), T(`${t} [${link || 'Read more'}](https://example.com)`)]), ...sign(c)],
  },
  digest: {
    name: 'Link digest',
    use: 'Grouped link lists under small headings. Weekly roundups and curated reading.',
    sections: ['intro', 'groups', 'signoff'],
    build: (c) => [E(c.eyebrow), H(c.title), T(c.lede), ...c.groups.flatMap(([h, items]) => [D(), H(h, 3), L(items)]), ...sign(c)],
  },
  changelog: {
    name: 'Changelog',
    use: 'Version eyebrow, headline, then New / Improved / Fixed lists. Product updates for people who read release notes.',
    sections: ['version', 'new', 'improved', 'fixed', 'cta'],
    build: (c) => [E(c.version), H(c.title), T(c.lede), ...c.groups.flatMap(([h, items]) => [H(h, 3), L(items)]), B(c.cta, c.url, { style: 'outline' })],
  },
  'quote-led': {
    name: 'Quote first',
    use: 'Opens on a customer or guest quote, then the story and a button. Case studies, social proof, testimonials.',
    sections: ['quote', 'story', 'cta'],
    build: (c) => [S(8), Q(c.quote, c.cite), S(8), H(c.title, 2), ...paras(c.body), B(c.cta, c.url)],
  },
  'promo-code': {
    name: 'Code coupon',
    use: 'A greeting, then a band holding the code as a big heading and the terms, then the button. Sales and offers.',
    sections: ['intro', 'code-band', 'terms', 'cta'],
    build: (c) => [H(c.title), T(c.lede), SEC(c.role || 'pop', [E(c.eyebrow || 'Your code', 'center'), { ...H(c.code, 2, 'center'), ...(String(c.code).length <= 8 ? { size: 'display' } : {}) }, T(c.terms, { align: 'center', size: 'sm' })], 32), B(c.cta, c.url, { align: 'center', full: true }), ...paras(c.body, { size: 'sm' })],
  },
  'offer-tiers': {
    name: 'Offer columns',
    use: 'Three offers side by side, each with a heading, a line and a button. Tiered sales, plans, bundles.',
    sections: ['hero', 'tiers', 'fine-print'],
    build: (c) => [SEC(c.role || 'brand', [E(c.eyebrow), H(c.title), T(c.lede)], 40), COLS(...c.tiers.map(([h, t, cta]) => [H(h, 2), T(t), B(cta, 'https://example.com', { style: 'outline', full: true })])), T(c.fine, { size: 'sm' })],
  },
  products: {
    name: 'Product pair',
    use: 'Two products side by side: image slot, name, price, button. Then one line. Shops, restocks, recommendations.',
    sections: ['intro', 'product-grid', 'note'],
    build: (c) => [E(c.eyebrow), H(c.title), T(c.lede), COLS(...c.products.map(([name, price, alt]) => [IMG(alt), H(name, 3), T(price), B('Shop', 'https://example.com', { style: 'outline', full: true })])), ...paras(c.body, { size: 'sm' })],
  },
  'product-feature': {
    name: 'Product spotlight',
    use: 'One product: image slot, name, a spec list, price line, button. Single-product launches and back-in-stock.',
    sections: ['image', 'name', 'specs', 'cta'],
    build: (c) => [IMG(c.image), E(c.eyebrow), H(c.title), T(c.lede), L(c.specs), T(`**${c.price}**`, { size: 'lg' }), B(c.cta, c.url, { full: true })],
  },
  'event-ticket': {
    name: 'Event ticket',
    use: 'An invitation with the details (when, where, length) in a band like a ticket stub, then an agenda list and RSVP. Events and webinars.',
    sections: ['invite', 'details-band', 'agenda', 'rsvp'],
    build: (c) => [E(c.eyebrow), H(c.title), T(c.lede), SEC(c.role || 'soft', c.details.map(([k, v]) => T(`**${k}** ${v}`)), 24), H(c.agendaTitle || 'What we will cover', 2), L(c.agenda), B(c.cta, c.url), ...sign(c)],
  },
  agenda: {
    name: 'Timed agenda',
    use: 'Two columns: times on the left, sessions on the right. Conferences, workshops, long webinars.',
    sections: ['hero-band', 'schedule', 'cta'],
    build: (c) => [SEC(c.role || 'deep', [E(c.eyebrow), H(c.title), T(c.lede)], 40), ...c.slots.map(([time, what]) => COLS([T(`**${time}**`)], [T(what)])), B(c.cta, c.url, { align: 'center' })],
  },
  countdown: {
    name: 'Countdown',
    use: 'A big number of days or hours in a band, what ends, and the button. Deadlines, last chance, event reminders.',
    sections: ['count-band', 'what-ends', 'cta'],
    build: (c) => [SEC(c.role || 'pop', [E(c.eyebrow, 'center'), BIG(c.count), T(c.unit, { align: 'center', size: 'lg' })], 40), H(c.title, 2, 'center'), ...paras(c.body, { align: 'center' }), B(c.cta, c.url, { align: 'center' })],
  },
  survey: {
    name: 'One-question survey',
    use: 'One question and a row of large answer links (0-10 or words) that record the answer on click. Feedback and NPS.',
    sections: ['question', 'answers', 'note'],
    build: (c) => [S(8), T(hello(c)), ...paras(c.body), H(c.question, 2), T(c.answers.map((a) => `**[${a}](https://example.com/answer?v=${encodeURIComponent(a)})**`).join('\u00a0\u00a0\u00a0 '), { size: 'lg' }), T(c.scale || '', { size: 'sm' }), ...sign(c)],
  },
  'survey-choice': {
    name: 'Choice buttons',
    use: 'A question with two or three full-width buttons, one per answer. Preferences, quick polls, frequency choice.',
    sections: ['question', 'choices'],
    build: (c) => [E(c.eyebrow), H(c.title), T(c.lede), ...c.choices.map((x, i) => B(x, `https://example.com/choice/${i + 1}`, { full: true, style: i ? 'outline' : 'fill' })), ...paras(c.body, { size: 'sm' })],
  },
  'offer-letter': {
    name: 'Letter with offer',
    use: 'A short personal note, then a soft box with the offer and its button. Win-back and re-engagement that should not feel like an ad.',
    sections: ['letter', 'offer-box'],
    build: (c) => [S(8), T(hello(c)), ...paras(c.body), SEC(c.role || 'soft', [H(c.offer, 2), T(c.terms), B(c.cta, c.url)], 28), ...sign(c)],
  },
  milestone: {
    name: 'Milestone number',
    use: 'One huge number on a band and what it means, then thanks. Anniversaries, customer counts, thank-you notes.',
    sections: ['number-band', 'thanks', 'cta'],
    build: (c) => [SEC(c.role || 'band', [E(c.eyebrow, 'center'), BIG(c.number), T(c.lede, { align: 'center', size: 'lg' })], 56), ...paras(c.body), ...(c.cta ? [B(c.cta, c.url)] : []), ...sign(c)],
  },
  receipt: {
    name: 'Receipt',
    use: 'A confirmation line, then line items as two columns (item, amount), a total, and details. Orders, invoices, renewals.',
    sections: ['confirmation', 'line-items', 'total', 'details'],
    build: (c) => [E(c.eyebrow), H(c.title), T(c.lede), D(), ...c.lines.map(([k, v]) => COLS([T(k)], [T(v, { align: 'right' })])), D(), COLS([T(`**${c.totalLabel || 'Total'}**`)], [T(`**${c.total}**`, { align: 'right', size: 'lg' })]), SEC('soft', c.details.map(([k, v]) => T(`**${k}** ${v}`, { size: 'sm' })), 20), ...(c.cta ? [B(c.cta, c.url, { style: 'outline' })] : []), ...paras(c.body, { size: 'sm' })],
  },
  security: {
    name: 'Account notice',
    use: 'Plain and serious: what happened, the facts as a list, one button, what to do if it was not them. Sign-ins, password changes, billing problems.',
    sections: ['what-happened', 'facts', 'cta', 'if-not-you'],
    build: (c) => [H(c.title, 2), T(c.lede), L(c.facts), B(c.cta, c.url), D(), ...paras(c.body, { size: 'sm' })],
  },
  calendar: {
    name: 'Dates list',
    use: 'A seasonal note with a list of dates and what happens on each, in columns. Holiday hours, shipping cut-offs, schedules.',
    sections: ['note', 'dates', 'cta'],
    build: (c) => [SEC(c.role || 'band', [E(c.eyebrow), H(c.title)], 36), T(c.lede), ...c.dates.map(([d, what]) => COLS([H(d, 3)], [T(what)])), ...(c.cta ? [B(c.cta, c.url)] : []), ...sign(c)],
  },
  'two-paths': {
    name: 'Two paths',
    use: 'Two columns for two kinds of reader ("If you are new / If you have been here a while"), each with its own button.',
    sections: ['intro', 'two-paths'],
    build: (c) => [E(c.eyebrow), H(c.title), T(c.lede), COLS(...c.paths.map(([h, t, cta]) => [H(h, 3), T(t), B(cta, 'https://example.com', { full: true })])), ...sign(c)],
  },
  roadmap: {
    name: 'Now, next, later',
    use: 'Three stacked parts (shipped, in progress, planned), each a small heading and list. Roadmap updates, investor and community updates.',
    sections: ['intro', 'now', 'next', 'later', 'cta'],
    build: (c) => [E(c.eyebrow), H(c.title), T(c.lede), ...c.parts.flatMap(([h, items], i) => [i === 0 ? SEC('soft', [H(h, 3), L(items)], 20) : null, ...(i ? [H(h, 3), L(items)] : [])].filter(Boolean)), B(c.cta, c.url, { style: 'outline' }), ...sign(c)],
  },
  faq: {
    name: 'Questions answered',
    use: 'Headline, then three or four questions as small headings with short answers. Pricing changes, policy updates, pre-event mail.',
    sections: ['intro', 'questions', 'cta'],
    build: (c) => [H(c.title), T(c.lede), ...c.qa.flatMap(([q, a]) => [H(q, 3), T(a)]), B(c.cta, c.url), ...sign(c)],
  },
  'split-band': {
    name: 'Band and columns',
    use: 'A deep band with the headline, then two columns: a short story on the left and a list on the right. Dense announcements.',
    sections: ['hero-band', 'story-and-list', 'cta'],
    build: (c) => [SEC(c.role || 'deep', [E(c.eyebrow), H(c.title)], 36), COLS(paras(c.body), [H(c.listTitle, 3), L(c.items)]), B(c.cta, c.url)],
  },
  ticket: {
    name: 'Admit one',
    use: 'A confirmed booking shown as a ticket: band with the name, details in columns, a full-width button to add to calendar.',
    sections: ['ticket-band', 'details', 'cta'],
    build: (c) => [SEC(c.role || 'brand', [E(c.eyebrow), H(c.title), T(c.lede)], 32), ...c.details.map(([k, v]) => COLS([E(k, 'left', null)], [T(`**${v}**`)])), B(c.cta, c.url, { full: true }), ...paras(c.body, { size: 'sm' })],
  },
};

/*
 * Every layout also takes the same optional fields, so any template can carry a full email's worth of content:
 *   extra: [['Heading', 'Two to four sentences.'], ...]   more sections (h3 + text)
 *   also: [['Label', 'https://example.com/x'], ...]      a short list of links, under alsoTitle (default "Also")
 *   help: 'Reply to this email: it reaches me...'        a help line
 *   finePrint: 'Offer ends...'                            small print
 * They go before the sign-off (and its P.S.), in that order.
 */
const tail = (c) => [
  ...(c.extra || []).flatMap(([h, t]) => [H(h, 3), T(t)]),
  ...(c.also?.length ? [H(c.alsoTitle || 'Also', 3), L(c.also.map(([label, url]) => `[${label}](${url || 'https://example.com'})`))] : []),
  ...(c.help ? [T(c.help)] : []),
  ...(c.finePrint ? [T(c.finePrint, { size: 'sm' })] : []),
];
for (const layout of Object.values(LAYOUTS)) {
  const build = layout.build;
  layout.build = (c) => {
    const blocks = build(c);
    const more = tail(c);
    if (!more.length) return blocks;
    // Before the sign-off: the last top-level text block that is the signoff or the P.S.
    const marks = [c.signoff, c.ps && `**P.S.** ${c.ps}`].filter(Boolean);
    const at = blocks.findIndex((b) => b.type === 'text' && marks.includes(b.text));
    return at === -1 ? [...blocks, ...more] : [...blocks.slice(0, at), ...more, ...blocks.slice(at)];
  };
}
