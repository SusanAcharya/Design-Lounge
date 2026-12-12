---
title: "Changelog release notes email"
summary: "A release-notes email for an invented error tracker: version line, one headline change, New, Improved and Fixed lists, an outline button, then availability, pricing, doc links and a signed reply line."
platform: web
type: screen
category: newsletter
tags: [email, changelog, release-notes, developers, errors, html-email, mjml]
styles: [minimal, industrial]
motion: none
difficulty: 1
featured: false
published: 2026-12-12
palette: ["#eceef0", "#f9fafb", "#0e0f12", "#4f7d00", "#c9ced5"]
fonts: ["Arial Black", "Tahoma"]
related: [email-milestone-big-number, email-survey-score-row, email-launch-colour-band, email-promo-code-coupon, email-webinar-ticket-stub, email-product-launch, email-newsletter-editorial, email-receipt-transactional]
---

# Changelog release notes email

> **Build brief for a coding agent.** Rebuild this piece in the reader's stack. If they haven't said which stack, ask once, then default to semantic HTML + CSS + a little vanilla JS. Match the numbers below; don't "improve" them.

## What it is

The release-notes email for version 4.12 of an invented error tracker, Ferrylog. A lime uppercase version line ("Ferrylog 4.12 · 3 December 2026"), a heavy headline naming the one change that matters ("One bug, one issue"), a lede that says who the release is for and what changed, then three bulleted groups, New (2), Improved (3) and Fixed (3), and an outline button to the full changelog. After the button the email keeps going for readers who want the details: an "Availability" paragraph, a "What did not change" paragraph on pricing, an "Also" list of two doc links, and a help line signed by the engineering lead. It is one template from the Design Lounge email library: the **changelog** layout filled with the **Circuit Bench** palette (`circuit-bench`), whose colours are roles (band, pop, soft, deep, brand, each with its own text and button colours). Any template works in any palette. The detail worth copying is that every bullet carries a number or a precise noun ("38% fewer open issues", "under 2 seconds on a million events, down from 11", "40 seconds to 9") and that the button is an outline, because the email itself already did the job.

## Reference behaviour

1. A viewer strip above the email (not part of it): sender "Owen at Ferrylog <hello@ferrylog.example>" in 13px bold `#0e0f12`, subject "Ferrylog release notes, 3 December: one bug, one issue" in 15px, preview "Errors from the same bug now group into one issue. Plus release markers, faster search and three fixes." in 13px `#4a515c`.
2. Ground `#eceef0`. 36px below the strip the 600px card begins: `#f9fafb`, 8px radius, no border, no shadow.
3. Inside, everything is left-aligned with 32px side padding: the eyebrow "Ferrylog 4.12 · 3 December 2026" in `#4f7d00`, the `<h1>` "One bug, one issue" at 30/38 in the Arial Black stack, and the lede at 16/26 in Tahoma: "This release is for teams running Ferrylog on production apps with more than a few hundred errors a day. The big change: errors caused by the same bug now group into one issue, even when the stack traces differ by a line number after a deploy."
4. Three groups follow. Each is an `<h3>` at 18/25 and a `<ul>` with 22px left padding, items at 16/26 with 8px below each:
   - **New** (2): "**Smarter grouping.** Ferrylog now groups errors by the frames in your own code and ignores library frames and shifted line numbers. In the beta, 41 teams saw 38% fewer open issues and no missed bugs." and "**Release markers.** Tag a deploy from your CI with one command, **fl release mark**, and every issue shows the first release it appeared in."
   - **Improved** (3): "**Search** across 30 days of events now returns in under 2 seconds on a million events, down from 11.", "**Alert digests** group by issue, so a noisy bug sends one alert an hour, not 400.", "**Source maps** upload in parallel, cutting a typical upload from 40 seconds to 9."
   - **Fixed** (3): "Issues resolved in a release no longer reopen when an old client sends the same error.", "Timestamps on the event page now show in your own timezone.", "The Python SDK no longer drops breadcrumbs when an exception is raised inside a thread."
5. Lead-ins, commands and keys are set in bold, not backticks: the copy reads "**fl release mark**" and renders as `<strong>`. Email text has no code style, so the email library rejects backticks in copy; see Implementation notes for an optional monospace `<code>` span.
6. An outline button, "Read the full changelog", linking to `https://example.com/changelog/4-12`: 2px `#4f7d00` border, 8px radius, transparent fill, `#4f7d00` text 16px bold, padding 14px 28px, 250 × 51px including the border.
7. Extra sections after the button, each an `<h3>` at 18/25 with body at 16/26:
   - "Availability": "Grouping and release markers are live today for every project on the Team and Business plans. Free projects get grouping by Thursday 10 December. Existing issues are not regrouped: the new rules apply to errors from now on."
   - "What did not change": "Pricing is still per event: Team is $26 a month for 100,000 events. Your retention, alert rules and API keys are untouched."
   - "Also": a `<ul>` of two links in `#4f7d00`, underlined, "Docs: how grouping works" (`https://example.com/docs/grouping`) and "Docs: release markers in CI" (`https://example.com/docs/releases`).
