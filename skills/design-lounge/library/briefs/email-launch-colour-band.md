<!-- Design Lounge Nº 678 · "Launch email with a colour band" · www.designlounge.live -->

# Launch email with a colour band

> **Build brief for a coding agent.** Rebuild this piece in the reader's stack. Use the stack already chosen for this build (When to ask in SKILL.md). Match the numbers below; don't "improve" them.

> Read down to "Optional below this line". Your locked theme, pairing, and family replace this demo's colours, fonts, and corner radius. The Look fails in practice.md and the label limit beat this brief: drop any scroll cue, numbered eyebrow, or extra label it draws. A Show mode centrepiece keeps its live readouts. The demo's names, prices, and sentences belong to the demo. Write this product's facts in short sentences.

## What it is

The "it's out" email for the Ridgeback 2, a new frame from an invented bike shop called Spoke and Anvil. A full-width sage band (`#8fbf7a`) opens the card with the eyebrow "NEW FRAME", a Georgia headline "Ridgeback 2. Built to climb." and a one-line spec and price; under it, on soot brown, a greeting, two paragraphs, one copper button "Book a test ride", four short sections under small Georgia headings (what you get, test rides, trade-in, delivery) and a signed name. It is one template from the Design Lounge email library: the **band-hero** layout filled with the **Copper Works** palette (`copper-works`). Palette colours are roles, not fixed hexes (`band`, `pop`, `soft`, `deep`, `brand`, each with its own text and button colours), so the same layout works in any palette and this palette fits any template. The detail worth copying is that the band does the work of a hero image: one flat colour block, real text, no image to load or block.

## Structure

```
1280 x 800 frame, page #1a1410, scrolls (card about 1,060 tall)
          ┌ viewer strip (demo only): sender / subject / preview ┐
                              36px
          ┌──────────── card 600, #241c16, r4, clip ────────────┐
          │████████ band #8fbf7a, padding 44 top + bottom ██████│
          │█ NEW FRAME                  eyebrow, row 8/32      █│
          │█ Ridgeback 2. Built to climb.  h1, row 12/32/8     █│
          │█ 1.2 kg lighter. 45 mm tyres. Still $1,450.  lg    █│
          │█████████████████████████████████████████████████████│
          │  12 + 8 spacer                                      │
          │  Hi Asha,                         16/26 #f0e6d6     │
          │  The Ridgeback 2 is in the shop from today. ...     │
          │  It weighs 9.8 kg in a size medium ...              │
          │  [ Book a test ride ]   #c46a32, pad 14/28, row 12  │
          │  What you get                     h3 Georgia 18/25  │
          │  A 1x11 gravel drivetrain ...                       │
          │  Test rides                       h3                │
          │  Every Saturday in December and January ...         │
          │  Riding a Ridgeback 1?            h3                │
          │  Trade it in before 31 January 2027 ...             │
          │  Delivery                         h3                │
          │  Bikes in stock ship within 5 days. ...             │
          │  Dana at Spoke and Anvil                            │
          │  12                                                 │
          └─────────────────────────────────────────────────────┘
            (platform footer: why you get this, unsubscribe, address)
```

- `<html lang="en">`, `<body>` with `background-color:#1a1410`, then `<div role="article" aria-roledescription="email" lang="en">`.
- Top spacer section, then the card: an MJML `mj-wrapper` (background `#241c16`, `border-radius:4px`) holding two `mj-section`s.
- Band section: one 100% column with three `mj-text` rows: eyebrow `<div>`, `<h1>` inside a `<div>`, lede `<div>`.
- Body section: spacer, three text rows, one `mj-button` (a one-cell `role="presentation"` table with `bgcolor`, the `<a>` inside), then four pairs of `mj-text` rows (an `<h3>` inside a styled `<div>`, then a paragraph `<div>`), then the sign-off row.
- Every table carries `role="presentation"`; every text cell has its colour, font stack, size and line height inline.

## Motion

None. `motion: none`. No GIFs, no CSS transitions. The demo's only motion rule is a `prefers-reduced-motion` guard that has nothing to act on.

## States

- **Button:** one state. `#c46a32` cell, `#141210` label, 4px radius. Link hover is not reliable in email (Gmail strips many `:hover` rules, Outlook for Windows ignores them), so do not design a hover state that carries meaning; the demo has none.
- **Focus-visible:** only exists when the email is opened in a browser view; leave the browser default outline.
- **Dark-mode clients:** Copper Works is already a dark palette, so Apple Mail and the Gmail app leave it mostly as it is. A client that inverts colours tends to darken light fills: if the sage band is darkened, its `#141210` text can be flipped to light, which still reads. Do not add a `prefers-color-scheme` block; there is nothing light to swap.
- **Light-mode clients:** nothing changes; the email always shows dark.
- **Images off:** nothing to lose; the piece uses no images.

