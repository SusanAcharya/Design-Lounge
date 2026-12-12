---
title: "Webinar invite with a ticket stub"
summary: "A developer webinar invite in grey and cobalt: mono body, a pale-blue ticket stub with when, where, length and cost, a timed agenda, one button, speaker notes."
platform: web
type: screen
category: newsletter
tags: [email, webinar, event, invite, html-email, mjml]
styles: [minimal, terminal]
motion: none
difficulty: 1
featured: false
published: 2026-12-12
palette: ["#eef1f3", "#ffffff", "#cfdff5", "#0e66eb", "#0f1418"]
fonts: ["Helvetica Neue", "Courier New"]
related: [email-launch-colour-band, email-promo-code-coupon, email-changelog-release-notes, email-milestone-big-number, email-survey-score-row, email-product-launch, email-newsletter-editorial, email-receipt-transactional]
---

# Webinar invite with a ticket stub

> **Build brief for a coding agent.** Rebuild this piece in the reader's stack. If they haven't said which stack, ask once, then default to semantic HTML + CSS + a little vanilla JS. Match the numbers below; don't "improve" them.

## What it is

An invite to a 45-minute live walkthrough from an invented preview-builds company, Stackwell: "Pull request to preview", which follows one pull request to a shareable preview URL. A cobalt eyebrow and a Helvetica headline sit on a white card, a two-to-three-line pitch follows in Courier, then a full-width pale-blue panel works as the ticket stub (When, Where, Length, Cost, each with a bold label), a timed six-item agenda, one cobalt button "Save my seat", three short sections under small headings (speakers, what to prepare, calendar and recording) and a signed name. It is one template from the Design Lounge email library: the **event-ticket** layout filled with the **Fog City** palette (`fog-city`). Palette colours are roles (`band`, `pop`, `soft`, `deep`, `brand`, each with its own text and button colours); this layout puts the stub in the `soft` role, so any palette recolours it and this palette fits any template. The detail worth copying is that the facts a reader needs to decide (date and time with time zone, place, length, cost) sit together in one tinted block above the agenda, so the email answers "can I make it?" before it asks for a click.

## Reference behaviour

1. Viewer strip (demo only, not part of the email): "Priya at Stackwell <hello@stackwell.example>", subject "Webinar: from pull request to preview in 45 minutes", preview "A live Stackwell walkthrough on Thursday 14 January, 17:00 UTC. A real repo, no slides." 13px/1.45 Helvetica, sender and subject in `#0f1418` (subject 15px), preview in `#4a5560`, on `#eef1f3`.
2. 36px of page colour, then the 600px card: `#ffffff`, 8px radius, `overflow:hidden`.
3. Intro section (12px padding top and bottom), all left-aligned at 32px gutters: eyebrow "STACKWELL LIVE" (Courier New 12/18, 700, uppercase, +0.14em, `#0e66eb`), headline "Pull request to preview" (Helvetica Neue 30/38, 700, `#0f1418`), pitch "We open a pull request on a real web app repo and follow it all the way to a shareable preview URL, with tests, seeded data and a teardown at the end." (Courier New 16/26, `#0f1418`).
4. Ticket stub: `#cfdff5`, full card width, 24px padding top and bottom, four rows in `#0f1418` Courier 16/26, each a bold label then the value:
   - "**When** Thursday 14 January 2027, 17:00 to 17:45 UTC"
   - "**Where** Online. The join link arrives by email when you register"
   - "**Length** 45 minutes, then 15 minutes of questions"
   - "**Cost** Free for anyone on a Stackwell plan, including Hobby"
5. Agenda section (12px padding): h2 "What we will cover" (Helvetica Neue 23/30, 700), then a bulleted list, 22px left indent, 8px between items, each item starting with a bold time:
   - "**17:00** Connect a Git repo and set the build command"
   - "**17:08** Seed a preview database from a 2,000 row fixture"
   - "**17:18** Run the test suite in parallel across 4 runners"
   - "**17:28** Share the preview URL and collect review comments"
   - "**17:35** Auto teardown after merge, and what it costs"
   - "**17:45** Your questions"
6. One button, left-aligned, straight after the agenda: "Save my seat", `#0e66eb` fill, `#fffdf8` Courier 16px/700 label, 14px 28px padding, 8px radius, about 47px tall, in a 12px 32px row.
7. Three extra sections follow the button, each a Helvetica Neue 18/25 bold `<h3>` (`#0f1418`, 8px row padding) over one Courier 16/26 paragraph:
   - "Speakers": "**Priya Raman**, head of developer education at Stackwell, runs the onboarding sessions for new teams. **Leo Fischer**, an engineer on the build team, cut median preview time from 6 minutes to 90 seconds this year."
   - "What to prepare": "Nothing is required. To follow along, have a repo with a working build command and a seed script. Any Node or Python project works."
   - "Calendar and recording": "Registering adds a calendar invite with the link. If you cannot make it, register anyway: the recording arrives by email within 24 hours."
