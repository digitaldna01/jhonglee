/* Reads the design tokens out of the site's own stylesheet, so the docs pages
 * never hold a copy of a value. Light is every custom property set on :root;
 * dark is light with the [data-theme="dark"] block applied on top — the same
 * cascade the site uses, read from the CSSOM rather than from the current
 * theme, so both columns render whatever the toolbar says.
 */

function collect(rules, light, dark) {
  for (const rule of rules) {
    // @layer blocks (Tailwind's theme layer) hold :root rules; skip @media and
    // the like, which only apply under conditions
    if (typeof CSSLayerBlockRule !== 'undefined' && rule instanceof CSSLayerBlockRule) {
      collect(rule.cssRules, light, dark);
      continue;
    }
    if (!(rule instanceof CSSStyleRule)) continue;
    const sel = rule.selectorText;
    const target = /\[data-theme=["']?dark["']?\]/.test(sel) ? dark : /(^|,)\s*:root\b/.test(sel) ? light : null;
    if (!target) continue;
    for (const prop of rule.style) {
      if (prop.startsWith('--')) target[prop] = rule.style.getPropertyValue(prop).trim();
    }
  }
}

export function readTokens() {
  const light = {};
  const dark = {};
  for (const sheet of document.styleSheets) {
    try {
      collect(sheet.cssRules, light, dark);
    } catch {
      /* a cross-origin sheet (the web font) can't be read — it holds no tokens */
    }
  }
  return { light, dark: { ...light, ...dark } };
}

/* A token's value with var() references followed, within one theme. */
export function resolve(theme, name, depth = 0) {
  const raw = theme[name];
  if (raw == null || depth > 8) return raw;
  return raw.replace(/var\((--[\w-]+)\)/g, (_, ref) => resolve(theme, ref, depth + 1) ?? '');
}

/* Any CSS colour → [r, g, b, a] (0–255, alpha 0–1), parsed by the browser. */
let ctx;
export function rgba(value) {
  ctx ??= document.createElement('canvas').getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillStyle = value;
  const v = ctx.fillStyle; // "#rrggbb" or "rgba(r, g, b, a)"
  if (v.startsWith('#')) return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)).concat(1);
  const [r, g, b, a = 1] = v.match(/[\d.]+/g).map(Number);
  return [r, g, b, a];
}

/* A translucent colour as it actually shows over a ground. */
export function over(fg, bg) {
  const [r, g, b, a] = rgba(fg);
  const [R, G, B] = rgba(bg);
  return [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a)].map(Math.round);
}

export const hex = ([r, g, b]) => '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('');

const luminance = (rgb) => {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/* WCAG 2 contrast ratio of a (possibly translucent) colour on a ground. */
export function contrast(fg, bg) {
  const a = luminance(over(fg, bg));
  const b = luminance(over(bg, '#000'));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/* The value of one property in the stylesheet rule with exactly this selector
   (e.g. readRule('.post-title', 'font-size')) — for values a component keeps
   to itself rather than on :root. */
export function readRule(selector, prop) {
  const find = (rules) => {
    for (const rule of rules) {
      if (typeof CSSLayerBlockRule !== 'undefined' && rule instanceof CSSLayerBlockRule) {
        const hit = find(rule.cssRules);
        if (hit) return hit;
      } else if (rule instanceof CSSStyleRule && rule.selectorText === selector) {
        const v = rule.style.getPropertyValue(prop).trim();
        if (v) return v;
      }
    }
    return null;
  };
  for (const sheet of document.styleSheets) {
    try {
      const hit = find(sheet.cssRules);
      if (hit) return hit;
    } catch {
      /* cross-origin sheet */
    }
  }
  return null;
}

/* "clamp(40px, 29.33px + 2.963vw, 72px)" → px at a viewport width */
export function parseClamp(value) {
  const m = value?.match(/clamp\(\s*([\d.]+)px\s*,\s*(?:([\d.]+)px\s*\+\s*)?([\d.]+)vw\s*,\s*([\d.]+)px\s*\)/);
  if (!m) return null;
  const [min, a, b, max] = [+m[1], +(m[2] ?? 0), +m[3], +m[4]];
  const line = (w) => a + (b * w) / 100;
  return { min, max, line, at: (w) => Math.min(max, Math.max(min, line(w))) };
}