## Accessibility

- `lang="en"` on `<html>` and on the article wrapper; `dir="auto"`.
- Every layout table has `role="presentation"` so screen readers do not announce rows and cells.
- All text is real text: the headline, price and button label survive image blocking and can be read aloud, searched and translated.
- One `<h1>` (the headline) and four `<h3>` section heads, so a screen reader can jump between "What you get", "Test rides", "Riding a Ridgeback 1?" and "Delivery"; the eyebrow is a `<div>`, not a heading.
- The button label names the action ("Book a test ride") and the tap target is about 47 x 177px, above the 44px minimum.
- Contrast, computed from the hexes: band text `#141210` on `#8fbf7a` 8.8:1; body `#f0e6d6` on `#241c16` 13.6:1; button label `#141210` on `#c46a32` 4.9:1; muted `#b4a08a` on `#1a1410` 7.2:1 and on `#241c16` 6.6:1; soft role `#f0e6d6` on `#30261e` 12.0:1.
- If an image block is added to this layout later, give it `alt` text that says what it shows ("Ridgeback 2 frame in olive, side view"), not "image".

## Responsive rules

- ≥ 600px viewport (including 1280, 1024, 768 desktop panes): the card is 600px wide, centred, with the page colour on both sides.
- 480 to 599px: the card is fluid (`max-width:600px; width:100%`), 32px gutters stay, text rewraps; the button keeps its intrinsic width.
- < 480px: MJML's `min-width:480px` column rule stops applying and columns stack to 100%. This layout has one column, so the effect is the same as above; layouts with two columns stack here.
- Clients that ignore `<style>` (some Gmail views) still get the stacked single column, because the inline widths are 100%.

## Acceptance checklist

