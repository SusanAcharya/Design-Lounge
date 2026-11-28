// Runs inside the checked page, in Cloudflare's browser, for designlounge.live/check. Bundled by cf/build-check.mjs
// into dist/_check/analyze.js. It collects what review_page's loader collects (the HTML as served, the stylesheets,
// robots.txt, sitemap.xml, llms.txt, the share image), measures the frame, and runs the public analysis here, so the
// Worker only passes a small report back. All the parsing costs browser time, not Worker CPU.
import { measure } from './render-core.mjs';
import { analyzePage } from './analyze.mjs';
import { siteFile } from './html.mjs';

const MAX = 3_000_000;
const capped = async (res) => { const t = await res.text(); return t.length > MAX ? t.slice(0, MAX) : t; };

/** A stylesheet's text: same-origin directly, other origins with CORS, and otherwise through the Lounge's pass-through. */
const reader = (proxy) => async (href, from) => {
  let u;
  try { u = new URL(href, from && /^https?:/.test(from) ? from : location.href); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  try {
    if (u.origin === location.origin) { const r = await fetch(u, { credentials: 'omit' }); return r.ok ? await capped(r) : null; }
    try { const r = await fetch(u, { mode: 'cors', credentials: 'omit' }); if (r.ok) return await capped(r); } catch {}
    const r = await fetch(`${proxy}?u=${encodeURIComponent(u.href)}`, { credentials: 'omit' });
    return r.ok ? await capped(r) : null;
  } catch { return null; }
};

/** The share image's size, read the way a browser reads it. Works across origins without CORS. */
const imageInfo = (href) => new Promise((done) => {
  let src;
  try { src = new URL(href, location.href).href; } catch { return done({ ok: false }); }
  const img = new Image();
  const timer = setTimeout(() => done({ ok: false }), 8000);
  img.onload = () => { clearTimeout(timer); done({ ok: true, size: { width: img.naturalWidth, height: img.naturalHeight, type: 'image' } }); };
  img.onerror = () => { clearTimeout(timer); done({ ok: false }); };
  img.src = src;
});

async function siteFiles() {
  const out = {};
  await Promise.all(['robots.txt', 'sitemap.xml', 'llms.txt'].map(async (f) => {
    const where = `${location.origin}/${f}`;
    try {
      const r = await fetch(`/${f}`, { credentials: 'omit' });
      out[f] = siteFile(f, where, { ok: r.ok, status: r.status, url: r.url, body: (await r.text()).slice(0, 200_000) });
    } catch { out[f] = { where, missing: true, status: 0 }; }
  }));
  return out;
}

async function runAxe() {
  if (!window.axe) return null;
  try {
    const r = await window.axe.run({ exclude: [['[data-review-ignore]']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] }, resultTypes: ['violations'] });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, count: v.nodes.length, targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
  } catch { return null; }
}

window.__DL = {
  measure,
  /** The whole check, from the desktop frame. `phone` is what measure('phone') returned on the earlier pass. */
  async run({ proxy, phone, status, ms, headers, pageErrors }) {
    const web = measure('web');
    let servedHtml = '';
    try { servedHtml = await capped(await fetch(location.href, { credentials: 'omit' })); } catch {}
    const axe = await runAxe();
    // The rendered page now holds this script and axe. Blank every inline script's text in a copy, so the check never
    // reads its own code (it names the builder marks it looks for) as the page's. Tags and src attributes stay.
    const copy = document.documentElement.cloneNode(true);
    for (const s of copy.querySelectorAll('script')) s.textContent = '';
    const renderedHtml = copy.outerHTML;
    const report = await analyzePage({
      url: location.href, status, ms, headers, servedHtml: servedHtml || renderedHtml, renderedHtml,
      read: reader(proxy), imageInfo, site: await siteFiles(), frames: { web, phone }, axe, pageErrors,
    });
    report.servedRead = Boolean(servedHtml);
    return report;
  },
};
