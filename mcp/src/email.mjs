// Design Lounge emails: the pure parts shared by the build (scripts/emails) and the MCP tools.
// A template is a "pattern": a blocks document whose colours are role names ("$band", "$soft"...). A palette gives
// each role a hex. fill(pattern, palette) gives a concrete document in the blocks format (version 1), which
// docToMjml turns into MJML. No Node APIs, no dependencies: the hosted Worker runs this too.

export const FONT_STACKS = {
  system: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  sans: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  humanist: "'Trebuchet MS', 'Lucida Grande', Tahoma, sans-serif",
  serif: "Georgia, 'Times New Roman', Times, serif",
  mono: "'Courier New', Courier, monospace",
  display: "'Arial Black', 'Helvetica Neue', Arial, sans-serif",
  palatino: "'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif",
  verdana: 'Verdana, Geneva, sans-serif',
  tahoma: 'Tahoma, Geneva, Verdana, sans-serif',
};
export const SCHEMA = 'blocks-v2';

export const CATEGORIES = ['welcome', 'onboarding', 'newsletter', 'product-launch', 'announcement', 'feature-update', 'promo-sale', 'event-webinar', 're-engagement', 'feedback-survey', 'digest', 'milestone', 'holiday-seasonal', 'notice'];
export const MOODS = ['simple', 'professional', 'minimal', 'subtle', 'editorial', 'bold', 'funky', 'playful', 'cool', 'luxury', 'brutalist', 'warm', 'techy'];

