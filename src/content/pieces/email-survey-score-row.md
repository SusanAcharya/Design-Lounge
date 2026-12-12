---
title: "Survey email with a score row"
summary: "A one-question NPS email for an invented credit union: context, the question, eleven linked numbers from 0 to 10, the scale in words, what happens next, a help line and a signed name."
platform: web
type: screen
category: newsletter
tags: [email, survey, nps, feedback, html-email, mjml]
styles: [minimal, soft]
motion: none
difficulty: 1
featured: false
published: 2026-12-12
palette: ["#f2f6f8", "#ffffff", "#1a2430", "#3a8aa8", "#c8d4dc"]
fonts: ["Tahoma", "system-ui"]
related: [email-milestone-big-number, email-changelog-release-notes, email-launch-colour-band, email-promo-code-coupon, email-webinar-ticket-stub, email-product-launch, email-newsletter-editorial, email-receipt-transactional]
---

# Survey email with a score row

> **Build brief for a coding agent.** Rebuild this piece in the reader's stack. If they haven't said which stack, ask once, then default to semantic HTML + CSS + a little vanilla JS. Match the numbers below; don't "improve" them.

## What it is

The one-question survey from an invented credit union, Northfold: "Hi Asha,", two short paragraphs of context (what changed this year, and that the question is asked once a year in December), the question "How likely are you to recommend Northfold to a friend?" as a heading, and a single row of eleven bold, underlined numbers from 0 to 10, each its own link that records the answer in one click. A line under the row explains the scale in words; a short "What happens with your answer" section says who reads the scores; a help line points to the optional comment box or a reply; and Ruth Abara, head of member services, signs it. It is one template from the Design Lounge email library: the **survey** layout filled with the **Glacier** palette (`glacier`), whose colours are roles (band, pop, soft, deep, brand, each with its own text and button colours). Any template works in any palette. The detail worth copying is that the email is the survey: no "Take our survey" button, no landing page before the question, and the preview text says so ("Tap a number. That is the whole survey, and it shapes what we fix in 2027.").

## Reference behaviour

1. A viewer strip above the email (not part of it): sender "Ruth at Northfold <hello@northfold.example>" in 13px bold `#1a2430`, subject "One question about Northfold, Asha" in 15px, preview "Tap a number. That is the whole survey, and it shapes what we fix in 2027." in 13px `#4a5a68`.
2. Ground `#f2f6f8`. 36px below the strip the 600px card starts: `#ffffff`, 14px radius, no border, no shadow. An 8px spacer opens the card.
3. "Hi {{first_name | there}}," at 16/26 (the demo fills "Asha"), then two context paragraphs at 16/26, all `#1a2430`, 32px side padding:
   - "You opened your account with Northfold, your credit union, a few years ago, and this year we changed a lot: the new mobile app in April, longer branch hours on Saturdays, and faster card replacements."
   - "We ask every member this once a year, in December, so we can see whether those changes helped."
4. The question "How likely are you to recommend Northfold to a friend?" as an `<h2>` at 23/30 bold in the system stack, two lines at 600px.
5. The score row at 19/29: eleven links, "0" to "10", each `<strong>` and underlined, colour `#3a8aa8`. Between numbers: three no-break spaces and one normal space, so the row can wrap only between numbers. Each glyph box measures 12 × 23px ("10" is 24 × 23); numbers sit 36px apart, centre to centre.
6. Each link goes to the answer endpoint with its value (`/answer?v=0` to `/answer?v=10`). One click records the answer; the landing page thanks the reader and offers an optional comment box.
7. The scale line at 14/22: "0 = not at all likely, 10 = extremely likely. One click records your answer."
8. An extra section: the `<h3>` "What happens with your answer" at 18/25, then at 16/26: "Our member board reads every score and comment in January, and the top three complaints become next year’s fixes. Last year that list gave us Saturday hours."
9. The help line at 16/26: "Want to tell us more? After you click, there is an optional comment box. Or reply to this email: it reaches our member services team directly."
10. The sign-off at 16/26 on three lines split by `<br>`: "Thank you," / "Ruth Abara" / "Head of member services, Northfold". There is no fine print and no footer in the document; the sending platform adds the unsubscribe link and postal address.
11. At 1280 × 800 the card is 692px tall and the page runs to 817px. At 375 wide the row wraps after "7": 0 to 7 on the first line, 8 to 10 on the second. Nothing animates.