8. Sign-off "Priya Raman, head of developer education at Stackwell" in body text. There is no separate help line or fine print; the calendar and recording section answers the "what if I miss it" question.
9. No footer in the template: the sending platform appends unsubscribe and postal address.
10. The card is about 1,360px tall, so the page scrolls in the 800px frame. Nothing animates and nothing changes on hover.

## Structure

```
1280 x 800 frame, page #eef1f3, scrolls (card about 1,360 tall)
          ┌ viewer strip (demo only): sender / subject / preview ┐
                              36px
          ┌──────────── card 600, #ffffff, r8, clip ────────────┐
          │  12                                                 │
          │  STACKWELL LIVE               eyebrow #0e66eb       │
          │  Pull request to preview      h1 Helvetica 30/38    │
          │  We open a pull request on ...  Courier 16/26       │
          │  12                                                 │
          │░░░░░░░░ ticket stub #cfdff5, padding 24 ░░░░░░░░░░░░│
          │░ When    Thursday 14 January 2027, 17:00 to ...    ░│
          │░ Where   Online. The join link arrives by ...      ░│
          │░ Length  45 minutes, then 15 minutes of questions  ░│
          │░ Cost    Free for anyone on a Stackwell plan, ...  ░│
          │░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│
          │  12                                                 │
          │  What we will cover           h2 23/30              │
          │   • 17:00 Connect a Git repo and set the ...        │
          │   • 17:08 Seed a preview database from a ...        │
          │   • 17:18 Run the test suite in parallel ...        │
          │   • 17:28 Share the preview URL and ...             │
          │   • 17:35 Auto teardown after merge, and ...        │
          │   • 17:45 Your questions      ul pad-left 22, li 8  │
          │  [ Save my seat ]   #0e66eb, pad 14/28, r8          │
          │  Speakers                     h3 Helvetica 18/25    │
          │  Priya Raman, head of developer education ...       │
          │  What to prepare              h3                    │
          │  Nothing is required. To follow along, ...          │
          │  Calendar and recording       h3                    │
          │  Registering adds a calendar invite ...             │
          │  Priya Raman, head of developer education at ...    │
          │  12                                                 │
          └─────────────────────────────────────────────────────┘
            (platform footer: why you get this, unsubscribe, address)
```

- `<html lang="en">`, `<body>` with `background-color:#eef1f3`, then `<div role="article" aria-roledescription="email" lang="en">`.
- Top spacer section, then an `mj-wrapper` card (`#ffffff`, 8px radius) with three `mj-section`s: intro, ticket stub, then agenda, button and extra sections.
- Intro: eyebrow `<div>`, `<h1>` inside a styled `<div>`, pitch `<div>`.
- Ticket stub: four text `<div>`s, each starting with `<strong>`.
- Agenda: `<h2>` inside a styled `<div>`, a real `<ul>` with six `<li>`, each opening with a `<strong>` time, then the `mj-button`.
- Extra sections: three pairs of `mj-text` rows (an `<h3>` inside a styled `<div>`, then a paragraph `<div>`; speaker names in `<strong>`), then the sign-off `<div>`.
- Every table carries `role="presentation"`; every text cell has its colour, font stack, size and line height inline.

## Tokens

```css
:root {
  /* Fog City theme (mode: light) */
  --background: #eef1f3;   /* fog grey page */
  --surface: #ffffff;      /* card */
  --text: #0f1418;         /* headings and copy */
  --muted: #4a5560;        /* viewer strip, small print */
  --accent: #0e66eb;       /* default button fill (cobalt) */
  --button-text: #fffdf8;  /* label on accent */
  --line: #cdd3d8;         /* rules, if a layout adds one */

  /* roles: fill, text on it, button on it, button label */
  --band: #3d4a5c;  --band-text: #fffdf8;  --band-button: #fffdf8;  --band-button-text: #3d4a5c;
  --pop: #22937a;   --pop-text: #141210;   --pop-button: #141210;   --pop-button-text: #22937a;
  --soft: #cfdff5;  --soft-text: #0f1418;  --soft-button: #0e66eb;  --soft-button-text: #fffdf8;
  --deep: #0f1418;  --deep-text: #eef1f3;  --deep-button: #0e66eb;  --deep-button-text: #fffdf8;
  --brand: #0e66eb; --brand-text: #fffdf8; --brand-button: #fffdf8; --brand-button-text: #0e66eb;
  --hi: #0e66eb;    /* eyebrow colour */

  /* type: stacks only, no web fonts */
  --font-heading: "Helvetica Neue", Helvetica, Arial, sans-serif;
  --font-body: "Courier New", Courier, monospace;

  /* layout */
  --width: 600px;  --gutter: 32px;  --radius: 8px;
  --stub-pad: 24px;  --section-pad: 12px;  --row-pad: 8px;
  --list-indent: 22px;  --list-gap: 8px;
  --button-pad: 14px 28px;  --button-min-height: 44px;
}
```

