// Email palettes from Lounge themes. Each palette is a blocks theme (email-safe font keys) plus colour roles that
// patterns refer to: band, pop, soft, deep, each with its text and a button colour that shows on it.
import { THEMES, THEME_PAIRS } from '../../src/data/themes.ts';
import { contrast, readableOn, luminance } from '../../mcp/src/email.mjs';

// Which themes become email palettes, and which moods each suits (the mood slugs).
export const PICKS = {
  'paper-ink': ['editorial', 'warm', 'simple'],
  'night-desk': ['editorial', 'warm', 'cool'],
  'alpine-clinic': ['simple', 'professional', 'subtle'],
  'alpine-night': ['cool', 'simple'],
  'harbour-ledger': ['professional', 'luxury'],
  'harbour-night': ['professional', 'luxury'],
  'kiln': ['warm', 'playful'],
  'signal-green': ['techy', 'cool'],
  'signal-paper': ['techy', 'brutalist', 'minimal'],
  'atelier-noir': ['luxury', 'minimal'],
  'loam': ['warm', 'subtle', 'editorial'],
  'loam-dusk': ['warm', 'subtle'],
  'ice-station': ['professional', 'minimal', 'cool'],
  'polar-night': ['cool', 'professional'],
  'press-room': ['editorial', 'bold'],
  'night-edition': ['editorial', 'bold'],
  'velvet-club': ['luxury', 'warm'],
  'greenhouse': ['playful', 'subtle'],
  'circuit': ['techy', 'bold', 'cool'],
  'circuit-bench': ['techy', 'professional'],
  'marble-hall': ['luxury', 'professional'],
  'cinder': ['bold', 'brutalist'],
  'sakura-desk': ['subtle', 'editorial'],
  'observatory': ['cool', 'luxury'],
  'market-stall': ['playful', 'warm', 'funky'],
  'fog-city': ['minimal', 'techy', 'simple'],
  'archive': ['editorial', 'subtle'],
  'linen-shop': ['subtle', 'warm', 'minimal'],
  'copper-works': ['warm', 'bold'],
  'glacier': ['minimal', 'simple', 'cool'],
  'festival': ['funky', 'bold', 'playful'],
  'festival-night': ['funky', 'bold'],
  'playroom': ['playful', 'funky'],
  'y2k-chrome': ['funky', 'cool'],
  'sign-shop': ['brutalist', 'bold', 'funky'],
  'sign-shop-night': ['brutalist', 'bold'],
  'bone-signal': ['bold', 'professional', 'techy'],
  'graphite-signal': ['bold', 'techy'],
  'plaster': ['minimal', 'simple', 'subtle'],
  'kraft-desk': ['playful', 'warm'],
  'sunset-drive': ['funky', 'warm'],
  'ticket-booth': ['funky', 'brutalist', 'playful'],
  'matinee': ['luxury', 'editorial'],
  'first-light': ['minimal', 'warm', 'subtle'],
  'wada-343': ['editorial', 'warm'],
  'wada-336': ['playful', 'funky', 'warm'],
  'wada-263': ['subtle', 'cool'],
  'wada-265': ['luxury', 'warm'],
};

const DISPLAY = /Archivo Black|Big Shoulders|Rubik Mono|Bagel Fat|Unbounded|Monoton|Michroma|Silkscreen|Chakra/;
const LUXE_SERIF = /Bodoni|Cinzel|Cormorant|Libre Caslon|Garamond|Instrument Serif|Gloock/;
const SERIF = /Fraunces|Young Serif|Literata|Newsreader|Noto Serif|Spectral|Zilla Slab|Roboto Slab/;
const MONO = /Mono|JetBrains|Space Mono|Chivo Mono/;
const FRIENDLY = /Nunito|Fredoka|Baloo|Karla|Rubik|Mukta|Patrick|Gochi|Caveat|Josefin/;
const ROUND = /Figtree|Sora|Onest|Hanken|Inter Tight/;

function headingKey(f) {
  if (DISPLAY.test(f)) return 'display';
  if (LUXE_SERIF.test(f)) return 'palatino';
  if (SERIF.test(f)) return 'serif';
  if (MONO.test(f)) return 'mono';
  if (FRIENDLY.test(f)) return 'humanist';
  if (/Archivo|Work Sans|Familjen/.test(f)) return 'sans';
  return 'system';
}
function textKey(f) {
  if (MONO.test(f)) return 'mono';
  if (/Spectral|Tenor/.test(f)) return 'palatino';
  if (FRIENDLY.test(f)) return 'verdana';
  if (ROUND.test(f)) return 'tahoma';
  if (/Work Sans|Archivo|Public Sans|Instrument Sans/.test(f)) return 'sans';
  return 'system';
}