8. The help line closes the card at 16/26, two lines split by a `<br>`: "Found a bug in the bug tracker? Reply to this email. It reaches me and the rest of engineering." then "Owen Achterberg, engineering lead, Ferrylog". There is no fine print and no footer in the document; the sending platform adds the unsubscribe link and postal address.
9. At 1280 × 800 the card is 1451px tall and the page runs to 1577px, so it scrolls about two screens. Nothing animates.

## Structure

```
1280 × 800, ground #ECEEF0
              ┌ viewer strip: sender / subject / preview (not the email) ┐
              ↓ 36px
              ╭────────────────────────── 600, r8 ──────────────────────╮
              │ card #F9FAFB, section pad 12/0, cells pad 8/32, 1451 tall│
              │ FERRYLOG 4.12 · 3 DECEMBER 2026 (12/18 caps, #4F7D00)   │
              │ One bug, one issue            (h1 30/38 Arial Black)    │
              │ This release is for teams running Ferrylog ... (16/26)  │
              │ New                           (h3 18/25)                │
              │  • **Smarter grouping.** ... 38% fewer open issues      │
              │  • **Release markers.** ... **fl release mark** ...     │
              │ Improved                                                │
              │  • **Search** ... under 2 seconds, down from 11         │
              │  • **Alert digests** ... one alert an hour, not 400     │
              │  • **Source maps** ... from 40 seconds to 9             │
              │ Fixed                                                   │
              │  • Resolved issues ...  • Timestamps ...  • Python SDK  │
              │ ┌──────────────────────────┐                            │
              │ │ Read the full changelog  │ outline 2px, 250 × 51      │
              │ └──────────────────────────┘                            │
              │ Availability                  (h3) + paragraph          │
              │ What did not change           (h3) + paragraph ($26)    │
              │ Also                          (h3)                      │
              │  • Docs: how grouping works   (link #4F7D00)            │
              │  • Docs: release markers in CI                          │
              │ Found a bug in the bug tracker? Reply to this email...  │
              │ Owen Achterberg, engineering lead, Ferrylog             │
              ╰─────────────────────────────────────────────────────────╯
              (platform footer: unsubscribe + address, added at send)
```

- Blocks document: `text` (eyebrow, colour `$hi`), `heading` level 1, `text` md, then three pairs of `heading` level 3 + `list` (unordered), then `button` (style outline), then `heading` level 3 + `text` twice (Availability, What did not change), `heading` level 3 "Also" + `list` of markdown links, and a final `text` md for the help line (a `\n` in the text renders as `<br>`). The document `footer` is an empty string.
- MJML: `mj-wrapper` for the card with `border-radius="8px"`, one `mj-section` / `mj-column`, `mj-text` rows, `mj-button` with `background-color="transparent"` and `border="2px solid #4f7d00"`.
- HTML output: `role="presentation"` on every layout table; `<h1>` and `<h3>` live inside `mj-text` divs with `margin:0;font:inherit;color:inherit`; lists are real `<ul>`/`<li>`.
- No images. A product screenshot, if added, goes after the lede as an `mj-image` with `alt`.

## Tokens

```css
:root {
  /* palette: Circuit Bench (circuit-bench), mode light */
  --background: #eceef0;      /* page ground */
  --surface: #f9fafb;         /* email card */
  --text: #0e0f12;            /* headings, body, bullets */
  --muted: #4a515c;           /* preview line, small print */
  --accent: #4f7d00;          /* eyebrow, outline button */
  --button-text: #fffdf8;     /* text on a filled accent button */
  --line: #c9ced5;            /* dividers, if added */

  /* roles: each a fill with its own text and button colours */
  --band: #1f5fd6;   --band-text: #fffdf8;   --band-button: #fffdf8;   --band-button-text: #1f5fd6;
  --pop: #b87400;    --pop-text: #141210;    --pop-button: #141210;    --pop-button-text: #b87400;
  --soft: #d6dece;   --soft-text: #0e0f12;   --soft-button: #4f7d00;   --soft-button-text: #fffdf8;
  --deep: #0e0f12;   --deep-text: #eceef0;   --deep-button: #4f7d00;   --deep-button-text: #fffdf8;
  --brand: #4f7d00;  --brand-text: #fffdf8;  --brand-button: #fffdf8;  --brand-button-text: #4f7d00;
  --hi: #4f7d00;     /* eyebrow and highlight */

  /* type: email-safe stacks */
  --font: Tahoma, Geneva, Verdana, sans-serif;
  --heading-font: "Arial Black", "Helvetica Neue", Arial, sans-serif;

  /* layout */
  --width: 600px;  --radius: 8px;
  --gutter: 32px;  --section-pad: 12px;  --cell-pad: 8px;
  --list-indent: 22px;  --item-gap: 8px;
  --btn-pad: 14px 28px;  --btn-border: 2px;  --btn-min-h: 44px;
}
```

