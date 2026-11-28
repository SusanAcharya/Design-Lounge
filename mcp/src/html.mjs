// Pure HTML helpers, shared by the local server and the browser check (no Node APIs here).
import { parse } from 'node-html-parser';

export const PARSE = { comment: false, blockTextElements: { script: true, style: true, noscript: true, pre: true } };
export const parseHtml = (html) => parse(html, PARSE);

/** Width and height from the first bytes of a PNG, JPEG, GIF, or WebP. */
export function imageSize(buf) {
  if (!buf || buf.length < 24) return null;
  if (buf.readUInt32BE(0) === 0x89504e47) return { type: 'png', width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  if (buf.toString('ascii', 0, 3) === 'GIF') return { type: 'gif', width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const kind = buf.toString('ascii', 12, 16);
    if (kind === 'VP8X') return { type: 'webp', width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
    if (kind === 'VP8 ') return { type: 'webp', width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    if (kind === 'VP8L') { const b = buf.readUInt32LE(21); return { type: 'webp', width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 }; }
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length - 9) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { type: 'jpeg', width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  return null;
}

/** The text a reader sees, from the HTML as served (no scripts run). */
export function visibleText(root) {
  const clone = parse(root.toString(), PARSE);
  for (const el of clone.querySelectorAll('script, style, noscript, template, svg title, [hidden], [aria-hidden="true"]')) el.remove();
  const body = clone.querySelector('body') || clone;
  return body.structuredText.replace(/[ \t]+/g, ' ').trim();
}

const MAX_SHEETS = 12;

/**
 * The CSS a page asks for: its <style> blocks, up to 12 linked sheets, @import one level deep, and inline style
 * attributes. Font services are kept as links. `read(href, from)` returns the text or null: a fetch or a disk read
 * locally, a fetch from inside the page in the browser check.
 */
export async function gatherStyles(page, read) {
  const styles = [];
  for (const el of page.root.querySelectorAll('style')) styles.push({ source: '<style>', text: el.text });
  const links = page.root.querySelectorAll('link').filter((l) => /\bstylesheet\b/i.test(l.getAttribute('rel') || ''));
  page.fontLinks = [];
  for (const link of links.slice(0, MAX_SHEETS)) {
    const href = link.getAttribute('href');
    if (!href) continue;
    if (/fonts\.googleapis\.com|use\.typekit\.net|fonts\.bunny\.net/.test(href)) { page.fontLinks.push(href); continue; }
    const text = await read(href);
    if (text != null) styles.push({ source: href, text: String(text) });
  }
  // @import inside the CSS we have, one level deep, for Google Fonts and local sheets.
  for (const s of styles.slice()) {
    for (const m of s.text.matchAll(/@import\s+(?:url\()?["']?([^"')\s;]+)["']?\)?/g)) {
      if (/fonts\.googleapis\.com|fonts\.bunny\.net/.test(m[1])) page.fontLinks.push(m[1]);
      else if (styles.length < MAX_SHEETS + 4) {
        const text = await read(m[1], s.source);
        if (text != null) styles.push({ source: m[1], text: String(text) });
      }
    }
  }
  // Inline styles inside [data-review-ignore] belong to examples shown on purpose (slop.mjs skips those).
  const inline = page.root.querySelectorAll('[style]').filter((el) => !el.closest('[data-review-ignore]')).map((el) => el.getAttribute('style')).join(';\n');
  if (inline) styles.push({ source: 'style=""', text: `inline { ${inline} }` });
  return styles;
}

/** robots.txt, sitemap.xml, or llms.txt from a response. A soft 404 serves the HTML home page at every path; that is not the file. */
export function siteFile(name, where, res) {
  const isHtml = /<html|<!doctype html/i.test(String(res.body || '').slice(0, 500));
  return res.ok && !(isHtml && name !== 'sitemap.xml') ? { where: res.url || where, text: res.body } : { where, missing: true, status: res.status };
}
