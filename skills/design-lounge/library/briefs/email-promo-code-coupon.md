<!-- Design Lounge Nº 679 · "Promo code email with a coupon band" · www.designlounge.live -->

# Promo code email with a coupon band

> **Build brief for a coding agent.** Rebuild this piece in the reader's stack. Use the stack already chosen for this build (When to ask in SKILL.md). Match the numbers below; don't "improve" them.

> Read down to "Optional below this line". Your locked theme, pairing, and family replace this demo's colours, fonts, and corner radius. The Look fails in practice.md and the label limit beat this brief: drop any scroll cue, numbered eyebrow, or extra label it draws. A Show mode centrepiece keeps its live readouts. The demo's names, prices, and sentences belong to the demo. Write this product's facts in short sentences.

## What it is

A one-week sale email from an invented gift shop, Lollop Goods: 20% off everything with a stripe on it, from Monday 14 to Sunday 20 December. A Georgia headline and a friendly line sit on a cream card, then a full-width forest-green coupon band holds the eyebrow "YOUR CODE", the code "STRIPEY20" as a centred level 2 heading, and the dates and terms; under it a full-width tomato button "Shop the stripes", a short list of four striped picks with old and new prices, a shipping line, a reminder of when the code stops, and the fine print, all in 14/22 small text. It is one template from the Design Lounge email library: the **promo-code** layout filled with the **Market Stall** palette (`market-stall`). Palette colours are roles (`band`, `pop`, `soft`, `deep`, `brand`, each with its own text and button colours); this layout puts the code in the `pop` role, so any palette recolours it and any template can wear this palette. The detail worth copying is that the code is live text in a solid band, not a coupon image: it can be selected, copied and read aloud, and it survives image blocking.

## Structure

```
1280 x 800 frame, page #f6ead2, scrolls a little (card about 800 tall)
          ┌ viewer strip (demo only): sender / subject / preview ┐
                              36px
          ┌──────────── card 600, #fff6e4, r10, clip ───────────┐
          │  12                                                 │
          │  Stripes are on sale            h1 Georgia 30/38    │
          │  Hey Asha, our whole striped range ...  16/26       │
          │  12                                                 │
          │████████ coupon band #3d6b2a, padding 32 ████████████│
          │█                 YOUR CODE                         █│
          │█                 STRIPEY20       h2 23/30 bold     █│
          │█  From Monday 14 December, 9am ET, to ...   14/22  █│
          │█████████████████████████████████████████████████████│
          │  12                                                 │
          │  [============ Shop the stripes =============]      │
          │   #d23a1e, 536 wide, r10, pad 14/28                 │
          │  Four we would grab first:              sm 14/22    │
          │  Barber stripe socks, $12, now $9.60   (4 lines)    │
          │  Orders over $40 ship free in the US ...  sm        │
          │  The code stops working on Sunday ...     sm        │
          │  STRIPEY20 applies to items tagged ...  fine print  │
          │  12                                                 │
          └─────────────────────────────────────────────────────┘
            (platform footer: why you get this, unsubscribe, address)
```

- `<html lang="en">`, `<body>` with `background-color:#f6ead2`, then `<div role="article" aria-roledescription="email" lang="en">`.
- Top spacer section, then an `mj-wrapper` card (`#fff6e4`, 10px radius) with three `mj-section`s: intro, coupon band, then button plus the small-text rows.
- Intro: `<h1>` inside a styled `<div>`, then a text `<div>`.
- Coupon band: one centred column, eyebrow `<div>`, code as an `<h2>` inside a styled `<div>`, terms `<div>`.
- Button: `mj-button` with `width="100%"`, which renders a one-cell `role="presentation"` table at 100% with `bgcolor`.
- Small-text rows: four `mj-text` `<div>`s; the picks are one `<div>` with `<br>` between lines and `<strong>` around each item name (no `<ul>`, which clients indent unpredictably).
- Every table carries `role="presentation"`; every text cell has its colour, font stack, size and line height inline.

## Motion

None. `motion: none`. No countdown GIF: countdown images are fetched at open time, break when images are off and add a tracking pixel the reader did not ask for. The terms line and the reminder row carry the deadline ("Sunday 20 December, 11:59pm ET") in text.

## States

