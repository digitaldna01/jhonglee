/* The palette as parameters (2026-11-29). Its hex values are copied into
 * src/index.css, and the Palette page checks the two still agree. To change a
 * step, edit its L here, look at the page, then copy the new hex over.
 */
import { maxChroma, oklchHex } from './oklch';

/* Ink blue's hue, measured from #1a47d6. Every step of both scales sits on it,
   so the greys are the accent drained, not a neutral that happens to be cool. */
export const HUE = 264.8;

/* Blue: one step = 5.75 of L, anchored on the brand blue (L 47.3, step 700).
   Chroma is the most sRGB can show, capped at the brand's own 0.223. */
const BLUE_ANCHOR = 47.3;
const BLUE_STEP = 5.75;
const BLUE_CAP = 0.223;
export const BLUE = Object.fromEntries(
  [100, 200, 300, 400, 500, 600, 700, 800, 900].map((n) => {
    const L = BLUE_ANCHOR + (7 - n / 100) * BLUE_STEP;
    const C = Math.min(maxChroma(L, HUE), BLUE_CAP);
    return [`blue-${n}`, { L, C, hex: oklchHex(L, C, HUE) }];
  }),
);

/* Grey chroma by lightness: nearly none at the light end, the most in the
   middle, a little at the dark end — the ink-navy of the dark page. Close to
   what the current greys already do. */
const CHROMA = [
  [0, 0], [17, 0.014], [20.5, 0.016], [23.5, 0.019], [29, 0.022], [36, 0.022], [44, 0.022],
  [58, 0.023], [72, 0.018], [80, 0.014], [88, 0.01], [94.5, 0.006], [97, 0.004], [100, 0],
];
const chroma = (L) => {
  for (let i = 1; i < CHROMA.length; i++) {
    const [l0, c0] = CHROMA[i - 1];
    const [l1, c1] = CHROMA[i];
    if (L <= l1) return c0 + ((c1 - c0) * (L - l0)) / (l1 - l0);
  }
  return 0;
};

/* Grey: grounds in small steps at both ends; text steps placed so each text
   role has the same APCA contrast in light and dark (fg-2 ≈ Lc 75, fg-3 ≈ 50,
   fg-4 ≈ 30 — see the role table in src/index.css). 700 sits midway between its
   neighbours, on the ladder for whatever comes to need it. */
export const GREY = Object.fromEntries(
  Object.entries({ 0: 100, 50: 97, 100: 94.5, 200: 85, 300: 80, 400: 69, 500: 58, 600: 49, 700: 39, 800: 29, 850: 23.5, 900: 20.5, 950: 17 }).map(
    ([n, L]) => {
      const C = chroma(L);
      return [n === '0' ? 'white' : `grey-${n}`, { L, C, hex: oklchHex(L, C, HUE) }];
    },
  ),
);
