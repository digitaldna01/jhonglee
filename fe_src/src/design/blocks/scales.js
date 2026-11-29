/* The palette, as parameters rather than hex values (2026-11-29). The
 * adopted scales (blue, grey B) are copied as hex into src/index.css — the
 * Palette page checks the two still agree. Edit an L here to try a change:
 * every swatch, ratio and specimen on the page follows; then copy it over.
 */
import { maxChroma, oklchHex } from './oklch';

/* Ink blue's hue, measured from #1a47d6. Every step of both scales sits on it,
   so the greys are the accent drained, not a neutral that happens to be cool. */
export const HUE = 264.8;

/* Blue: one step = 5.75 of L, anchored on the brand blue (L 47.3, step 700).
   Five of the six blues the site uses already sit within 0.6 of these steps;
   chroma is the most sRGB can show, capped at the brand's own 0.223. */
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
const greys = (steps) =>
  Object.fromEntries(
    Object.entries(steps).map(([n, L]) => {
      const C = chroma(L);
      return [n === '0' ? 'white' : `grey-${n}`, { L, C, hex: oklchHex(L, C, HUE) }];
    }),
  );

/* Two ways to space the greys. Both keep the grounds and the dark surfaces
   where they are (the dark WORK ground gets its step below the page). */
export const CANDIDATES = {
  A: {
    label: 'A — equal WCAG 2',
    note: 'Text steps every 14 of L (72 / 58 / 44), shared by both themes, so each role has the same WCAG ratio in light and dark. Light body text gets darker.',
    grey: greys({ 0: 100, 50: 97, 100: 94.5, 200: 88, 300: 80, 400: 72, 500: 58, 600: 44, 700: 36, 800: 29, 850: 23.5, 900: 20.5, 950: 17 }),
    roles: {
      light: { 'fg-1': 'grey-900', 'fg-2': 'grey-600', 'fg-3': 'grey-500', 'fg-4': 'grey-400' },
      dark: { 'fg-1': 'grey-100', 'fg-2': 'grey-400', 'fg-3': 'grey-500', 'fg-4': 'grey-600' },
    },
  },
  B: {
    label: 'B — equal APCA',
    note: 'Each role aims at the same APCA Lc in both themes (fg-2 ≈ 75, fg-3 ≈ 50, fg-4 ≈ 30). Light body text stays; light decoration gets fainter; all dark text gets brighter.',
    grey: greys({ 0: 100, 50: 97, 100: 94.5, 200: 85, 300: 80, 400: 69, 500: 58, 600: 49, 800: 29, 850: 23.5, 900: 20.5, 950: 17 }),  // no 700: no role uses it
    roles: {
      light: { 'fg-1': 'grey-900', 'fg-2': 'grey-600', 'fg-3': 'grey-400', 'fg-4': 'grey-300' },
      dark: { 'fg-1': 'grey-100', 'fg-2': 'grey-200', 'fg-3': 'grey-400', 'fg-4': 'grey-500' },
    },
  },
};

/* What both candidates share: grounds and blues. Dark fill hover goes deeper
   (blue-700, white 7.2:1) instead of lighter (4.41:1 today) — hover always
   moves away from what it sits on. */
export const SHARED_ROLES = {
  light: {
    ground: 'grey-50', 'ground-low': 'grey-100', plate: 'white', mat: 'white',
    accent: 'blue-700', 'accent-hover': 'blue-800', 'accent-fill': 'blue-700', 'accent-fill-hover': 'blue-800',
  },
  dark: {
    ground: 'grey-900', 'ground-low': 'grey-950', plate: 'grey-850', mat: 'grey-800',
    accent: 'blue-300', 'accent-hover': 'blue-200', 'accent-fill': 'blue-600', 'accent-fill-hover': 'blue-700',
  },
};

/* The role values before the palette (to 2026-11-28), kept so the decision
   can still be compared against where it started. */
export const BEFORE = {
  light: {
    ground: '#f3f4f7', 'ground-low': '#eceef2', plate: '#ffffff', mat: '#ffffff',
    'fg-1': '#16181f', 'fg-2': '#5b5f6c', 'fg-3': '#767b8a', 'fg-4': '#a4a8b4',
    accent: '#1a47d6', 'accent-hover': '#0f34b0', 'accent-fill': '#1a47d6', 'accent-fill-hover': '#0f34b0',
    line: 'rgba(22,24,40,0.12)',
  },
  dark: {
    ground: '#11151c', 'ground-low': '#11151c', plate: '#181d26', mat: '#262c37',
    'fg-1': '#e9ebf0', 'fg-2': '#9aa0ae', 'fg-3': '#737988', 'fg-4': '#4b505c',
    accent: '#6f9bff', 'accent-hover': '#8fb1ff', 'accent-fill': '#2f5fe0', 'accent-fill-hover': '#3f6ff2',
    line: 'rgba(233,235,240,0.13)',
  },
};
export const beforeSet = (theme) =>
  Object.fromEntries(Object.entries(BEFORE[theme]).map(([role, hex]) => [role, { step: 'before', hex }]));

/* Adopted 2026-11-29: the blue scale and grey B. */
export const ADOPTED = 'B';

/* role → hex for one candidate and theme */
export function resolveCandidate(key, theme) {
  const cand = CANDIDATES[key];
  const steps = { ...BLUE, ...cand.grey };
  const roles = { ...SHARED_ROLES[theme], ...cand.roles[theme] };
  return Object.fromEntries(Object.entries(roles).map(([role, step]) => [role, { step, hex: steps[step].hex }]));
}