## Structure

```
1280 × 800, ground #F2F6F8
              ┌ viewer strip: sender / subject / preview (not the email) ┐
              ↓ 36px
              ╭─────────────────────────── 600, r14 ────────────────────╮
              │ card #FFFFFF, 8px spacer, cells pad 8/32, 692 tall      │
              │ Hi Asha,                                   (16/26)      │
              │ You opened your account with Northfold ... (16/26)      │
              │ We ask every member this once a year ...   (16/26)      │
              │ How likely are you to recommend            (h2 23/30)   │
              │ Northfold to a friend?                                  │
              │ 0   1   2   3   4   5   6   7   8   9   10  (19/29 bold │
              │ ‾   ‾   ‾   ‾   ‾   ‾   ‾   ‾   ‾   ‾   ‾‾   links,     │
              │                                  36px pitch, #3A8AA8)   │
              │ 0 = not at all likely, 10 = extremely likely. (14/22)   │
              │ What happens with your answer              (h3 18/25)   │
              │ Our member board reads every score ...     (16/26)      │
              │ Want to tell us more? After you click ...  (16/26)      │
              │ Thank you,                                              │
              │ Ruth Abara                                              │
              │ Head of member services, Northfold         (16/26)      │
              ╰─────────────────────────────────────────────────────────╯
              (platform footer: unsubscribe + address, added at send)
```

- Blocks document: `spacer` (8), `text` greeting, two `text` context paragraphs, `heading` level 2, `text` size lg (the row, written as markdown links in bold), `text` size sm (the scale), `heading` level 3 + `text` (what happens with your answer), `text` help line, `text` sign-off (lines split with `\n`, rendered as `<br>`). The document `footer` is an empty string.
- MJML: `mj-wrapper` card with `border-radius="14px"`, one `mj-section` / `mj-column`, `mj-spacer`, and `mj-text` for every row. There is no `mj-button`: the answers are the calls to action.
- HTML output: `role="presentation"` on every layout table; the question is a real `<h2>`; each answer is `<strong><a href="…?v=N">N</a></strong>`.
- No images.

## Tokens

```css
:root {
  /* palette: Glacier (glacier), mode light */
  --background: #f2f6f8;      /* page ground */
  --surface: #ffffff;         /* email card */
  --text: #1a2430;            /* greeting, question, scale line, sign-off */
  --muted: #4a5a68;           /* preview line, small print */
  --accent: #3a8aa8;          /* answer links */
  --button-text: #141210;     /* text on a filled accent button */
  --line: #c8d4dc;            /* dividers, if added */

  /* roles: each a fill with its own text and button colours */
  --band: #4a5a68;   --band-text: #fffdf8;   --band-button: #fffdf8;   --band-button-text: #4a5a68;
  --pop: #3b9376;    --pop-text: #141210;    --pop-button: #141210;    --pop-button-text: #3b9376;
  --soft: #d8e7ed;   --soft-text: #1a2430;   --soft-button: #3a8aa8;   --soft-button-text: #141210;
  --deep: #1a2430;   --deep-text: #f2f6f8;   --deep-button: #3a8aa8;   --deep-button-text: #141210;
  --brand: #3a8aa8;  --brand-text: #141210;  --brand-button: #141210;  --brand-button-text: #3a8aa8;
  --hi: #2f7088;     /* darker accent for small text */

  /* type: email-safe stacks */
  --font: Tahoma, Geneva, Verdana, sans-serif;
  --heading-font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;

  /* layout */
  --width: 600px;  --radius: 14px;
  --gutter: 32px;  --section-pad: 12px;  --cell-pad: 8px;  --top-spacer: 8px;
  --answer-gap: 24px;      /* 3 no-break spaces + 1 space at 19px Tahoma bold */
  --answer-pitch: 36px;
}
```

Write each value inline in the HTML as a literal; clients do not read custom properties.