/** First colour from the list that reads on bg at the ratio. */
const firstOn = (bg, list, ratio = 3) => list.find((c) => c && contrast(c, bg) >= ratio) || readableOn(bg);
/** Text for a fill: the theme's ink if it passes, else black or white. */
const inkOn = (bg, ink) => (contrast(ink, bg) >= 4.5 ? ink : readableOn(bg));

export function buildPalettes() {
  const out = [];
  for (const [id, moods] of Object.entries(PICKS)) {
    const t = THEMES.find((x) => x.id === id);
    if (!t) throw new Error(`No theme ${id}`);
    const k = t.tokens;
    const dark = THEME_PAIRS[id]?.mode === 'dark' || luminance(k.bg) < 0.2;
    // The card is the lighter of bg/surface on light themes (paper themes have a darker surface).
    const [background, surface] = dark ? [k.bg, k.surface] : luminance(k.surface) >= luminance(k.bg) ? [k.bg, k.surface] : [k.surface2, k.bg];
    const text = inkOn(surface, k.ink);
    const muted = contrast(k.ink2, surface) >= 4.5 ? k.ink2 : text;
    const accent = contrast(k.primary, surface) >= 3 ? k.primary : k.link;
    const buttonText = inkOn(accent, k.primaryInk);
    const radius = Math.max(0, Math.min(20, parseInt(t.radius, 10) >= 999 ? 20 : parseInt(t.radius, 10) || 0));
    const theme = { background, surface, text, muted, accent, buttonText, line: k.line, font: textKey(t.text), headingFont: headingKey(t.display), radius, width: 600 };
    const fillRole = (bg, ink) => {
      const fg = inkOn(bg, ink);
      const button = firstOn(bg, [accent, fg, surface]);
      return { bg, fg, button, buttonText: inkOn(button, button === fg ? bg : buttonText) };
    };
    const band = fillRole(k.secondary, k.secondaryInk);
    const pop = fillRole(k.tertiary, k.tertiaryInk);
    const soft = fillRole(dark ? k.surface2 : k.primarySoft, k.ink);
    const deep = fillRole(dark ? k.ink : k.ink, dark ? k.bg : k.bg);
    const brand = fillRole(accent, buttonText);
    const roles = {
      band: band.bg, bandText: band.fg, bandButton: band.button, bandButtonText: band.buttonText,
      pop: pop.bg, popText: pop.fg, popButton: pop.button, popButtonText: pop.buttonText,
      soft: soft.bg, softText: soft.fg, softButton: soft.button, softButtonText: soft.buttonText,
      deep: deep.bg, deepText: deep.fg, deepButton: deep.button, deepButtonText: deep.buttonText,
      brand: brand.bg, brandText: brand.fg, brandButton: brand.button, brandButtonText: brand.buttonText,
      // A colour for eyebrows and small marks on the card.
      hi: firstOn(surface, [accent, k.link, k.secondary, text], 4.5),
    };
    out.push({ id, name: t.name, mood: t.mood, moods, mode: dark ? 'dark' : 'light', source: `https://www.designlounge.live/themes/${id}`, theme, roles });
  }
  // Plain: what a typed email looks like in a mail app. Not a Lounge theme; a format, for plain-note and letter layouts.
  out.push({
    id: 'plain', name: 'Plain', mood: 'A typed email. White, system type, a blue link.', moods: ['simple', 'minimal', 'subtle', 'professional'], mode: 'light', source: null,
    theme: { background: '#ffffff', surface: '#ffffff', text: '#1f1f1f', muted: '#5f6368', accent: '#1a56c9', buttonText: '#ffffff', line: '#e3e3e3', font: 'system', headingFont: 'system', radius: 4, width: 600 },
    roles: { band: '#f1f3f4', bandText: '#1f1f1f', bandButton: '#1a56c9', bandButtonText: '#ffffff', pop: '#f1f3f4', popText: '#1f1f1f', popButton: '#1a56c9', popButtonText: '#ffffff', soft: '#f1f3f4', softText: '#1f1f1f', softButton: '#1a56c9', softButtonText: '#ffffff', deep: '#1f1f1f', deepText: '#ffffff', deepButton: '#ffffff', deepButtonText: '#1f1f1f', brand: '#1a56c9', brandText: '#ffffff', brandButton: '#ffffff', brandButtonText: '#1a56c9', hi: '#1a56c9' },
  });
  return out;
}