Write every value inline as a literal in the HTML; email clients do not read custom properties. The blocks use `$hi`; the renderer swaps it for the palette value.

## Typography

| Role | Family | Size / line | Weight | Tracking | Case |
|---|---|---|---:|---:|---|
| Heading level 1 | Arial Black stack | 30px / 38px | 700 | 0 | sentence |
| Heading level 2 | Arial Black stack | 23px / 30px | 700 | 0 | sentence |
| Heading level 3 (group names) | Arial Black stack | 18px / 25px | 700 | 0 | Title word |
| Text md (lede, list items) | Tahoma stack | 16px / 26px | 400 | 0 | sentence |
| Text lg | Tahoma stack | 19px / 29px | 400 | 0 | sentence |
| Text sm | Tahoma stack | 14px / 22px | 400 | 0 | sentence |
| Eyebrow (version line) | Tahoma stack | 12px / 18px | 700 | 0.14em | UPPERCASE |
| Button | Tahoma stack | 16px / 120% | 700 | 0 | sentence |

Stacks: heading `'Arial Black', 'Helvetica Neue', Arial, sans-serif`; body `Tahoma, Geneva, Verdana, sans-serif`. Arial Black ships on Windows and macOS; iOS and Android fall to Helvetica Neue or Arial at 700, which is lighter but still heavy enough. No web fonts.

## Motion

None. `motion: none`.

## States

- **Button:** outline, not filled: transparent cell, 2px `#4f7d00` border, 8px radius, `#4f7d00` text. Outlook for Windows draws the border on the cell and keeps the padding through `mso-padding-alt`.
- **Link hover:** not reliable in email. Gmail and Outlook strip or ignore `:hover`; never rely on a hover fill to show the outline button is a button. The border and bold label do that at rest.
- **Focus-visible (web view only):** keep the browser outline on the `<a>`.
- **Dark mode:** this is a light palette. Apple Mail leaves it alone unless you declare `color-scheme`; the Gmail app on iOS and Outlook.com invert it, turning the card dark and the text light, which keeps the body readable but drops the lime to 3.9:1 on `#0e0f12`. Add the dark override in Implementation notes for clients that read `prefers-color-scheme`: card becomes the deep role, text becomes deep text, and the eyebrow and button label go to `#eceef0` while the 2px lime border stays.
- **Images off:** nothing changes; there are no images.

## Accessibility

- `<html lang="en">`; the email sits in a `role="article"` wrapper with `aria-roledescription="email"`.
- `role="presentation"` on all layout tables.
- Real text, not images: version line, headings and every bullet are live text and searchable in the inbox.
- Heading order: one `<h1>`, then `<h3>` for each group (no `<h2>` in this layout; a screen reader user can jump between groups with the heading key). Lists are real `<ul>`, announced with their item counts.
- Contrast (WCAG 2): body `#0e0f12` on `#f9fafb` 18.3:1; eyebrow and button label `#4f7d00` on `#f9fafb` 4.7:1; muted `#4a515c` on `#eceef0` 6.9:1; filled-button variant `#fffdf8` on `#4f7d00` 4.8:1. The button border is non-text and needs 3:1; it has 4.7:1.
- Button is 51px tall and 250px wide including the border, above the 44px minimum.
- Any image slot added later (a screenshot of the issue list) needs `alt` that states the finding ("Issue list before and after: 64 open issues grouped into 40"), not "screenshot".

## Responsive rules

- **≥ 600px:** 600px card, 8px radius, centred; 32px inner side padding.
- **480 to 599px:** card fluid to the viewport width, padding unchanged, bullets rewrap under their own indent.
- **< 480px:** columns stack to 100%; this layout is one column, so only wrapping changes. At 375 wide the bullets and paragraphs rewrap and the page grows to 2097px. The button keeps its natural width.
- Clients without media queries get the 600px table.

## Acceptance checklist