These are the source values; in the sent email every one of them is written inline, because email clients drop custom properties.

## Typography

| Role | Family | Size / line | Weight | Tracking | Case |
|---|---|---|---:|---:|---|
| Heading 1 | Helvetica Neue stack | 30px / 38px | 700 | 0 | sentence |
| Heading 2 (agenda title) | Helvetica Neue stack | 23px / 30px | 700 | 0 | sentence |
| Heading 3 (section heads) | Helvetica Neue stack | 18px / 25px | 700 | 0 | sentence |
| Text (pitch, stub, list, sections, sign-off) | Courier New stack | 16px / 26px | 400, labels, times and names 700 | 0 | sentence |
| Text lg (unused here) | Courier New stack | 19px / 29px | 400 | 0 | sentence |
| Text sm (unused here) | Courier New stack | 14px / 22px | 400 | 0 | sentence |
| Eyebrow | Courier New stack | 12px / 18px | 700 | 0.14em | UPPERCASE |
| Button | Courier New stack | 16px / 120% | 700 | 0 | sentence |

Courier New at 16px sets about 56 characters per line in the 536px column; it reads as a terminal without needing a web font. Keep the headline in the sans: a 30px Courier headline gets very wide and thin.

## Motion

None. `motion: none`. No animated countdown or "live" dot; the date and time zone in the stub do that job in text.

## States

- **Button:** one state. `#0e66eb` cell, `#fffdf8` label, 8px radius. Link hover is not reliable in email (Gmail strips many `:hover` rules, Outlook for Windows ignores them), so the demo has no hover state and none should carry meaning.
- **Focus-visible:** only exists in a browser view of the email; leave the browser default outline.
- **Dark-mode clients:** Fog City is a light palette. Apple Mail keeps an email's own background colours; the Gmail app on iOS and Outlook can invert light palettes, and you cannot opt out there. Add `<meta name="color-scheme" content="light">` and `<meta name="supported-color-schemes" content="light">` so clients that respect them keep the white card. Where a client inverts anyway, the near-black `#0f1418` text on white or pale blue becomes light on dark at a similar ratio, and the cobalt button is usually left alone with its light label.
- **After the event:** not a state of the email. Send a separate recording email; do not rely on the link changing.
- **Images off:** nothing to lose; the piece uses no images.

## Accessibility

- `lang="en"` on `<html>` and on the article wrapper; `dir="auto"`.
- Every layout table has `role="presentation"`; the agenda is a real `<ul>`, so screen readers announce "list, 6 items".
- The stub labels are `<strong>` inside the sentence, so "When Thursday 14 January 2027, 17:00 to 17:45 UTC" reads naturally aloud. Always give the time zone.
- Heading order: `<h1>` (the headline), then `<h2>` (the agenda title), then three `<h3>` section heads under it, with no skipped level.
- The button label names the action ("Save my seat"); the tap target is about 47px tall.
- Contrast, computed from the hexes: text `#0f1418` on `#ffffff` 18.5:1; eyebrow `#0e66eb` on `#ffffff` 5.1:1; stub text `#0f1418` on `#cfdff5` 13.7:1; button label `#fffdf8` on `#0e66eb` 5.0:1; muted `#4a5560` on `#eef1f3` 6.7:1 and on `#ffffff` 7.6:1. Do not set cobalt text on the pale-blue stub: `#0e66eb` on `#cfdff5` is only 3.8:1.
- If a speaker photo is added later, give it `alt` text with the name and role ("Priya Raman, head of developer education at Stackwell"), and keep the name in text too.

## Responsive rules

- ≥ 600px viewport (including 1280, 1024, 768 desktop panes): 600px card, centred, grey page on both sides.
- 480 to 599px: the card is fluid (`max-width:600px; width:100%`), 32px gutters stay; stub rows and agenda items rewrap; the button keeps its intrinsic width.
- < 480px: MJML's `min-width:480px` column rule stops applying and columns stack to 100%. This layout is one column, so it reads the same. If you split the stub into a label column and a value column, this is where the two stack.
- Clients that ignore `<style>` still get the single column, because the inline widths are 100%.

## Acceptance checklist

