/* Reads the site's own source — every CSS and JSX file, as text — and reports
 * the places where a size, a corner, a shadow or a duration is written off
 * its ladder. Nothing is applied: the files are imported ?raw, so the docs
 * pages stay untouched by the site's styles. The work itself is exempt (the
 * StudyBook flipbook; canvases draw in JS and are not read).
 */
const CSS = import.meta.glob(['../../**/*.css', '!../../design/**', '!../../components/StudyBook.css'], {
  query: '?raw',
  import: 'default',
  eager: true,
});
const JSX = import.meta.glob(['../../**/*.jsx', '!../../design/**', '!../../**/*.stories.jsx', '!../../components/StudyBook.jsx'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

const short = (path) => path.replace('../../', 'src/');
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/* every declaration of these properties: { file, line, selector, prop, value } */
function declarations(props) {
  const out = [];
  for (const [path, raw] of Object.entries(CSS)) {
    const text = raw.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
    const re = /([^{}]+)\{([^{}]*)\}/g;
    let block;
    while ((block = re.exec(text))) {
      const selector = block[1].trim().split('\n').pop().trim();
      const bodyStart = block.index + block[0].indexOf('{') + 1;
      const declRe = /(^|;)\s*([\w-]+)\s*:\s*([^;]+)/g;
      let d;
      while ((d = declRe.exec(block[2]))) {
        if (!props.test(d[2])) continue;
        out.push({ file: short(path), line: lineOf(text, bodyStart + d.index + d[1].length), selector, prop: d[2], value: d[3].replace(/\s+/g, ' ').trim() });
      }
    }
  }
  return out;
}

/* every Tailwind class in JSX that matches `re`: { file, line, cls } */
function classes(re) {
  const out = [];
  for (const [path, text] of Object.entries(JSX)) {
    let m;
    const g = new RegExp(re.source, 'g');
    while ((m = g.exec(text))) out.push({ file: short(path), line: lineOf(text, m.index), cls: m[0] });
  }
  return out;
}

const onGrid = (px) => px === 0 || px === 1 || (px <= 16 && px % 2 === 0) || (px > 16 && px % 4 === 0);

/* Space: px on the 4px grid (2px steps up to 16; 1px nudges allowed); JSX uses Tailwind's steps */
export function spaceOffLadder() {
  const decls = declarations(/^(margin|padding)(-[a-z]+)*$|^(row-|column-)?gap$/);
  const off = [];
  for (const d of decls) {
    for (const m of d.value.matchAll(/(?<![\w.(-])-?([\d.]+)px/g)) {
      if (!onGrid(parseFloat(m[1]))) off.push(`${d.file}:${d.line} ${d.selector} { ${d.prop}: ${d.value} }`);
    }
  }
  for (const c of classes(/(?<![\w-])-?(?:[a-z]+:)*(?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y)-(?:\[[^\]]+\]|\d+(?:\.\d+)?)(?![\w\]-])/)) {
    const n = c.cls.match(/-(\d+(?:\.\d+)?)$/);
    if (c.cls.includes('[') || (n && !onGrid(parseFloat(n[1]) * 4))) off.push(`${c.file}:${c.line} ${c.cls}`);
  }
  return { checked: decls.length, off };
}

/* Shape: corners are var(--radius-*) or 50% (circles); shadows are the roles, except the exhibit's staging */
export function shapeOffLadder() {
  const radii = declarations(/^border(-[a-z]+)*-radius$/);
  const shadows = declarations(/^box-shadow$/);
  const off = [];
  for (const d of radii) {
    if (!/^((var\(--radius-[\w-]+\)|50%|0)\s*)+$/.test(d.value)) off.push(`${d.file}:${d.line} ${d.selector} { border-radius: ${d.value} }`);
  }
  for (const d of shadows) {
    if (d.selector.includes('.exhibit')) continue; // the gallery's light on the work, not an elevation
    if (!/^(none|(var\(--(shadow-[123]|ring)\)(,\s*)?)+)$/.test(d.value)) off.push(`${d.file}:${d.line} ${d.selector} { box-shadow: ${d.value} }`);
  }
  for (const c of classes(/(?<![\w-])(?:[a-z]+:)*(?:rounded(?:-[a-z]{1,2})?-\[[^\]]+\]|shadow-\[[^\]]+\]|shadow-(?:2xs|xs|sm|md|lg|xl|2xl))(?![\w\]-])/)) {
    if (!/shadow-\[var\(--(shadow-[123]|ring)\)\]/.test(c.cls)) off.push(`${c.file}:${c.line} ${c.cls}`);
  }
  return { checked: radii.length + shadows.length, off };
}

/* Motion: durations and delays are var(--dur-*) or 0; loops (infinite, steps) keep their own timing */
export function motionOffLadder() {
  const decls = declarations(/^(transition|animation)(-duration|-delay)?$/);
  const off = [];
  for (const d of decls) {
    if (/infinite|steps\(|^none/.test(d.value)) continue;
    // under 1ms counts as none (the reduced-motion rule's 0.01ms)
    const ms = (m) => (m[2] === 's' ? +m[1] * 1000 : +m[1]);
    const times = [...d.value.matchAll(/(?<![\w.(-])([\d.]+)(ms|s)(?![\w-])/g)].filter((m) => ms(m) >= 1);
    const stagger = d.prop === 'transition-delay' && times.every((m) => ms(m) < 100); // a card's stagger, not a duration
    if (times.length && !stagger) off.push(`${d.file}:${d.line} ${d.selector} { ${d.prop}: ${d.value} }`);
  }
  for (const c of classes(/(?<![\w-])(?:[a-z]+:)*duration-(?:\[[^\]]+\]|\d+)(?![\w\]-])/)) {
    if (!/duration-(150|250|400|600)$/.test(c.cls)) off.push(`${c.file}:${c.line} ${c.cls}`);
  }
  return { checked: decls.length, off };
}