/* ---------- colour ---------- */
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export function luminance(hex) {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => lin(parseInt(h.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
export const isHex = (v) => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);

/* ---------- pattern → document ---------- */
const ROLE = /^\$([a-zA-Z]+)$/;
const buttons = (blocks) => blocks.filter((b) => b.type === 'button');
export const readableOn = (hex) => (luminance(hex) > 0.45 ? '#111111' : '#ffffff');

/** Resolve "$role" strings against a palette. A section whose buttons would not show on its colour falls back to soft, then surface. */
export function fill(pattern, palette) {
  const { theme, roles } = palette;
  const look = (v) => {
    const m = typeof v === 'string' && v.match(ROLE);
    if (!m) return v;
    const hex = roles[m[1]] ?? theme[m[1]];
    if (!hex) throw new Error(`Palette ${palette.id} has no role "${m[1]}"`);
    return hex;
  };
  const deep = (v) => (Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : look(v));
  const blocks = pattern.blocks.map((b) => {
    if (b.type !== 'section') return deep(b);
    const s = deep(b);
    const ok = (bg, fg) => contrast(fg, bg) >= 4.5 && buttons(s.blocks).every((x) => contrast(x.color || theme.accent, bg) >= 3)
      && s.blocks.every((x) => !x.color || x.type === 'button' || contrast(x.color, bg) >= (x.type === 'heading' ? 3 : 4.5));
    if (!ok(s.background, s.textColor)) {
      const alt = [[roles.soft, roles.softText], [theme.surface, theme.text]].find(([bg, fg]) => ok(bg, fg));
      if (alt) [s.background, s.textColor] = alt;
    }
    return s;
  });
  return { version: 1, theme: { ...theme }, blocks, footer: pattern.footer || '' };
}

/** Give every block a short id, stable per template so a re-sync does not churn. */
export function withIds(doc, seed) {
  // Block ids stay under 40 characters (the blocks schema's limit): a long seed keeps its start plus a short hash.
  if (seed.length > 32) seed = `${seed.slice(0, 24)}-${[...seed].reduce((a, ch) => (a * 33 + ch.charCodeAt(0)) >>> 0, 5381).toString(36).slice(0, 6)}`;
  let n = 0;
  const id = () => `${seed}-${(n++).toString(36)}`;
  const tag = (b) => {
    const out = { id: id(), ...b };
    if (b.type === 'section') out.blocks = b.blocks.map(tag);
    if (b.type === 'columns') out.columns = b.columns.map((c) => ({ blocks: c.blocks.map(tag) }));
    return out;
  };
  return { ...doc, blocks: doc.blocks.map(tag) };
}

/* ---------- document → MJML (the blocks renderer, so MJML matches what a blocks editor shows) ---------- */
const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const safeUrl = (u) => {
  const t = String(u || '').trim();
  return /^(https?:|mailto:|tel:)/i.test(t) || /^\{\{\s*[a-zA-Z0-9_.]+\s*\}\}$/.test(t) ? t : '';
};
export function inlineFormat(text, linkColor) {
  let s = esc(text);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label, url) => {
    const href = safeUrl(url.replace(/&amp;/g, '&'));
    return href ? `<a href="${esc(href)}" style="color:${linkColor};text-decoration:underline;">${label}</a>` : label;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  return s.replace(/\r?\n/g, '<br />');
}
const HEADING = { 1: [30, 38], 2: [23, 30], 3: [18, 25] };
const TEXT = { sm: [14, 22], md: [16, 26], lg: [19, 29] };

function simple(b, c) {
  const { theme } = c;
  const pad = `8px ${c.hpad}px`;
  switch (b.type) {
    case 'heading': {
      const [size, line] = b.size === 'display' ? [48, 52] : HEADING[b.level];
      return `<mj-text align="${b.align}" font-family="${FONT_STACKS[theme.headingFont]}" font-size="${size}px" line-height="${line}px" font-weight="700" color="${b.color || c.text}" padding="${b.level === 1 ? `12px ${c.hpad}px 8px` : pad}"><h${b.level} style="margin:0;font:inherit;color:inherit;">${inlineFormat(b.text, theme.accent)}</h${b.level}></mj-text>`;
    }
    case 'text': {
      if (b.style === 'eyebrow') return `<mj-text align="${b.align}" font-size="12px" line-height="18px" font-weight="700" letter-spacing="0.14em" text-transform="uppercase" color="${b.color || c.text}" padding="${pad}">${inlineFormat(b.text, theme.accent)}</mj-text>`;
      const [size, line] = TEXT[b.size];
      return `<mj-text align="${b.align}" font-size="${size}px" line-height="${line}px" color="${b.color || c.text}" padding="${pad}">${inlineFormat(b.text, theme.accent)}</mj-text>`;
    }
    case 'button': {
      const fillIt = b.style === 'fill';
      const bg = b.color || theme.accent;
      const ink = b.textColor || (b.color ? readableOn(b.color) : theme.buttonText);
      return `<mj-button href="${esc(safeUrl(b.url) || '#')}" align="${b.align}" background-color="${fillIt ? bg : 'transparent'}" color="${fillIt ? ink : bg}" border="${fillIt ? 'none' : `2px solid ${bg}`}" border-radius="${Math.min(theme.radius, 28)}px" font-size="16px" font-weight="700" inner-padding="14px 28px" padding="12px ${c.hpad}px"${b.fullWidth ? ' width="100%"' : ''}>${esc(b.label)}</mj-button>`;
    }
    case 'image': {
      if (!String(b.src || '').trim()) return `<mj-text align="center" color="${theme.muted}" padding="${pad}"><div style="background:${theme.line};padding:${b.bleed ? 72 : 48}px 12px;font-size:14px;line-height:20px;">${esc(b.alt || 'Image')}</div></mj-text>`;
      const avail = b.bleed ? c.innerWidth + c.hpad * 2 : c.innerWidth;
      const href = safeUrl(b.href);
      return `<mj-image src="${esc(b.src)}" alt="${esc(b.alt)}" width="${Math.max(40, Math.round((avail * b.width) / 100))}px" align="${b.align}"${href ? ` href="${esc(href)}"` : ''} padding="${b.bleed ? '0' : pad}" />`;
    }
    case 'divider':
      return `<mj-divider border-color="${theme.line}" border-width="1px" padding="16px ${c.hpad}px" />`;
    case 'spacer':
      return `<mj-spacer height="${b.height}px" />`;
    case 'list': {
      const tag = b.ordered ? 'ol' : 'ul';
      return `<mj-text font-size="16px" line-height="26px" color="${c.text}" padding="${pad}"><${tag} style="margin:0;padding-left:22px;">${b.items.map((i) => `<li style="margin:0 0 8px;">${inlineFormat(i, theme.accent)}</li>`).join('')}</${tag}></mj-text>`;
    }
    case 'quote':
      return `<mj-text font-size="18px" line-height="28px" color="${c.text}" padding="12px ${c.hpad}px"><div style="border-left:3px solid ${theme.accent};padding:2px 0 2px 18px;"><div style="font-style:italic;">${inlineFormat(b.text, theme.accent)}</div>${b.cite ? `<div style="margin-top:8px;font-size:14px;font-style:normal;color:${theme.muted};">${esc(b.cite)}</div>` : ''}</div></mj-text>`;
    case 'links':
      return `<mj-text align="${b.align}" font-size="14px" line-height="22px" color="${theme.muted}" padding="${pad}">${b.links.map((l) => `<a href="${esc(safeUrl(l.url) || '#')}" style="color:${theme.accent};text-decoration:none;font-weight:600;">${esc(l.label)}</a>`).join(`<span style="color:${theme.muted};">&nbsp;&nbsp;·&nbsp;&nbsp;</span>`)}</mj-text>`;
    case 'html':
      return `<mj-text color="${c.text}" padding="${pad}">${b.html}</mj-text>`;
    default:
      return '';
  }
}

export const CREDIT_LINE = 'Designed using [Design Lounge](https://www.designlounge.live)';

/**
 * MJML for a document. No unsubscribe link or postal address: the sending platform adds its own. credit adds the
 * Design Lounge line under the footer; platform exports and credit:false leave it out.
 */
export function docToMjml(doc, { credit = false } = {}) {
  const t = doc.theme;
  const base = { theme: t, text: t.text, hpad: 32, innerWidth: t.width - 64 };
  const out = [];
  let run = [];
  const flush = () => { if (run.length) out.push(`<mj-section padding="12px 0"><mj-column>${run.join('')}</mj-column></mj-section>`); run = []; };
  for (const b of doc.blocks) {
    if (b.type === 'section') {
      flush();
      const c = { ...base, text: b.textColor };
      out.push(`<mj-section background-color="${b.background}" padding="${b.padding}px 0"><mj-column>${b.blocks.map((x) => simple(x, c)).join('') || '<mj-spacer height="8px" />'}</mj-column></mj-section>`);
    } else if (b.type === 'columns') {
      flush();
      const c = { ...base, hpad: 8, innerWidth: Math.floor((t.width - 32) / b.columns.length) - 16 };
      out.push(`<mj-section padding="12px 16px">${b.columns.map((col) => `<mj-column padding="0">${col.blocks.map((x) => simple(x, c)).join('') || '<mj-spacer height="8px" />'}</mj-column>`).join('')}</mj-section>`);
    } else run.push(simple(b, base));
  }
  flush();
  const foot = [doc.footer ? inlineFormat(doc.footer, t.muted) : '', credit ? inlineFormat(CREDIT_LINE, t.muted) : ''].filter(Boolean);
  return `<mjml lang="en">
  <mj-head>
    <mj-attributes>
      <mj-all font-family="${FONT_STACKS[t.font]}" />
      <mj-text font-size="16px" line-height="26px" color="${t.text}" />
    </mj-attributes>
    <mj-style inline="inline">a { color: ${t.accent}; }</mj-style>
  </mj-head>
  <mj-body background-color="${t.background}" width="${t.width}px">
    <mj-section padding="12px 0"><mj-column><mj-spacer height="12px" /></mj-column></mj-section>
    <mj-wrapper background-color="${t.surface}" border-radius="${Math.min(t.radius, 28)}px" padding="0">
      ${out.join('\n      ')}
    </mj-wrapper>${foot.length ? `
    <mj-section padding="20px 0 8px"><mj-column><mj-text align="center" font-size="12px" line-height="19px" color="${t.muted}">${foot.join('<br />')}</mj-text></mj-column></mj-section>` : ''}
  </mj-body>
</mjml>`;
}

/** Every role a pattern uses, for checks. */
export function rolesUsed(pattern) {
  const found = new Set();
  JSON.stringify(pattern).replace(/"\$([a-zA-Z]+)"/g, (_m, r) => found.add(r));
  return [...found];
}

/** Plain text of a document, for search and checks. */
export function docText(doc) {
  const parts = [];
  const walk = (b) => {
    if (b.text) parts.push(b.text);
    if (b.label) parts.push(b.label);
    if (b.items) parts.push(...b.items);
    if (b.cite) parts.push(b.cite);
    if (b.links) parts.push(...b.links.map((l) => l.label));
    if (b.blocks) b.blocks.forEach(walk);
    if (b.columns) b.columns.forEach((c) => c.blocks.forEach(walk));
  };
  doc.blocks.forEach(walk);
  return parts.join('\n');
}