**Always**
- [ ] The email is a 600px MJML table layout with `role="presentation"` on every table.
- [ ] A full-width colour band from the palette's `band` role opens the card, with eyebrow, heading and lede in `band-text`.
- [ ] Body sits on `surface`, body text in `text`, 32px side gutters, 8px row padding.
- [ ] Exactly one button, built as a padded table cell, at least 44px tall, placed after the opening paragraphs and before the extra sections.
- [ ] Extra sections are an `<h3>` (Georgia 18/25 bold) over one 16/26 paragraph each.
- [ ] Every colour, font stack and size is inline; no web fonts load (strip MJML's auto Roboto link).
- [ ] Type matches the scale: h1 30/38 bold, text 16/26, lg 19/29, eyebrow 12/18 bold uppercase 0.14em.
- [ ] No images are required to read the email.
- [ ] Below 480px the layout is a single column.
- [ ] No footer in the template; the sending platform adds unsubscribe and address.
- [ ] Every text pair is at least 4.5:1.

**This demo**
- [ ] Eyebrow "New frame", headline "Ridgeback 2. Built to climb.", lede "1.2 kg lighter. 45 mm tyres. Still $1,450."
- [ ] Subject "{{first_name | Rider}}, the Ridgeback 2 is out"; preview "Lighter frame, wider tyres, same price. Test rides start Saturday 19 December."; sender "Dana at Spoke and Anvil <hello@spokeandanvil.example>".
- [ ] Body paragraphs open "The Ridgeback 2 is in the shop from today." and "It weighs 9.8 kg in a size medium with pedals".
- [ ] Button "Book a test ride" in `#c46a32` with a `#141210` label; sign-off "Dana at Spoke and Anvil".
- [ ] Extra sections in order: "What you get", "Test rides", "Riding a Ridgeback 1?", "Delivery"; trade-in $400 off before 31 January 2027; test rides from 19 December.
- [ ] Palette Copper Works: band `#8fbf7a` on a `#241c16` card on `#1a1410`.

---

**Optional below this line.** Open it when you build the motion, get stuck, or want the demo's exact paint.

## Reference behaviour

1. Viewer strip (demo only, not part of the email): "Dana at Spoke and Anvil <hello@spokeandanvil.example>", subject "Asha, the Ridgeback 2 is out", preview "Lighter frame, wider tyres, same price. Test rides start Saturday 19 December." Set in 13px/1.45 Helvetica, sender and subject in `#f0e6d6` (subject 15px), preview in `#b4a08a`, on the page colour `#1a1410`.
2. 36px of page colour (a 12px-padded section holding a 12px spacer), then the 600px card: `#241c16`, 4px radius, `overflow:hidden` so the band's top corners are clipped to the card.
3. The band: `#8fbf7a`, full card width, 44px padding top and bottom. Inside, at 32px side gutters: eyebrow "NEW FRAME" (12/18, 700, uppercase, +0.14em), headline "Ridgeback 2. Built to climb." (Georgia 30/38, 700), lede "1.2 kg lighter. 45 mm tyres. Still $1,450." (19/29). All three in `#141210`.
4. Body section (12px padding top and bottom, then an 8px spacer), in this order:
   - "Hi Asha,"
   - "The Ridgeback 2 is in the shop from today. We rebuilt the frame around the hills you told us about: a steeper 69.5 degree head angle, a bottom bracket 8 mm lower, and room for 45 mm tyres with mudguards fitted."
   - "It weighs 9.8 kg in a size medium with pedals, 1.2 kg less than the first Ridgeback. The price stays at $1,450 for the complete bike."

   Each paragraph 16/26 in `#f0e6d6`, 16px apart (8px row padding above and below).
5. One button, left-aligned, straight after the second paragraph: "Book a test ride", `#c46a32` fill, `#141210` 16px/700 label, 14px 28px padding, 4px radius, about 47px tall, in a 12px 32px row.
6. Four extra sections follow the button, each a Georgia 18/25 bold heading (`<h3>`, `#f0e6d6`, 8px row padding) over one 16/26 paragraph:
   - "What you get": "A 1x11 gravel drivetrain, hydraulic disc brakes, hand-built wheels on 28-hole rims and our own steel fork with rack mounts. Five sizes from 49 to 61 cm, in oxide red or slate."
   - "Test rides": "Every Saturday in December and January at the Mill Street shop, 9am to 1pm, starting 19 December. Book a 30 minute slot and your size will be set up, saddle height and all. Bring your own pedals if you ride clipped in."
   - "Riding a Ridgeback 1?": "Trade it in before 31 January 2027 and we take $400 off the new bike. Bring it to a test ride and we will look it over."
   - "Delivery": "Bikes in stock ship within 5 days. Oxide red in 58 and 61 cm is back from 18 January."
7. Sign-off "Dana at Spoke and Anvil" in body text, no signature block, no social icons. There is no separate help line and no fine print: the trade-in date and delivery notes live in the extra sections.
8. The template has no footer: the sending platform appends the unsubscribe link and postal address.
9. Personalisation: the subject reads `{{first_name | Rider}}` and the greeting `{{first_name | there}}`; the demo fills both with "Asha".
10. The card is taller than the 800px frame (about 1,060px); the page scrolls. Nothing animates and nothing changes on hover.

## Tokens

```css
:root {
  /* Copper Works theme (mode: dark) */
  --background: #1a1410;   /* page behind the card */
  --surface: #241c16;      /* card */
  --text: #f0e6d6;         /* body copy */
  --muted: #b4a08a;        /* viewer strip, small print */
  --accent: #c46a32;       /* default button fill */
  --button-text: #141210;  /* label on accent */
  --line: #3a3026;         /* rules, if a layout adds one */

  /* roles: fill, text on it, button on it, button label */
  --band: #8fbf7a;  --band-text: #141210;  --band-button: #141210;  --band-button-text: #8fbf7a;
  --pop: #c4a86a;   --pop-text: #141210;   --pop-button: #141210;   --pop-button-text: #c4a86a;
  --soft: #30261e;  --soft-text: #f0e6d6;  --soft-button: #c46a32;  --soft-button-text: #141210;
  --deep: #f0e6d6;  --deep-text: #1a1410;  --deep-button: #c46a32;  --deep-button-text: #141210;
  --brand: #c46a32; --brand-text: #141210; --brand-button: #141210; --brand-button-text: #c46a32;
  --hi: #8fbf7a;    /* highlight for eyebrows and small marks */

  /* type: stacks only, no web fonts */
  --font-heading: Georgia, "Times New Roman", Times, serif;
  --font-body: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;

  /* layout */
  --width: 600px;  --gutter: 32px;  --radius: 4px;
  --band-pad: 44px;  --section-pad: 12px;  --row-pad: 8px;
  --button-pad: 14px 28px;  --button-min-height: 44px;
}
```

In the email itself these never appear as variables: email clients drop or ignore custom properties, so every value is written inline. The block above is the source the generator reads from.

## Typography

| Role | Family | Size / line | Weight | Tracking | Case |
|---|---|---|---:|---:|---|
| Heading 1 | Georgia stack | 30px / 38px | 700 | 0 | sentence |
| Heading 2 (unused here) | Georgia stack | 23px / 30px | 700 | 0 | sentence |
| Heading 3 (section heads) | Georgia stack | 18px / 25px | 700 | 0 | sentence |
| Text | system stack | 16px / 26px | 400 | 0 | sentence |
| Text lg (lede) | system stack | 19px / 29px | 400 | 0 | sentence |
| Text sm | system stack | 14px / 22px | 400 | 0 | sentence |
| Eyebrow | system stack | 12px / 18px | 700 | 0.14em | UPPERCASE |
| Button | system stack | 16px / 120% | 700 | 0 | sentence |

Headings are wrapped as `<h1 style="margin:0;font:inherit;color:inherit">` inside the styled `<div>`, so the client's default heading margins and sizes never apply.

## Implementation notes

**Getting it.** Through the Design Lounge MCP: `get_email` with id `launch-band-bold-bike` returns this email (blocks schema `blocks-v2`); pass a palette id (or brand colours) to recolour it. `compose_email` with layout `band-hero` and your own copy (`eyebrow`, `title`, `lede`, `body`, `cta`, `url`, `extra` as `[heading, text]` pairs, `signoff`) builds a new email in the same shape. Both return an editable blocks document and MJML; compile the MJML with `mjml` to get the HTML.

**Roles, not hexes.** The template stores role references, and the palette resolves them. That is why any template works in any palette:

```js
// pattern (from the template)        →  doc (after palette resolution)
// { type:"section", background:"$band", textColor:"$bandText", padding:44 }
const resolve = (blocks, roles) => blocks.map((b) => {
  const out = { ...b };
  for (const k of ["background", "textColor", "color"])
    if (typeof out[k] === "string" && out[k].startsWith("$")) out[k] = roles[out[k].slice(1)];
  if (out.blocks) out.blocks = resolve(out.blocks, roles);
  return out;
});
// resolve(pattern.blocks, copperWorks.roles)  →  background "#8fbf7a", textColor "#141210"
```

**The band inside a rounded card.** Put the card colour and radius on an `mj-wrapper`, the band colour on the first `mj-section`. The wrapper's `overflow:hidden` clips the band's top corners in clients that honour it; Outlook for Windows shows square corners, which is fine.

```xml
<mj-wrapper background-color="#241c16" border-radius="4px" padding="0">
  <mj-section background-color="#8fbf7a" padding="44px 0">
    <mj-column>
      <mj-text padding="8px 32px" font-size="12px" line-height="18px" font-weight="700"
        letter-spacing="0.14em" text-transform="uppercase" color="#141210">New frame</mj-text>
      <mj-text padding="12px 32px 8px" font-family="Georgia, 'Times New Roman', Times, serif"
        font-size="30px" line-height="38px" font-weight="700" color="#141210">
        <h1 style="margin:0;font:inherit;color:inherit">Ridgeback 2. Built to climb.</h1></mj-text>
      <mj-text padding="8px 32px" font-size="19px" line-height="29px" color="#141210">1.2 kg lighter. 45 mm tyres. Still $1,450.</mj-text>
    </mj-column>
  </mj-section>
  <mj-section padding="12px 0"><mj-column>
    <mj-button align="left" background-color="#c46a32" color="#141210" font-size="16px"
      font-weight="700" inner-padding="14px 28px" border-radius="4px" padding="12px 32px"
      href="https://example.com/test-ride">Book a test ride</mj-button>
  </mj-column></mj-section>
</mj-wrapper>
```

**Email-safe rules.** 600px table layout; single column under 480px; font stacks, not web fonts. The system stack names Roboto, so MJML adds a Google Fonts link by default: compile with `mjml2html(src, { fonts: {} })` to drop it. Every colour is inline. The button is a padded table cell with `bgcolor` so Outlook paints it, at least 44px tall. No image is needed. Leave the unsubscribe link and postal address to the sending platform; it appends them.

Common mistakes: putting the headline in an image of the band (it disappears when images are off and cannot be read aloud); giving the band its own radius instead of letting the card clip it; adding a second "Learn more" button under the first or after the extra sections; hard-coding `#8fbf7a` in the template instead of `$band`, which breaks every other palette.

---

*From Design Lounge (https://www.designlounge.live). Free to use in your products. Credit line: Designed using Design Lounge.*