## Typography

| Role | Family | Size / line | Weight | Tracking | Case |
|---|---|---|---:|---:|---|
| Heading level 1 | system stack | 30px / 38px | 700 | 0 | sentence |
| Heading level 2 (the question) | system stack | 23px / 30px | 700 | 0 | sentence, ends with "?" |
| Heading level 3 (extra section) | system stack | 18px / 25px | 700 | 0 | sentence |
| Text md (greeting, context, extra section, help line, sign-off) | Tahoma stack | 16px / 26px | 400 | 0 | sentence |
| Text lg (the score row) | Tahoma stack | 19px / 29px | 700 (strong) | 0 | digits |
| Text sm (scale line) | Tahoma stack | 14px / 22px | 400 | 0 | sentence |
| Eyebrow | Tahoma stack | 12px / 18px | 700 | 0.14em | UPPERCASE |

Stacks: body `Tahoma, Geneva, Verdana, sans-serif`; heading `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif` (San Francisco on Apple, Segoe UI on Windows, Roboto on Android). Tahoma digits are wide and even, so the row reads as a scale. MJML adds a Google Fonts link for Roboto when a stack names it unless told not to; the demo has none, and no font is needed from the web: pass `fonts: {}` to `mjml2html` to drop it.

## Motion

None. `motion: none`.

## States

- **Answer links:** bold, underlined, `#3a8aa8`, at rest. The underline is the affordance; keep it.
- **Link hover:** not reliable in email. Gmail, Outlook and most mobile clients have no hover at all (touch) or strip the rule; never put a hover fill on the numbers as the only cue they are links.
- **Visited:** do not style `:visited`; the reader may click again to change the answer and the endpoint should take the newer value.
- **Focus-visible (web view only):** keep the browser outline on each `<a>`; Tab moves through the eleven numbers in order 0 to 10.
- **Dark mode:** this is a light palette. Apple Mail leaves it as written unless `color-scheme` is declared; the Gmail app on iOS and Outlook.com invert it, turning the card near `#1a2430` and the text light. The answer links stay legible at 4.0:1 on `#1a2430`, above the 3:1 needed for 19px bold. For clients that read `prefers-color-scheme`, swap to the deep role and lift the links to the soft fill colour `#d8e7ed` (12.4:1).
- **After answering (landing page, not the email):** "Thanks, you chose 8." with a way to change it and the optional comment box the help line promises.

## Accessibility

- `<html lang="en">`; the email sits in a `role="article"` wrapper with `aria-roledescription="email"`.
- `role="presentation"` on every layout table.
- Real text, not images: the question and every number are live text; the survey works with images off and in plain-text view.
- The scale is explained in words directly under the row ("0 = not at all likely, 10 = extremely likely"), so a screen-reader user hearing "link, 0" through "link, 10" knows which end is which. Do not rely on colour gradients across the numbers to carry that meaning.
- Each answer is its own link with a target big enough to hit: 19px bold digits, 12 × 23px boxes on a 36px pitch with 24px of space between them. That meets WCAG 2.2 target size (minimum) through the spacing rule: a 24px circle on each target touches no other. For a larger target, see Implementation notes.
- Contrast (WCAG 2): body `#1a2430` on `#ffffff` 15.7:1; answer links `#3a8aa8` on `#ffffff` 3.9:1, which passes because 19px bold is large text (3:1); use `--hi` `#2f7088` (5.5:1) if the links drop below 18.66px bold; muted `#4a5a68` on `#f2f6f8` 6.5:1.
- Any image slot added later (a logo) needs `alt` with the organisation's name; decorative marks get `alt=""`.
- The merge tag has a fallback (`{{first_name | there}}`), in the greeting and in the subject.

## Responsive rules

- **≥ 600px:** 600px card, 14px radius, centred; the full row 0 to 10 fits on one line (about 384px wide inside a 536px measure).
- **480 to 599px:** card fluid to the viewport, 32px side padding stays; the row still fits on one line down to about 450px of viewport.
- **< 480px:** columns stack to 100%; this layout is one column. The row wraps between numbers, never inside "10": at 375 wide it breaks after "7". The question wraps to three lines. Keep the scale line directly under the row.
- Clients without media queries get the 600px table.