**Always**
- [ ] 600px MJML table email, `role="presentation"` on every layout table.
- [ ] Order: eyebrow, `<h1>`, lede, then groups of `<h3>` + `<ul>`, then one button, then any extra `<h3>` sections and the help line.
- [ ] Group headings are 18/25 bold; list items 16/26 with 22px indent and 8px between items.
- [ ] One button, outline style, built as a padded table cell, at least 44px tall.
- [ ] Every colour inline as a hex; no `<style>`-only colours.
- [ ] Font stacks only, no web font link.
- [ ] No images required.
- [ ] No footer in the document; the platform adds unsubscribe and address.
- [ ] All text at least 4.5:1 in light; dark-mode override keeps it at least 4.5:1.
- [ ] Below 480px the single column fills the width without horizontal scroll.

**This demo**
- [ ] Eyebrow "Ferrylog 4.12 · 3 December 2026"; headline "One bug, one issue"; lede starts "This release is for teams running Ferrylog".
- [ ] New: 2 items (**Smarter grouping.** with "41 teams" and "38% fewer open issues"; **Release markers.** with **fl release mark** in bold). Improved: 3 (under 2 seconds, down from 11; one alert an hour, not 400; 40 seconds to 9). Fixed: 3 (reopened issues; timezone; Python SDK breadcrumbs).
- [ ] Button "Read the full changelog" to `/changelog/4-12`; palette `circuit-bench` with `#4f7d00` accent on `#f9fafb`.
- [ ] After the button: "Availability" (Thursday 10 December), "What did not change" ($26 a month for 100,000 events), "Also" with the two doc links, then the help line signed "Owen Achterberg, engineering lead, Ferrylog".
- [ ] Sender "Owen at Ferrylog <hello@ferrylog.example>", subject "Ferrylog release notes, 3 December: one bug, one issue".

## Implementation notes

**Get it from the library.** On the Design Lounge MCP server, `get_email` with `id: "feature-update-changelog-techy"` returns the editable blocks document (schema `blocks-v2`) and the MJML. `palette` recolours it with any other palette id, `brand` lays the sender's accent, fonts and radius over it, and `credit: false` drops the "Designed using Design Lounge" line. For your own release, call `compose_email` with `layout: "changelog"`, a `palette`, and a `copy` object: `version`, `title`, `lede`, `groups` (an array of `[name, [items]]`), `cta`, `url`, and optionally `extra` (an array of `[heading, paragraph]`), `also` (an array of `[label, url]`) and `help` (a line break with `\n`). Keep it to three groups of five items or fewer.

**The outline button.** Transparent cell, border on the cell, padding on both the link and `mso-padding-alt`:

```html
<td align="center" bgcolor="transparent" role="presentation" valign="middle"
    style="border:2px solid #4f7d00;border-radius:8px;mso-padding-alt:14px 28px;background:transparent">
  <a href="https://example.com/changelog/4-12" target="_blank"
     style="display:inline-block;padding:14px 28px;color:#4f7d00;background:transparent;
            font:700 16px/120% Tahoma,Geneva,Verdana,sans-serif;text-decoration:none;border-radius:8px">
    Read the full changelog</a>
</td>
```

**Lists that survive Outlook, and optional code spans.** Reset margins inline and give each item its gap; Outlook ignores `margin` on `<ul>` set in a stylesheet. The library ships commands and keys as bold (`**fl release mark**` becomes `<strong>`) and rejects backticks, because email text has no code style. As an optional enhancement in your own renderer, you can set them in a `<code>` span with a system mono stack, kept at body size:

```html
<ul style="margin:0;padding-left:22px">
  <li style="margin:0 0 8px"><strong>Release markers.</strong> Tag a deploy from your CI with one command,
    <code style="font:15px/26px 'Courier New',Courier,monospace;color:#0e0f12">fl release mark</code>,
    and every issue shows the first release it appeared in.</li>
</ul>
```

**Dark override for clients that read it** (Apple Mail, Outlook for Mac). Declare `<meta name="color-scheme" content="light dark">`, give the `mj-wrapper`, the eyebrow `mj-text` and the `mj-button` `css-class` values `card`, `eyebrow` and `btn`, then in the head:

```css
@media (prefers-color-scheme: dark) {
  .card, .card table { background:#0e0f12 !important; }
  .card div { color:#eceef0 !important; }
  .eyebrow, .btn a { color:#eceef0 !important; }   /* lime keeps only the 2px border */
}
```

**Email-safe rules this piece keeps.** 600px table layout from MJML; single column below 480px; font stacks, not web fonts; every colour inline; buttons as padded table cells at least 44px tall; no images required; the sending platform adds the unsubscribe link and postal address.

Common mistakes: a screenshot of the changelog page in place of live text; "Various bug fixes" instead of naming each fix; a filled button so loud it competes with the headline; markdown backticks left in the copy, where they show as typed or as `<code>` in a proportional font; a fourth group called "Other".
