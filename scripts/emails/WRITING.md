# Writing email templates (brief for template writers)

You write one file of email templates for the Design Lounge email library. Each template = a layout (structure,
already built) + a palette (colours, already built) + YOUR copy. The build turns them into editable email documents.

## Read first
- mcp/src/email-layouts.mjs: every layout and exactly which copy fields (`c.xxx`) it reads. Match them exactly.
  Tuples matter: e.g. steps: [['Heading', 'line'], ...]; features: [['Heading','line'], ...]; stats: [['48%','label'],...];
  stories: [['Headline','summary','Read link label'], ...]; groups (digest/changelog): [['Heading', ['item', ...]], ...];
  tiers: [['Name','line','Button label'], ...]; products: [['Name','$price','image alt'], ...]; details/lines/dates: [['label','value'], ...];
  slots: [['09:30','session'], ...]; paths: [['Heading','line','Button'], ...]; parts: [['Shipped', ['item',...]], ...]; qa: [['Question?','Answer'], ...].
  Optional fields: greeting, signoff, ps, role (band colour: band | pop | soft | deep | brand), cta on letter/milestone/calendar/receipt.
  body is ALWAYS an array of paragraph strings.
- scripts/emails/palettes.mjs PICKS: theme ids and the moods each suits. A template's `theme` MUST list its `mood`.
- scripts/emails/templates/a-welcome.mjs: three finished examples. Copy that shape exactly.

## Entry shape
{ id (kebab, unique, prefix with category e.g. 'promo-...'), name (2-4 words), category, mood, layout, theme, tags (2-5),
  subject (<=70 chars), previewText (<=110 chars, adds to the subject, never repeats it), copy: {...} }
Categories: welcome onboarding newsletter product-launch announcement feature-update promo-sale event-webinar re-engagement feedback-survey digest milestone holiday-seasonal notice
Moods: simple professional minimal subtle editorial bold funky playful cool luxury brutalist warm techy

## Copy rules (the build rejects violations)
- Real, specific, plausible copy for a FICTIONAL small company (invent a name per template; never a real brand). Concrete nouns, numbers, times, prices. No lorem, no "Heading", no "Your text here".
- Voice matches the mood: brutalist = blunt, short, capital-free shouting is fine; luxury = spare and quiet; playful = warm and light; professional = plain, exact; techy = precise, a little dry.
- Personalisation: {{first_name | there}} (ALWAYS with a fallback). Other fields allowed: {{plan_name | your plan}}, {{city | your city}}, {{company_name | us}} (subjects only). Never {{unsubscribe_url}} or {{company_address}}.
- Every URL is https://example.com or https://example.com/some-path.
- Text supports **bold**, *italic*, [label](https://example.com/x) and \n line breaks.
- Banned: em dash and en dash (use a comma, colon or full stop), emoji, "seamless", "elevate", "unlock", "supercharge", "game-changer", "revolutionize", "cutting-edge", "delve", "leverage", "robust", "stunning", "sleek", "world-class", "empower", "synergy". Also avoid "exciting", "we're thrilled", "don't miss out", hype.
- Short: an email is read in 20 seconds. Paragraphs 1-3 sentences. Headlines under 8 words.
- No logo blocks, no unsubscribe lines (the platform adds those).

## Variety
- Use at least 12 different layouts in your file; no layout more than 4 times.
- Cover every mood listed for your batch; vary themes (don't reuse one theme more than 3 times).
- Two templates in the same category must differ in layout or mood, and their copy must be for different businesses (SaaS, shop, cafe, clinic, studio, school, newsletter writer, nonprofit, gym, hotel, bank, game, agency...).

## Check
Run from /Users/postgres/Documents/projects/designs:
  node scripts/emails/build.mjs --check scripts/emails/templates/<your-file>.mjs
Fix every problem it prints until it says 0 problems. Only edit YOUR file. Do not run the build without --check.

## brand and signoff (required from v4)
- brand: the made-up company name exactly as written in the copy, e.g. 'Tallyhouse'. A platform replaces it everywhere
  (subject, preview, every heading, text, button and link label) with the sender's name, so it must be spelled the same
  everywhere in the template, and it must be the ONLY form used: not "Northfold" in one place and "Northfold Credit
  Union" in another (pick one, rewrite the copy to use it). Possessives ("Tallyhouse's") are fine. Omit if no name appears.
- signoff: the signer's person name exactly as written (e.g. 'Jess', or 'Mira Okafor' if always written in full).
  Same rule: one form only. Omit if no person signs. It must not contain the brand.

## plain-note layout and the plain palette (v5)
- plain-note: greeting, body paragraphs, signoff, optional ps. No headings, no button. The body MUST contain exactly one
  inline link like "...you can [book a 15 minute call](https://example.com/call) if that is easier." Write like a
  founder typing: first person, short, specific, one ask. Subject lines lowercase-ish and plain ("quick question about
  your first week"), never salesy.
- plain palette: white, system type, blue link. Suits simple, minimal, subtle, professional. Use it for most plain
  notes; a few can use other light palettes in those moods.

## v5: full emails (the build enforces word counts)
Every template must read like a real email a real company sent. Keep the template's layout and mood; add the real
content inside it. Word counts (all text; the build rejects below the minimum):
- newsletter / digest: 300-600. 3-5 real stories, each a headline, 2-4 sentences and a link; a short intro from a named
  person; "also this month" links (use `also`); a one-line sign-off.
- onboarding / welcome: 150-280. What they just got, 2-4 concrete next steps with what each does for them, a help line
  (`help`: "Reply to this email: it reaches me, usually within a day"), a P.S.
- product-launch / feature-update / announcement: 180-350. What changed and who it is for, 3-5 specifics (numbers,
  limits, availability: "on Growth and above", "rolling out this week"), how to try it, what did not change, a link to
  the changelog or docs.
- promo-sale / holiday-seasonal: 120-250. The offer, exact terms (dates with times and timezone, code, exclusions,
  minimums), 2-4 products or plans with real-looking prices, the deadline repeated near the end, fine print (`finePrint`).
- event-webinar: 150-280. What, when (date, time, timezone, length), where or how to join, agenda with times, speakers
  with one-line bios, what to prepare, add-to-calendar and a recording note.
- notice: full transactional detail (min 90). Order or invoice number, dated line items with quantities, prices, tax,
  total, payment method (last 4), billing or shipping address, what happens next, help contact. Security notices:
  device, browser, approximate location, time, "if this was not you" steps.
- re-engagement / feedback-survey / milestone: 100-220. Specific and personal (their own numbers, why now, one choice).
- Posters and brutalist designs stay punchy at the top but carry a real body (90+ words) under the hero.
Every layout also accepts the optional fields `extra` ([['Heading','2-4 sentences'], ...]), `also` ([['Label','https://example.com/x'], ...] with optional `alsoTitle`), `help` and `finePrint`; they are placed before the sign-off. Use them to add content without changing the layout.
Make it real: dates in 2026 (or January 2027), times with timezones, prices with currency, order numbers, plan names,
specific numbers ("cut build times from 9 minutes to 2"), named senders with roles. Plain, specific, no hype. Never
invent awards, press, or quotes from real people or companies; invented quotes from invented people are fine.
Postwick: read scripts/emails/PLATFORM-FACTS.md. Software/startup emails use Postwick (the invented email platform) as the brand, with ONLY those facts.
Check only your own file: node scripts/emails/build.mjs --check <file>. Other files are being rewritten at the same time,
so do not run the full build.
