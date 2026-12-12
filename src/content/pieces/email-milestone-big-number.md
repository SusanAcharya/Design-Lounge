---
title: "Milestone email with a big number"
summary: "A ten-year anniversary letter for an invented tailor: an oxblood band with the number, three paragraphs of thanks and an evening invitation, one gold button, a reply line and a signed name, on black."
platform: web
type: screen
category: newsletter
tags: [email, milestone, anniversary, html-email, mjml]
styles: [luxe, dark, minimal]
motion: none
difficulty: 1
featured: false
published: 2026-12-12
palette: ["#0c0b0a", "#161412", "#8a3a3a", "#c9a54a", "#efe6d6"]
fonts: ["Palatino Linotype"]
related: [email-changelog-release-notes, email-survey-score-row, email-launch-colour-band, email-promo-code-coupon, email-webinar-ticket-stub, email-product-launch, email-newsletter-editorial, email-receipt-transactional]
---

# Milestone email with a big number

> **Build brief for a coding agent.** Rebuild this piece in the reader's stack. If they haven't said which stack, ask once, then default to semantic HTML + CSS + a little vanilla JS. Match the numbers below; don't "improve" them.

## What it is

The "ten years" email from an invented tailor, Marlowe & Finch: a centred oxblood band holds a small uppercase line ("Marlowe & Finch, since 2016"), the number "10" as the headline and one sentence under it; below the band, on near-black, three paragraphs written as a letter (one hard fact, 3,140 garments each fitted at least twice; the drawer of customers' patterns; an evening at the atelier on Saturday 16 January, 6pm to 9pm), a gold "Reserve a place" button, a help line that caps the evening at forty places and offers a reply instead, and the founder's name. It is one template from the Design Lounge email library: the **milestone** layout filled with the **Atelier Noir** palette (`atelier-noir`), whose colours are roles (band, pop, soft, deep, brand, each with its own text and button colours). Any template works in any palette, so the same email can be rebuilt in a light palette by swapping the theme id. The detail worth copying is how much it holds back: a full letter of copy, yet one number, one invitation, one button, one name, and no images at all.

## Reference behaviour

1. A viewer strip above the email (not part of the email): sender "Eliot at Marlowe & Finch <hello@marlowefinch.example>" in 13px bold `#efe6d6`, subject "Ten years at Marlowe & Finch" in 15px `#efe6d6`, preview text "A quiet thank you, and an invitation to the atelier on 16 January." in 13px `#b3a894`. Max 600px wide, padding 22px 12px 6px.
2. The page ground is `#0c0b0a`. 36px below the strip (a 12px spacer inside a section with 12px top and bottom padding), the 600px email card starts on `#161412` with square corners (radius 0).
3. The band fills the card width in `#8a3a3a` with 56px padding top and bottom, 263px tall. Centred inside it, in `#fffdf8`: the eyebrow "Marlowe & Finch, since 2016" (12/18 bold caps), the number "10" as the `<h1>` at display size, 48/52 bold, and the line "Years of cutting cloth on Wren Lane." at 19/29.
4. Under the band, three left-aligned paragraphs at 16/26 in `#efe6d6`, 32px side padding, in this order:
   - "In a decade we have made 3,140 garments by hand, each one fitted at least twice. Many of you have been with us since the first jacket, cut on a borrowed table in a room with one window."
   - "Your own patterns are still in the drawer, {{first_name | friend}}, marked in pencil and adjusted at every fitting. That drawer is the thing we are proudest of." The demo fills the merge tag with "Asha".
   - "Thank you. On Saturday 16 January, from 6pm to 9pm, the atelier is open for an evening of wine and cloth: the new spring bolts from Biella, and a first look at the archive of ten years of linings."
5. A filled button, "Reserve a place", left-aligned: gold `#c9a54a` cell, `#141210` text, 16px bold, padding 14px 28px, square corners, 168 × 47px, linking to `https://example.com/evening`.
6. The help line under the button, same 16/26 body text: "Places are limited to forty. Please reserve by 9 January, or simply reply to this letter."
7. The sign-off "Eliot Marlowe" at 16/26 under the help line. There is no fine print and no footer in the document: the sending platform adds the unsubscribe link and postal address.
8. Nothing moves, nothing hovers, nothing loads. At 1280 wide the card is 724px tall: 263px of band plus 461px of body, so the page scrolls to 850px.

## Structure

```
1280 × 800, page ground #0c0b0a
              ┌ viewer strip: sender / subject / preview (not the email) ┐
              ↓ 36px
              ┌────────────────────────── 600 ──────────────────────────┐
              │█████████████████ band #8A3A3A, pad 56/0 ████████████████│
              │█        MARLOWE & FINCH, SINCE 2016  (12/18 caps)       █│
              │█                       10       (h1, display 48/52 bold)█│
              │█        Years of cutting cloth on Wren Lane. (19/29)    █│
              │██████████████████████████████████████████████████████████│
              │ card #161412, section pad 12/0, cells pad 8/32, 461 tall│
              │ In a decade we have made 3,140 garments ... (16/26)     │
              │ Your own patterns are still in the drawer, Asha, ...    │
              │ Thank you. On Saturday 16 January, from 6pm to 9pm ...  │
              │ [ Reserve a place ]  gold, 14/28 pad, 168 × 47          │
              │ Places are limited to forty. Please reserve by ...      │
              │ Eliot Marlowe                                           │
              └─────────────────────────────────────────────────────────┘
              (platform footer: unsubscribe + address, added at send)
```

- Blocks document (top level): `section` (band) containing `text` eyebrow, `heading` level 1 with `size: "display"`, `text` size lg; then three `text` paragraphs, `button` (style fill), `text` (help line), `text` (sign-off), all size md. The document `footer` is an empty string.
- MJML: `mj-wrapper` for the card (`background-color` surface), `mj-section` for the band with `background-color` band and `padding="56px 0"`, `mj-column` with `mj-text` rows, a second `mj-section` for the body, `mj-button` for the button.
- HTML output: every layout table carries `role="presentation"`; the number is a real `<h1>` inside an `mj-text` div with `margin:0;font:inherit;color:inherit`.
- No `<img>` anywhere. If a brand adds a logo or portrait, it goes in an `mj-image` above the band with written `alt` text.

## Tokens

```css
:root {
  /* palette: Atelier Noir (atelier-noir), mode dark */
  --background: #0c0b0a;      /* page ground */
  --surface: #161412;         /* email card */
  --text: #efe6d6;            /* body copy, sign-off */
  --muted: #b3a894;           /* preview line, small print */
  --accent: #c9a54a;          /* links, default button */
  --button-text: #141210;
  --line: #2a2622;            /* dividers, if added */

  /* roles: each a fill with its own text and button colours */
  --band: #8a3a3a;   --band-text: #fffdf8;   --band-button: #c9a54a;   --band-button-text: #141210;
  --pop: #62707f;    --pop-text: #fffdf8;    --pop-button: #fffdf8;    --pop-button-text: #62707f;
  --soft: #211e1b;   --soft-text: #efe6d6;   --soft-button: #c9a54a;   --soft-button-text: #141210;
  --deep: #efe6d6;   --deep-text: #0c0b0a;   --deep-button: #0c0b0a;   --deep-button-text: #efe6d6;
  --brand: #c9a54a;  --brand-text: #141210;  --brand-button: #141210;  --brand-button-text: #c9a54a;
  --hi: #c9a54a;     /* highlight for numbers and marks */

  /* type: email-safe stacks, no web fonts */
  --font: "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif;
  --heading-font: var(--font);

  /* layout */
  --width: 600px;  --radius: 0px;
  --gutter: 32px;  --band-pad: 56px;  --section-pad: 12px;
  --cell-pad: 8px; --heading-pad-top: 12px;
  --btn-pad: 14px 28px;  --btn-min-h: 44px;
}
```

The email itself cannot read custom properties: resolve every token to a literal hex or stack and write it inline on the element. The block uses `$band` and `$bandText`; the renderer swaps those for the palette's values.

## Typography

| Role | Family | Size / line | Weight | Tracking | Case |
|---|---|---|---:|---:|---|
| Heading display (the number, still an `<h1>`) | Palatino stack | 48px / 52px | 700 | 0 | as written |
| Heading level 1 (lines over 8 characters) | Palatino stack | 30px / 38px | 700 | 0 | sentence |
| Heading level 2 | Palatino stack | 23px / 30px | 700 | 0 | sentence |
| Heading level 3 | Palatino stack | 18px / 25px | 700 | 0 | sentence |
| Text md (body, sign-off) | Palatino stack | 16px / 26px | 400 | 0 | sentence |
| Text lg (band line) | Palatino stack | 19px / 29px | 400 | 0 | sentence |
| Text sm | Palatino stack | 14px / 22px | 400 | 0 | sentence |
| Eyebrow | Palatino stack | 12px / 18px | 700 | 0.14em | UPPERCASE |
| Button | Palatino stack | 16px / 120% | 700 | 0 | sentence |

Display size is for short lines only: the number, or any heading of 8 characters or fewer. A longer line at 48px can overflow a 360px phone, so it falls back to the level 1 size, 30/38. Display changes the size, not the level: screen readers still hear a heading level 1.

Stack: `'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif`. Windows has Palatino Linotype, macOS and iOS have Palatino, Android falls to Georgia or the default serif. Do not link a web font; most clients ignore it and Outlook falls to Times New Roman.

## Motion

None. `motion: none`. No GIF, no CSS animation, no hover transitions.

## States

- **Button:** gold fill `#c9a54a`, text `#141210`, 0 radius. The fill sits on the table cell (`bgcolor`) and on the `<a>`, so Outlook for Windows paints it.
- **Link hover:** not reliable in email. Many clients strip `:hover` or the `<style>` block; never put meaning in a hover state. The button and any links look the same before and after the pointer arrives.
- **Focus-visible (web view only):** browsers draw their own outline on the `<a>`; do not remove it with `outline:none`.
- **Dark mode:** the palette is already dark, so Apple Mail and the Gmail app leave it close to as written. Gmail on iOS may lift `#0c0b0a` and `#161412` slightly and can dim the gold; the band text stays above 7:1 either way. Add `<meta name="color-scheme" content="light dark">` and `<meta name="supported-color-schemes" content="light dark">` so clients know the dark design is intended.
- **Light palette swap:** if the same template is rendered in a light palette, dark-mode clients may invert it. Keep every text colour paired with its own fill (role text on role fill), so an inversion flips both together.
- **Images off:** nothing changes; there are no images.

## Accessibility

- `<html lang="en">` and a `role="article"` wrapper with `aria-roledescription="email"` and `lang="en"`.
- `role="presentation"` on every layout table so screen readers do not announce rows and cells.
- Real text, not pictures of text: the number "10" is a live `<h1>`, so it is read, searchable and survives images being blocked.
- One heading level 1; the band line and the body are paragraphs.
- Contrast (WCAG 2): band text `#fffdf8` on `#8a3a3a` 7.5:1; body `#efe6d6` on `#161412` 14.8:1; button text `#141210` on `#c9a54a` 8.0:1; gold `#c9a54a` on `#161412` 7.8:1; muted `#b3a894` on `#0c0b0a` 8.4:1.
- Button is 47px tall and 168px wide, above the 44px minimum.
- Any image slot a brand adds (logo, portrait, atelier photo) needs `alt` that says what it shows ("Eliot Marlowe at the cutting table"); a decorative rule gets `alt=""`.
- The merge tag has a fallback (`{{first_name | friend}}`) so nobody reads "still in the drawer, , marked in pencil"

## Responsive rules

- **≥ 600px:** 600px card centred on the ground; 32px side padding inside; band 56px top and bottom.
- **480 to 599px:** the card is fluid at 100% of the viewport (MJML `max-width:600px`), side padding stays 32px, text rewraps; the button keeps its natural width.
- **< 480px:** columns stack to 100% width. This layout is a single column already, so nothing moves; the number stays at 48/52 because two characters fit a 360px phone easily; the band line may wrap to two centred lines and the body paragraphs grow taller.
- Clients without media-query support get the 600px table, which still reads on a phone.

## Acceptance checklist

**Always**
- [ ] Built as a 600px MJML table email; every layout table has `role="presentation"`.
- [ ] One full-width band with the eyebrow, the number as an `<h1>` and one line under it, all centred, 56px vertical padding.
- [ ] The number is display size, 48/52 bold, only when it is 8 characters or fewer; a longer line falls back to h1 30/38.
- [ ] Body copy is left-aligned at 16/26 with 32px side padding.
- [ ] Exactly one button, built as a padded table cell, at least 44px tall.
- [ ] Every colour is written inline as a hex; no CSS variables, no external stylesheet.
- [ ] Fonts are a system stack; no web font link.
- [ ] No images required; the email reads in full with images blocked.
- [ ] No footer in the document; the platform adds unsubscribe and address.
- [ ] Text contrast at least 4.5:1 everywhere, measured from the hexes.
- [ ] Below 480px the single column fills the width and nothing overflows.

**This demo**
- [ ] Eyebrow "Marlowe & Finch, since 2016", number "10" at 48/52, line "Years of cutting cloth on Wren Lane."
- [ ] Three body paragraphs in order: "3,140 garments by hand", the pattern drawer with "{{first_name | friend}}" (demo "Asha"), and "Saturday 16 January, from 6pm to 9pm".
- [ ] Button "Reserve a place", then the help line "Places are limited to forty. Please reserve by 9 January, or simply reply to this letter.", then sign-off "Eliot Marlowe".
- [ ] Palette `atelier-noir`: band `#8a3a3a`, card `#161412`, ground `#0c0b0a`, gold button `#c9a54a`.
- [ ] Sender "Eliot at Marlowe & Finch <hello@marlowefinch.example>", subject "Ten years at Marlowe & Finch", preview "A quiet thank you, and an invitation to the atelier on 16 January."

## Implementation notes

**Get it from the library rather than rebuilding by hand.** The Design Lounge MCP server has the template. `get_email` with `id: "milestone-luxury-decade"` returns the editable blocks document (schema `blocks-v2`) and the MJML. Pass `palette` with any other palette id to recolour it, `brand` to lay the sender's accent, fonts and radius over it, and `credit: false` to drop the "Designed using Design Lounge" line. To write new copy into the same structure, call `compose_email` with `layout: "milestone"`, a `palette`, and a `copy` object with the fields `eyebrow`, `number`, `lede`, `body` (array of three paragraphs), `cta`, `url`, `help`, `signoff`. Edit the blocks, then render MJML to HTML.

**The band as a section with role colours.** In the blocks document the band refers to roles, not hexes, which is what lets any palette fill it:

```json
{ "type": "section", "background": "$band", "textColor": "$bandText", "padding": 56,
  "blocks": [
    { "type": "text", "text": "Marlowe & Finch, since 2016", "align": "center", "size": "sm", "style": "eyebrow", "color": "$bandText" },
    { "type": "heading", "text": "10", "level": 1, "align": "center", "size": "display" },
    { "type": "text", "text": "Years of cutting cloth on Wren Lane.", "align": "center", "size": "lg" } ] }
```

**A button Outlook will paint.** Padding on an `<a>` is ignored by Outlook for Windows; MJML puts the fill on the cell and uses `mso-padding-alt`:

```html
<td align="center" bgcolor="#c9a54a" role="presentation"
    style="border-radius:0;mso-padding-alt:14px 28px;background:#c9a54a" valign="middle">
  <a href="https://example.com/evening" target="_blank"
     style="display:inline-block;padding:14px 28px;background:#c9a54a;color:#141210;
            font:700 16px/120% 'Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif;
            text-decoration:none">Reserve a place</a>
</td>
```

**Email-safe rules this piece keeps.** 600px table layout from MJML; single column below 480px; font stacks, not web fonts; every colour inline on the element that shows it; buttons as padded table cells at least 44px tall; no images needed; the sending platform appends the unsubscribe link and postal address, so do not hard-code them.

Common mistakes: making the number huge with a 120px web font that falls back to Times New Roman; putting the number in an image so it vanishes with images off; adding a second button ("Shop the anniversary edit") that splits the one invitation; writing the band colour only in a `<style>` block that Gmail strips.