/* Type: font sizes are tokens or relative (em/rem/%); the post page's own clamps are checked on the Type page */
export function typeOffLadder() {
  const decls = declarations(/^font-size$/);
  const off = [];
  for (const d of decls) {
    if (/^(var\(--[\w-]+\)|inherit|[\d.]+(em|rem|%))$/.test(d.value)) continue;
    if (/^clamp\(/.test(d.value) && d.file.endsWith('styles/post.css')) continue;
    off.push(`${d.file}:${d.line} ${d.selector} { font-size: ${d.value} }`);
  }
  for (const c of classes(/(?<![\w-])(?:[a-z]+:)*text-(?:\[[\d.]+(?:px|rem|em)\]|xs|sm|base|lg|xl|[2-9]xl)(?![\w\]-])/)) off.push(`${c.file}:${c.line} ${c.cls}`);
  return { checked: decls.length, off };
}

/* Hover: a :hover rule in the site's CSS lives inside @media (hover: hover). A
   tap on a touch screen pins :hover until the next tap elsewhere, so an unguarded
   hover leaves its look behind (a dark wordmark, a card's veil on the way back).
   The wordmark's hint is kept out of touch screens by (hover: none) instead. */
export function hoverOffLadder() {
  const off = [];
  let rules = 0;
  for (const [path, raw] of Object.entries(CSS)) {
    const text = raw.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
    const guarded = [];
    const open = /@media\s*\(hover:\s*(hover|none)\)\s*\{/g;
    let m;
    while ((m = open.exec(text))) {
      let depth = 1;
      let i = m.index + m[0].length;
      while (depth && i < text.length) depth += { '{': 1, '}': -1 }[text[i++]] ?? 0;
      guarded.push([m.index, i]);
    }
    const rule = /([^{}]*?):hover([^{}]*)\{/g;
    while ((m = rule.exec(text))) {
      rules++;
      if (guarded.some(([a, b]) => m.index >= a && m.index < b)) continue;
      const selector = (m[1] + ':hover' + m[2]).trim().split('\n').pop().trim();
      if (selector.startsWith('.wordmark:is(:hover')) continue;
      off.push(`${short(path)}:${lineOf(text, m.index + m[0].length - m[0].trimStart().length)} ${selector}`);
    }
  }
  return { checked: rules, off };
}

/* Accent at rest: ink that sits still is --accent; --accent-hover is a state —
   a pointer over it, the press, a lit source, the selection. A rule with no
   state in its selector that reaches for --accent-hover is off. Two states are
   written without one: ::selection, and the CV's arrow, which shows only on
   hover or focus. */
const STATE = /:hover|:focus|:active|\.active|::selection|\.cv-title \.arr/;
export function accentAtRestOffLadder() {
  const decls = declarations(/^(color|background(-color)?|border(-[a-z]+)*-color|border(-[a-z]+)?|text-decoration(-color)?|outline(-color)?|fill|stroke)$/);
  const uses = decls.filter((d) => d.value.includes('--accent-hover'));
  const off = uses.filter((d) => !STATE.test(d.selector)).map((d) => `${d.file}:${d.line} ${d.selector} { ${d.prop}: ${d.value} }`);
  for (const c of classes(/(?<![\w-])(?:text|bg|border|decoration)-accent-hover(?![\w-])/)) off.push(`${c.file}:${c.line} ${c.cls}`);
  return { checked: uses.length, off };
}

/* Icons: every icon is the Icon component (Carbon) or the one OnwardArrow. No
   hand-drawn <svg> outside the drawings — the Icon component itself, Sparkline
   and the demos' own charts — and no arrow or play sign typed as a character,
   which the sans would leave to some other font. Comments are left out. */
const DRAWINGS = /(\/Icon\/index|\/demo\/Sparkline|Demo|\/HeartAssembly)\.jsx$/;
const GLYPHS = /[▸▶◀↻✕☰↗↖←→⟶‹›]/;
export function iconsOffLadder() {
  const off = [];
  let uses = 0;
  for (const [path, raw] of Object.entries(JSX)) {
    const text = raw.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')).replace(/(^|[^:])\/\/.*$/gm, '$1');
    uses += (text.match(/<(Icon|OnwardArrow)\b/g) ?? []).length;
    text.split('\n').forEach((line, i) => {
      if (/<svg\b/.test(line) && !DRAWINGS.test(path)) off.push(`${short(path)}:${i + 1} a hand-drawn <svg>`);
      if (GLYPHS.test(line)) off.push(`${short(path)}:${i + 1} a typed ${line.match(GLYPHS)[0]}`);
    });
  }
  for (const d of declarations(/^content$/)) {
    if (GLYPHS.test(d.value)) off.push(`${d.file}:${d.line} ${d.selector} { content: ${d.value} }`);
  }
  return { checked: uses, off };
}

export const sourceCounts = { css: Object.keys(CSS).length, jsx: Object.keys(JSX).length };