- **Button:** one state. `#d23a1e` cell, `#fffdf8` label, 10px radius, full width. Link hover is not reliable in email (Gmail strips many `:hover` rules, Outlook for Windows ignores them), so the demo has no hover state and none should carry meaning.
- **Focus-visible:** only exists in a browser view of the email; leave the browser default outline.
- **Dark-mode clients:** Market Stall is a light palette. Apple Mail keeps an email's own background colours; the Gmail app on iOS and Outlook can invert light palettes, and you cannot opt out there. Add `<meta name="color-scheme" content="light">` and `<meta name="supported-color-schemes" content="light">` so clients that respect them keep the cream. Where a client inverts anyway, the pairs survive: cream turns dark and `#2a1a10` text turns light at a similar ratio, and the mid-tone green band and tomato button are usually left alone, keeping their light labels.
- **Expired code:** not a state of the email. If the code is no longer valid, the landing page says so; do not swap content after send.
- **Images off:** nothing to lose; the piece uses no images.

## Accessibility

- `lang="en"` on `<html>` and on the article wrapper; `dir="auto"`.
- Every layout table has `role="presentation"`.
- The code is real text, so it can be selected, long-pressed and copied, and screen readers read it. Keep it in one text node with no spans or soft hyphens inside, so a copy does not pick up stray characters.
- Heading order: one `<h1>` (the headline), then the code as an `<h2>`, so the outline runs h1 to h2 with no skipped level.
- The button label names the action ("Shop the stripes"); the tap target is about 47px tall. In the demo only the inline-block link inside the full-width cell is clickable (label plus 28px each side); set `display:block` on the `<a>` if you want the whole 536px bar to respond.
- Contrast, computed from the hexes: text `#2a1a10` on `#fff6e4` 15.6:1; code and terms `#fffdf8` on `#3d6b2a` 6.2:1; button label `#fffdf8` on `#d23a1e` 4.7:1; muted `#6a4a30` on `#f6ead2` 6.7:1 and on `#fff6e4` 7.4:1; band role `#141210` on `#d4a020` 7.9:1.
- If a product image is added later, give it `alt` text that names the item ("Zebra-stripe mug, 350 ml"), and keep the price and code in text.

## Responsive rules

- ≥ 600px viewport (including 1280, 1024, 768 desktop panes): 600px card, centred, cream page on both sides; button 536px.
- 480 to 599px: the card is fluid (`max-width:600px; width:100%`), 32px gutters stay; the button stays full width of the column; text rewraps.
- < 480px: MJML's `min-width:480px` column rule stops applying and columns stack to 100%. This layout is one column, so it reads the same; the code "STRIPEY20" at 23px is about 150px wide and fits on one line down to 320px. A code of 8 characters or fewer at display size (48px) is still under 300px wide.
- Clients that ignore `<style>` still get the single column, because the inline widths are 100%.

## Acceptance checklist

**Always**
- [ ] The email is a 600px MJML table layout with `role="presentation"` on every table.
- [ ] Headline and lede on `surface`, then a full-width band in the palette's `pop` role holding eyebrow, code and terms in `pop-text`, centred.
- [ ] The code is live text, never an image: an `<h2>` at 23/30 bold, or display 48/52 when it is 8 characters or fewer.
- [ ] Exactly one `<h1>` (the headline).
- [ ] Exactly one button, full width of the column, built as a padded table cell, at least 44px tall.
- [ ] After the button, small 14/22 rows in this order: picks, shipping, deadline reminder, fine print last.
- [ ] Every colour, font stack and size is inline; no web fonts load.
- [ ] Type matches the scale: h1 30/38 bold, h2 23/30 bold, text 16/26, sm 14/22, eyebrow 12/18 bold uppercase 0.14em.
- [ ] No images are required to read the email or use the code.
- [ ] Below 480px the layout is a single column and the code stays on one line.
- [ ] No footer in the template; the sending platform adds unsubscribe and address.
- [ ] Every text pair is at least 4.5:1.

**This demo**
- [ ] Headline "Stripes are on sale"; lede "Hey {{first_name | there}}, our whole striped range is 20% off this week. Yes, the zebra mug too. Zebras count."
- [ ] Preview "Socks, mugs, tote bags. The code works until Sunday 20 December at 11:59pm ET."; sender "Lollop Goods <hello@lollopgoods.example>".
- [ ] Eyebrow "Your code", code "STRIPEY20" as a centred h2 at 23/30, terms "From Monday 14 December, 9am ET, to Sunday 20 December, 11:59pm ET. Striped items only. One use per order."
- [ ] Button "Shop the stripes" in `#d23a1e`.
- [ ] Four picks with prices: socks $12 now $9.60, zebra mug 12 oz $22 now $17.60, tote $28 now $22.40, cushion cover $36 now $28.80.
- [ ] Shipping line (free over $40 in the US, order by Friday 18 December), reminder line, and fine print naming gift cards and the Mystery Bag as excluded and 30-day store-credit returns.
- [ ] Palette Market Stall: coupon band `#3d6b2a` on a `#fff6e4` card on `#f6ead2`, 10px radius.

