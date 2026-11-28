// The rendered checks that do not need Node: measure() runs inside the page, renderFindings() turns what it measured
// (and axe, and the page's errors) into findings. The local server and the browser check both use these.

/** In the page: everything Look measures, for one frame. Runs in the browser, so it cannot use anything from this file. */
export function measure(frame) {
  const vw = innerWidth, vh = innerHeight;
  const doc = document.documentElement;
  // Examples shown on purpose ([data-review-ignore]) are not the page's own design: skip them, as slop.mjs does.
  const visible = (el) => { if (el.closest('[data-review-ignore]')) return false; const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05 && r.width > 0 && r.height > 0; };
  const inFirst = (r) => r.top < vh && r.bottom > 0;
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const [r, g, b, a = 1] = m[1].split(/[,/ ]+/).filter(Boolean).map(Number); return { r, g, b, a }; };
  const sat = ({ r, g, b }) => { const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255; return mx === 0 ? 0 : (mx - mn) / mx; };
  const near = (a, b) => a && b && Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < 24;

  const faces = {};
  let firstChars = 0, smallChars = 0;
  const labels = [], display = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const t = walker.currentNode.textContent.replace(/\s+/g, ' ').trim();
    if (!t) continue;
    const el = walker.currentNode.parentElement;
    if (!el || seen.has(el) || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || !visible(el)) continue;
    seen.add(el);
    const s = getComputedStyle(el);
    const fam = s.fontFamily.split(',')[0].replace(/["']/g, '').trim();
    faces[fam] = (faces[fam] || 0) + t.length;
    const r = el.getBoundingClientRect();
    const size = parseFloat(s.fontSize);
    if (inFirst(r)) {
      firstChars += t.length;
      if (size <= 13) smallChars += t.length;
      const tracked = s.textTransform === 'uppercase' || parseFloat(s.letterSpacing) / size >= 0.06;
      if (tracked && size <= 14 && t.length <= 40 && !el.closest('nav, button, a[class*="btn"], [role="button"]')) labels.push(t);
      if (size >= 48 && !display.some((d) => d.el.contains(el) || el.contains(d.el))) display.push({ el, t: t.slice(0, 60), size });
    }
  }

  const bodyBg = parse(getComputedStyle(document.body).backgroundColor);
  const pageBg = bodyBg && bodyBg.a > 0 ? bodyBg : parse(getComputedStyle(doc).backgroundColor);
  const primaryVar = getComputedStyle(doc).getPropertyValue('--primary').trim();
  let primaryRgb = null;
  if (primaryVar) { const probe = document.createElement('i'); probe.style.color = primaryVar; document.body.appendChild(probe); primaryRgb = parse(getComputedStyle(probe).color); probe.remove(); }
  const controls = [...document.querySelectorAll('a, button, [role="button"], input[type="submit"]')].filter(visible);
  const filled = controls.filter((el) => {
    const r = el.getBoundingClientRect();
    // r.right <= 0: parked off screen, like a skip link before it has focus. Not a button anyone sees.
    if (!inFirst(r) || r.right <= 0 || r.left >= vw || r.height < 28 || r.width < 60) return false;
    const bg = parse(getComputedStyle(el).backgroundColor);
    if (!bg || bg.a < 0.6 || near(bg, pageBg)) return false;
    return primaryRgb ? near(bg, primaryRgb) : sat(bg) > 0.3 || (bg.r + bg.g + bg.b) / 3 < 60;
  }).map((el) => (el.innerText || el.value || '').trim().slice(0, 40));

  const small = frame === 'phone' ? controls.filter((el) => {
    const r = el.getBoundingClientRect();
    if (r.height >= 44 && r.width >= 44) return false;
    if (r.right <= 0 || r.left >= vw || r.bottom <= 0) return false; // parked off screen, like a skip link before focus
    if (el.closest('p, li p, figcaption') && el.tagName === 'A') return false; // inline links in a sentence
    return r.height < 44;
  }).map((el) => `${(el.innerText || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 30)} (${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)})`) : [];

  const h1 = document.querySelector('h1');
  let h1Lines = null;
  if (h1 && visible(h1)) { const s = getComputedStyle(h1); const lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.15; h1Lines = Math.round(h1.getBoundingClientRect().height / lh); }

  const shown = (r) => Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
  const media = [...document.querySelectorAll('img, svg, canvas, video, picture, iframe, [style*="background-image"]')].filter((el) => visible(el) && inFirst(el.getBoundingClientRect()));
  let pictures = media.filter((el) => { const r = el.getBoundingClientRect(); return r.width * r.height >= vw * vh * 0.06; }).length;
  // A wall of smaller images (a gallery, a mosaic of screens) is a picture of the work too, when together they
  // cover a fifth of the first screen. Icons stay out: each image has to be at least 0.5% of the screen.
  if (!pictures && media.reduce((n, el) => { const r = el.getBoundingClientRect(); return r.width * r.height >= vw * vh * 0.005 ? n + shown(r) : n; }, 0) >= vw * vh * 0.2) pictures = 1;
  const paras = [...document.querySelectorAll('p')].filter((p) => visible(p) && p.innerText.trim().length >= 60).map((p) => parseFloat(getComputedStyle(p).fontSize)).sort((a, b) => a - b);
  const words = (document.body.innerText.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;

  return {
    frame, vw, vh,
    overflow: doc.scrollWidth > doc.clientWidth + 1 ? doc.scrollWidth - doc.clientWidth : 0,
    faces: Object.entries(faces).sort((a, b) => b[1] - a[1]).map(([f, n]) => ({ family: f, chars: n })),
    labels, display: display.map((d) => `${d.t} (${Math.round(d.size)}px)`),
    filled, small: small.slice(0, 8), smallCount: small.length,
    smallRatio: firstChars ? smallChars / firstChars : 0,
    h1Lines, pictures, bodySize: paras.length ? paras[Math.floor(paras.length / 2)] : null,
    words, height: doc.scrollHeight,
  };
}

/** Findings from the measured frames, axe violations, and the errors the page raised. */
export function renderFindings(frames, axe, errors = []) {
  const F = [];
  const add = (level, area, id, title, evidence, fix, ref) => F.push({ level, area, id, title, evidence: (evidence || []).filter(Boolean).slice(0, 4), fix, ref });
  const { web, phone } = frames;
  if (phone?.overflow) add('fail', 'render', 'overflow', `The phone page scrolls sideways by ${phone.overflow}px`, [], 'Find the wide element (often a marquee, a tilt, or a fixed width) and put overflow-x: clip on the page wrapper.', 'taste.md › Page shape');
  const faces = (web?.faces || []).filter((f) => f.chars >= 12);
  if (faces.length > 3) add('fail', 'render', 'faces', `${faces.length} faces render on the page`, faces.map((f) => `${f.family} (${f.chars} chars)`), 'Two faces, three with a mono. The rest fall back to the pairing.', 'practice.md › Look');
  if (web && web.labels.length > 3) add('fail', 'render', 'labels', `${web.labels.length} small tracked labels in the first screen`, web.labels, 'Three per view at most, the labels a piece draws included.', 'website.md › Size and contrast');
  if (web && web.smallRatio > 0.5) add('warn', 'render', 'small-text', `${Math.round(web.smallRatio * 100)}% of the first screen's text is 13px or smaller`, [], 'Body text 17 to 19px on a website. A page where half the text is tiny grey labels looks unfinished.', 'website.md › Size and contrast');
  if (web?.bodySize && web.bodySize < 16) add('warn', 'render', 'body-size', `Body text is ${web.bodySize}px`, [], 'Use 17 to 19px on a website, 15 to 16px in a dense app.', 'website.md › Size and contrast');
  if (web && web.filled.length > 1) add('warn', 'render', 'primaries', `${web.filled.length} filled primary-looking buttons in the first screen`, web.filled, 'One primary per view. The other becomes outline, same height.', 'SKILL.md › Rules');
  if (web && web.display.length > 1) add('warn', 'render', 'display', `${web.display.length} elements at display size in the first screen`, web.display, 'One answer at display size. Step the others down to a title.', 'practice.md › Look');
  if (web?.h1Lines > 3) add('warn', 'render', 'h1-lines', `The headline wraps to ${web.h1Lines} lines at 1280px`, [], 'Two or three lines. Widen its box up to 1100px and step the size down before you cut words.', 'taste.md › Page shape');
  if (web && web.pictures === 0) add('warn', 'render', 'no-picture', 'The first screen is type with no picture', [], 'On a website, the first screen shows the work: a drawn screen, the object, a photo slot. Not big type alone.', 'website.md › Show the work');
  if (phone?.smallCount) add('warn', 'render', 'tap-targets', `${phone.smallCount} controls under 44px tall on the phone`, phone.small, 'Buttons and nav links at least 44px on a phone.', 'practice.md › Look');
  if (errors.length) add('fail', 'render', 'console', `${errors.length} console errors`, [...new Set(errors)], 'Fix them. A page with console errors is not done.', 'practice.md › Finish checklist');
  if (Array.isArray(axe)) {
    const serious = axe.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    const contrast = axe.find((v) => v.id === 'color-contrast');
    if (contrast) add('fail', 'a11y', 'contrast', `Text below AA contrast (${contrast.count} elements)`, contrast.targets, 'Body text 4.5:1, large text 3:1. Use --ink or --ink-2 on --bg, never --ink-3 for a sentence.', 'website.md › Size and contrast');
    for (const v of serious.filter((x) => x.id !== 'color-contrast')) add('fail', 'a11y', `axe-${v.id}`, `${v.help} (${v.count})`, v.targets, `axe rule ${v.id}.`, null);
    for (const v of axe.filter((x) => x.impact === 'moderate' || x.impact === 'minor')) add('warn', 'a11y', `axe-${v.id}`, `${v.help} (${v.count})`, v.targets, `axe rule ${v.id}.`, null);
  }
  return F;
}