## Acceptance checklist

**Always**
- [ ] 600px MJML table email, `role="presentation"` on every layout table.
- [ ] Order: greeting, context, question as `<h2>`, score row, scale in words, any extra `<h3>` section, help line, sign-off.
- [ ] Every answer is its own link with its value in the URL; no button, no "take the survey" step.
- [ ] Answers are 19/29 bold and underlined, separated by 3 no-break spaces plus 1 space (about 24px).
- [ ] The scale is explained in words under the row.
- [ ] Every colour inline as a hex; font stacks only.
- [ ] No images required.
- [ ] No footer in the document; the platform adds unsubscribe and address.
- [ ] Below 480px the row wraps only between numbers.
- [ ] Body text at least 4.5:1, answer links at least 3:1 at 19px bold.

**This demo**
- [ ] Sender "Ruth at Northfold <hello@northfold.example>"; subject "One question about Northfold, {{first_name | there}}"; preview "Tap a number. That is the whole survey, and it shapes what we fix in 2027."
- [ ] Two context paragraphs: the mobile app in April, Saturday branch hours, faster card replacements; asked "once a year, in December".
- [ ] Question "How likely are you to recommend Northfold to a friend?" with answers 0 to 10.
- [ ] Scale line "0 = not at all likely, 10 = extremely likely. One click records your answer."; palette `glacier`.
- [ ] "What happens with your answer" section (member board, January, Saturday hours), the help line about the optional comment box, and the sign-off "Thank you, / Ruth Abara / Head of member services, Northfold".

## Implementation notes

**Get it from the library.** On the Design Lounge MCP server, `get_email` with `id: "feedback-nps-scale"` returns the editable blocks document (schema `blocks-v2`) and the MJML. `palette` recolours it with any other palette id, `brand` lays the sender's accent, fonts and radius over it, and `credit: false` drops the "Designed using Design Lounge" line. For a different question, call `compose_email` with `layout: "survey"`, a `palette`, and a `copy` object: `body` (array), `question`, `answers` (array of labels, so a 1 to 5 scale or "Yes / Not yet" both work), `scale`, `signoff` (lines split with `\n`), and optionally `extra` (an array of `[heading, paragraph]`) and `help`.

**The score row as one text block.** The blocks document writes the row as bold markdown links joined by no-break spaces; the renderer turns each into `<strong><a>`:

```json
{ "type": "text", "size": "lg", "align": "left",
  "text": "**[0](https://example.com/answer?v=0)**    **[1](https://example.com/answer?v=1)**    … **[10](https://example.com/answer?v=10)**" }
```

Put the recipient id in each URL through your platform's merge tag (`?v=7&u={{contact.id}}`) so one click is enough, and make the endpoint idempotent: link scanners in corporate mail open every URL, so record a vote only on a real `GET` from a browser, or confirm with one click on the landing page.

**A bigger target, if your audience is mostly on phones.** Swap the text row for a one-row table of 11 cells, each a padded link 45px tall and at least 20px wide with 4px between (264px in all, so it fits a 296px phone measure on one row). It stays email-safe and never wraps:

```html
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
  <td style="padding:0 4px 0 0">
    <a href="https://example.com/answer?v=0"
       style="display:block;min-width:20px;padding:8px 0;text-align:center;
              font:700 19px/29px Tahoma,Geneva,Verdana,sans-serif;color:#3a8aa8;text-decoration:underline">0</a>
  </td>
  <!-- 1 … 10 the same -->
</tr></table>
```

**Email-safe rules this piece keeps.** 600px table layout from MJML; single column below 480px; font stacks, not web fonts; every colour inline; buttons, when a layout has them, as padded table cells at least 44px tall; no images required; the sending platform adds the unsubscribe link and postal address.

Common mistakes: an image of a 0 to 10 scale with an image map (gone with images off, unreadable to screen readers); colouring 0 to 6 red and 9 to 10 green, which leads the answer; a "Start survey" button that adds a page before the question; forgetting the words under the row, so "0" could mean best.