**Always**
- [ ] The email is a 600px MJML table layout with `role="presentation"` on every table.
- [ ] Eyebrow in the palette's `hi` colour, h1, pitch, then a full-width stub in the `soft` role with the When, Where, Length and Cost rows.
- [ ] Each stub row starts with a bold label; the time includes a time zone.
- [ ] The agenda is a real `<ul>`, 22px indent, 8px between items, under a 23/30 bold `<h2>` title.
- [ ] Exactly one button, built as a padded table cell, at least 44px tall, after the agenda and before the extra sections.
- [ ] Extra sections are an `<h3>` (18/25 bold) over one 16/26 paragraph each.
- [ ] Every colour, font stack and size is inline; no web fonts load.
- [ ] Type matches the scale: h1 30/38 bold, h2 23/30 bold, text 16/26, eyebrow 12/18 bold uppercase 0.14em.
- [ ] No images are required to read the email.
- [ ] Below 480px the layout is a single column.
- [ ] No footer in the template; the sending platform adds unsubscribe and address. Every text pair is at least 4.5:1.

**This demo**
- [ ] Eyebrow "Stackwell live", headline "Pull request to preview"; subject "Webinar: from pull request to preview in 45 minutes"; sender "Priya at Stackwell <hello@stackwell.example>".
- [ ] Stub: "When Thursday 14 January 2027, 17:00 to 17:45 UTC", "Where Online. The join link arrives by email when you register", "Length 45 minutes, then 15 minutes of questions", "Cost Free for anyone on a Stackwell plan, including Hobby".
- [ ] Agenda of six timed items from "17:00" to "17:45 Your questions"; button "Save my seat" in `#0e66eb`.
- [ ] Extra sections in order: "Speakers" (Priya Raman, Leo Fischer), "What to prepare", "Calendar and recording"; sign-off "Priya Raman, head of developer education at Stackwell".
- [ ] Palette Fog City: stub `#cfdff5` on a `#ffffff` card on `#eef1f3`, 8px radius.

## Implementation notes

**Getting it.** Through the Design Lounge MCP: `get_email` with id `event-ticket-techy-webinar` returns this email (blocks schema `blocks-v2`); pass a palette id (or brand colours) to recolour it. `compose_email` with layout `event-ticket` and your own copy (`eyebrow`, `title`, `lede`, `details` pairs, `agendaTitle`, `agenda`, `cta`, `url`, `extra` as `[heading, text]` pairs, `signoff`) builds a new one in the same shape. Both return an editable blocks document and MJML.

**The stub is a `soft` section built from details pairs.** The copy stores `details` as `[label, value]` pairs; the layout turns each into a text block with a bold label. Swap the palette and the stub takes that palette's `soft` and `softText`:

```js
const details = [
  ["When", "Thursday 14 January 2027, 17:00 to 17:45 UTC"],
  ["Where", "Online. The join link arrives by email when you register"],
  ["Length", "45 minutes, then 15 minutes of questions"],
  ["Cost", "Free for anyone on a Stackwell plan, including Hobby"],
];
const stub = {
  type: "section", background: "$soft", textColor: "$softText", padding: 24,
  blocks: details.map(([label, value]) => ({ type: "text", text: `**${label}** ${value}`, align: "left", size: "md" })),
};
```

**A list that survives Outlook.** Reset margins inline and give the indent in pixels; Outlook otherwise adds its own large left margin:

```html
<div style="font-family:'Courier New',Courier,monospace;font-size:16px;line-height:26px;color:#0f1418">
  <ul style="margin:0;padding-left:22px">
    <li style="margin:0 0 8px"><strong>17:00</strong> Connect a Git repo and set the build command</li>
    <li style="margin:0 0 8px"><strong>17:08</strong> Seed a preview database from a 2,000 row fixture</li>
    <li style="margin:0 0 8px"><strong>17:18</strong> Run the test suite in parallel across 4 runners</li>
    <li style="margin:0 0 8px"><strong>17:28</strong> Share the preview URL and collect review comments</li>
    <li style="margin:0 0 8px"><strong>17:35</strong> Auto teardown after merge, and what it costs</li>
    <li style="margin:0 0 8px"><strong>17:45</strong> Your questions</li>
  </ul>
</div>
```

**Email-safe rules.** 600px table layout; single column under 480px; font stacks (Helvetica Neue, Courier New), never web fonts. Every colour is inline. The button is a padded table cell with `bgcolor` so Outlook paints it, at least 44px tall. No image is needed. The sending platform appends the unsubscribe link and postal address, so the template has no footer. If you add a calendar link, make it a plain text link in the "Calendar and recording" section, not a second button.

Common mistakes: a time with no time zone; a speaker headshot as the only place the speaker's name appears; the agenda as `<br>`-separated lines with typed bullets, which screen readers read as one run-on paragraph; cobalt label text inside the pale-blue stub, which fails contrast.
