/* OKLCH ↔ sRGB and APCA, for the palette pages. OKLCH (Ottosson, 2020) is
 * built so that equal steps of L look like equal steps of lightness, which
 * hex and HSL are not — so a scale can be designed in L and checked by eye.
 */
import { rgba } from './tokens';

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

/* any CSS colour → { L (0–100), C, H (degrees) } */
export function toOklch(value) {
  const [r, g, b] = rgba(value).slice(0, 3).map((c) => lin(c / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L: L * 100, C: Math.hypot(A, B), H: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

function linearRgb(L, C, H) {
  const l0 = L / 100;
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (l0 + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (l0 - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (l0 - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inGamut = (rgb) => rgb.every((c) => c >= -1e-4 && c <= 1 + 1e-4);

/* the most chroma sRGB can show at this lightness and hue */
export function maxChroma(L, H) {
  let lo = 0;
  let hi = 0.4;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(linearRgb(L, mid, H))) lo = mid;
    else hi = mid;
  }
  return lo;
}

/* OKLCH → "#rrggbb", lowering chroma (never lightness or hue) until it fits sRGB */
export function oklchHex(L, C, H) {
  let c = C;
  while (c > 0 && !inGamut(linearRgb(L, c, H))) c -= 0.0005;
  const rgb = linearRgb(L, Math.max(0, c), H).map((v) => Math.round(Math.min(1, Math.max(0, gam(Math.max(0, v)))) * 255));
  return '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
}

/* APCA lightness contrast (0.0.98G-4g), as |Lc|. Unlike WCAG 2 it knows which
   colour is the text and which the ground, and it doesn't flatter dark mode. */
export function apca(text, ground) {
  const Y = (value) => {
    const [r, g, b] = rgba(value).slice(0, 3).map((c) => (c / 255) ** 2.4);
    const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
    return y < 0.022 ? y + (0.022 - y) ** 1.414 : y;
  };
  const yt = Y(text);
  const yb = Y(ground);
  if (yb > yt) {
    const s = (yb ** 0.56 - yt ** 0.57) * 1.14;
    return s < 0.1 ? 0 : (s - 0.027) * 100;
  }
  const s = (yb ** 0.65 - yt ** 0.62) * 1.14;
  return s > -0.1 ? 0 : -(s + 0.027) * 100;
}

/* perceptual difference, OKLab distance × 100 — about 2 is where people start to see it */
export function deltaE(a, b) {
  const p = toOklch(a);
  const q = toOklch(b);
  const pa = [p.L / 100, p.C * Math.cos((p.H * Math.PI) / 180), p.C * Math.sin((p.H * Math.PI) / 180)];
  const qa = [q.L / 100, q.C * Math.cos((q.H * Math.PI) / 180), q.C * Math.sin((q.H * Math.PI) / 180)];
  return 100 * Math.hypot(pa[0] - qa[0], pa[1] - qa[1], pa[2] - qa[2]);
}