---

**Optional below this line.** Open it when you build the motion, get stuck, or want the demo's exact paint.

## Reference behaviour

1. Viewer strip (demo only, not part of the email): "Lollop Goods <hello@lollopgoods.example>", subject "20% off everything with a stripe on it", preview "Socks, mugs, tote bags. The code works until Sunday 20 December at 11:59pm ET." 13px/1.45 Helvetica, sender and subject in `#2a1a10` (subject 15px), preview in `#6a4a30`, on `#f6ead2`.
2. 36px of page colour, then the 600px card: `#fff6e4`, 10px radius, `overflow:hidden`.
3. First section (12px padding top and bottom): headline "Stripes are on sale" (Georgia 30/38, 700, `#2a1a10`, left), then "Hey Asha, our whole striped range is 20% off this week. Yes, the zebra mug too. Zebras count." (Verdana 16/26, `#2a1a10`).
4. Coupon band: `#3d6b2a`, full card width, 32px padding top and bottom, everything centred in `#fffdf8`: eyebrow "YOUR CODE" (12/18, 700, uppercase, +0.14em), code "STRIPEY20" as an `<h2>` (Georgia 23/30, 700, centred), terms "From Monday 14 December, 9am ET, to Sunday 20 December, 11:59pm ET. Striped items only. One use per order." (14/22).
5. Button section (12px padding): a full-width button, 536px wide at desktop (600 minus two 32px gutters), `#d23a1e` fill, 10px radius, label "Shop the stripes" in `#fffdf8` Verdana 16px/700, centred, 14px 28px padding, about 47px tall.
6. Under the button, in the same section, four left-aligned rows of Verdana 14/22 `#2a1a10` text, each in an 8px 32px row:
   - Picks, one text block with line breaks and the item names in `<strong>`: "Four we would grab first:" then "**Barber stripe socks**, $12, now $9.60", "**Zebra mug**, 12 oz, $22, now $17.60", "**Candy stripe tote**, $28, now $22.40", "**Deckchair cushion cover**, $36, now $28.80".
   - Shipping: "Orders over $40 ship free in the US, and every parcel gets a sticker sheet from Lollop Goods. Order by Friday 18 December for delivery before the 24th."
   - Deadline reminder: "The code stops working on Sunday 20 December at 11:59pm ET. After that, stripes go back to full price."
   - Fine print: "STRIPEY20 applies to items tagged "stripes" only. Excludes gift cards and the Mystery Bag. Not valid on past orders or with other codes. Sale items can be returned within 30 days for store credit." Same size and colour as the rows above it; it is the last line of the card.
7. No footer in the template: the sending platform appends unsubscribe and postal address.
8. Personalisation: the lede reads `{{first_name | there}}`; the demo fills it with "Asha".
9. The card is about 800px tall, so the page scrolls slightly in the 800px frame. Nothing animates and nothing changes on hover.

## Tokens

```css
:root {
  /* Market Stall theme (mode: light) */
  --background: #f6ead2;   /* kraft page */
  --surface: #fff6e4;      /* card */
  --text: #2a1a10;         /* headings and copy */
  --muted: #6a4a30;        /* viewer strip, small print */
  --accent: #d23a1e;       /* default button fill (tomato) */
  --button-text: #fffdf8;  /* label on accent */
  --line: #d8c094;         /* rules, if a layout adds one */

  /* roles: fill, text on it, button on it, button label */
  --band: #d4a020;  --band-text: #141210;  --band-button: #141210;  --band-button-text: #d4a020;
  --pop: #3d6b2a;   --pop-text: #fffdf8;   --pop-button: #fffdf8;   --pop-button-text: #3d6b2a;
  --soft: #f1d1b9;  --soft-text: #2a1a10;  --soft-button: #d23a1e;  --soft-button-text: #fffdf8;
  --deep: #2a1a10;  --deep-text: #f6ead2;  --deep-button: #d23a1e;  --deep-button-text: #fffdf8;
  --brand: #d23a1e; --brand-text: #fffdf8; --brand-button: #fffdf8; --brand-button-text: #d23a1e;
  --hi: #bd341b;    /* highlight for eyebrows and small marks */

  /* type: stacks only, no web fonts */
  --font-heading: Georgia, "Times New Roman", Times, serif;
  --font-body: Verdana, Geneva, sans-serif;

  /* layout */
  --width: 600px;  --gutter: 32px;  --radius: 10px;
  --coupon-pad: 32px;  --section-pad: 12px;  --row-pad: 8px;
  --button-pad: 14px 28px;  --button-min-height: 44px;
}
```

These are the source values; in the sent email every one of them is written inline, because email clients drop custom properties.

## Typography

| Role | Family | Size / line | Weight | Tracking | Case |
|---|---|---|---:|---:|---|
| Heading display (unused here) | Georgia stack | 48px / 52px | 700 | 0 | as written |
| Heading 1 (headline) | Georgia stack | 30px / 38px | 700 | 0 | sentence |
| Heading 2 (the code) | Georgia stack | 23px / 30px | 700 | 0 | the code is typed in capitals |
| Heading 3 (unused here) | Georgia stack | 18px / 25px | 700 | 0 | sentence |
| Text | Verdana stack | 16px / 26px | 400 | 0 | sentence |
| Text lg (unused here) | Verdana stack | 19px / 29px | 400 | 0 | sentence |
| Text sm (terms, picks, shipping, fine print) | Verdana stack | 14px / 22px | 400 (item names 700) | 0 | sentence |
| Eyebrow | Verdana stack | 12px / 18px | 700 | 0.14em | UPPERCASE |
| Button | Verdana stack | 16px / 120% | 700 | 0 | sentence |

Display size (48/52, still a heading for screen readers) is kept for lines of 8 characters or fewer, because a longer line at 48px can overflow a 360px phone. "STRIPEY20" is 9 characters, so it stays an h2 at 23/30; a code of 8 characters or fewer, such as "STRIPE20", could take display size.

Verdana runs wide; at 16px it gives about 62 characters per line in the 536px text column, which is why the lede wraps to two lines and the fine print to three or four.

## Implementation notes

**Getting it.** Through the Design Lounge MCP: `get_email` with id `promo-code-funky-market` returns this email (blocks schema `blocks-v2`); pass a palette id (or brand colours) to recolour it. `compose_email` with layout `promo-code` and your own copy (`title`, `lede`, `eyebrow`, `code`, `terms`, `cta`, `url`, `body` as an array of small-text rows, `finePrint`) builds a new one in the same shape. Both return an editable blocks document and MJML.

**The coupon band is a role.** The template says `$pop`, the palette says green. Swap the palette and the band follows; a palette whose `pop` is yellow gets dark text automatically, because `popText` comes with it:

```json
{ "type": "section", "background": "$pop", "textColor": "$popText", "padding": 32,
  "blocks": [
    { "type": "text", "text": "Your code", "align": "center", "size": "sm", "style": "eyebrow", "color": "$popText" },
    { "type": "heading", "text": "STRIPEY20", "level": 2, "align": "center" },
    { "type": "text", "text": "From Monday 14 December, 9am ET, to Sunday 20 December, 11:59pm ET. Striped items only. One use per order.", "align": "center", "size": "sm" }
  ] }
```

**A full-width button Outlook will paint.** MJML's `width="100%"` makes the cell span the column; the fill sits on the cell (`bgcolor`) as well as on the link:

```xml
<mj-section padding="12px 0"><mj-column>
  <mj-button width="100%" align="center" background-color="#d23a1e" color="#fffdf8"
    font-family="Verdana, Geneva, sans-serif" font-size="16px" font-weight="700"
    inner-padding="14px 28px" border-radius="10px" padding="12px 32px"
    href="https://example.com/stripes">Shop the stripes</mj-button>
  <mj-text padding="8px 32px" font-size="14px" line-height="22px" color="#2a1a10">
    Orders over $40 ship free in the US, and every parcel gets a sticker sheet from Lollop Goods.
    Order by Friday 18 December for delivery before the 24th.</mj-text>
</mj-column></mj-section>
```

**Email-safe rules.** 600px table layout; single column under 480px; font stacks (Georgia, Verdana), never web fonts. Every colour is inline. Buttons are padded table cells, at least 44px tall. No image is needed. The sending platform appends the unsubscribe link and postal address, so the template has no footer.

Common mistakes: a coupon drawn as an image with a dashed border (lost when images are off, cannot be copied); putting the code in a letter-spaced monospace with spans per character, which copies as "S T R I P E Y 2 0"; a second "Copy code" button, which cannot work in email because there is no script; hiding the terms in grey 11px text under the footer (keep the fine print at 14/22 in `text`, inside the card).

---

*From Design Lounge (https://www.designlounge.live). Free to use in your products. Credit line: Designed using Design Lounge.*
