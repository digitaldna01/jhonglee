import { useEffect, useState } from 'react';
import { readRule, readTokens } from './tokens';
// the post page's own sizes live here; its rules are scoped to .post-body, so loading it changes nothing else
import '../../styles/post.css';
import './blocks.css';

/* Every size here is read from the site's CSS when the page opens: the
 * :root tokens, plus the few sizes the post page keeps to itself. */

/* "clamp(40px, 29.33px + 2.963vw, 72px)" → px at a viewport width */
function parseClamp(value) {
  const m = value?.match(/clamp\(\s*([\d.]+)px\s*,\s*(?:([\d.]+)px\s*\+\s*)?([\d.]+)vw\s*,\s*([\d.]+)px\s*\)/);
  if (!m) return null;
  const [min, a, b, max] = [+m[1], +(m[2] ?? 0), +m[3], +m[4]];
  const line = (w) => a + (b * w) / 100;
  return { min, max, line, at: (w) => Math.min(max, Math.max(min, line(w))) };
}

const FLUID = [
  { name: '--d1', from: 'token', sample: 'Work & Ideas', role: 'a page’s display title — the WORK headline' },
  { name: '--h1', from: 'token', sample: 'Page title', role: 'the step between --d1 and --h2 — on the ladder, not used yet' },
  { name: '--h2', from: 'token', sample: 'Featured', role: 'big numbers and featured titles — WORK’s counts, the featured card' },
  { name: '--h3', from: 'token', sample: 'Section', role: 'prose ## (posts keep to ###)' },
  { name: '--h4', from: 'token', sample: 'Card title', role: 'card titles on wide screens, empty states' },
  { name: 'post title', from: ['.post-title', 'font-size'], sample: 'Post title', role: 'a post’s title — capped at 40 so a long one holds two lines on the column' },
  { name: 'post ###', from: ['.post-body .prose h3', 'font-size'], sample: 'A section', role: 'a post’s section heading, about 1.5–1.75× the body' },
  { name: 'post body', from: ['.post-head, .post-body', '--post-fs'], sample: 'The body of a post, set on a 34em column.', role: 'a post’s body text — flat to 640px, then 16 → 17', start: 640 },
];

function useFluid() {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    const t = readTokens();
    setRows(
      FLUID.map((f) => {
        const value = f.from === 'token' ? t.light[f.name] : readRule(...f.from);
        return { ...f, value, c: parseClamp(value) };
      }),
    );
  }, []);
  return rows;
}

const px = (n) => `${Math.round(n * 10) / 10}px`;

/* ── size against viewport width, 360 → 1440 ─────────────────────────────── */
export function FluidChart() {
  const rows = useFluid();
  if (!rows) return null;
  const W = 640;
  const H = 260;
  const P = { l: 36, r: 92, t: 16, b: 26 };
  const x = (w) => P.l + ((w - 320) / (1520 - 320)) * (W - P.l - P.r);
  const y = (s) => H - P.b - (s / 76) * (H - P.t - P.b);
  // right-edge labels, pushed apart where two lines end at the same size
  const lines = rows
    .filter((r) => r.c)
    .map((r) => {
      const pts = [];
      for (let w = 320; w <= 1520; w += 20) pts.push(`${x(w).toFixed(1)},${y(r.c.at(w)).toFixed(1)}`);
      return { name: r.name, token: r.from === 'token', pts: pts.join(' '), labelY: y(r.c.at(1520)) };
    })
    .sort((a, b) => a.labelY - b.labelY);
  for (let i = 1; i < lines.length; i++) lines[i].labelY = Math.max(lines[i].labelY, lines[i - 1].labelY + 12);
  return (
    <div className="ds-chart sb-unstyled">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Each fluid size against viewport width">
        {[0, 20, 40, 60].map((s) => (
          <g key={s}>
            <line x1={P.l} x2={W - P.r} y1={y(s)} y2={y(s)} stroke="var(--line-soft)" />
            <text x={P.l - 6} y={y(s) + 3} textAnchor="end" className="ds-chart-tick">{s}</text>
          </g>
        ))}
        {[360, 390, 640, 1440].map((w) => (
          <g key={w}>
            <line x1={x(w)} x2={x(w)} y1={P.t} y2={H - P.b} stroke="var(--line)" strokeDasharray={w === 390 || w === 1440 ? '0' : '2 3'} />
            {/* 390 (the phone check) is labelled at the top so it doesn't collide with 360 */}
            <text x={x(w)} y={w === 390 ? P.t - 2 : H - 8} textAnchor={w === 390 ? 'start' : 'middle'} className="ds-chart-tick">
              {w === 390 ? ' 390' : w}
            </text>
          </g>
        ))}
        {lines.map((r) => (
          <g key={r.name}>
            <polyline points={r.pts} fill="none" stroke={r.token ? 'var(--accent)' : 'var(--fg-2)'} strokeWidth="1.5" strokeDasharray={r.token ? '0' : '4 3'} />
            <text x={W - P.r + 6} y={r.labelY + 3} className="ds-chart-label">{r.name}</text>
          </g>
        ))}
      </svg>
      <p className="ds-note">px against viewport width. Solid: the :root tokens. Dashed: sizes the post page keeps to itself.</p>
    </div>
  );
}

/* ── each fluid size: its line, its role, and the size at 390 and 1440 ──── */
export function FluidTable() {
  const rows = useFluid();
  if (!rows) return null;
  return (
    <div className="ds-tokens sb-unstyled">
      <div className="ds-type-head">
        <span>Size</span>
        <span>Role</span>
        <span>at 390</span>
        <span>at 1440</span>
      </div>
      {rows.map((r) => (
        <div className="ds-type-row" key={r.name}>
          <span>
            <code className="ds-token-name">{r.name}</code>
            <span className="ds-note ds-block">{r.c ? `${px(r.c.min)} → ${px(r.c.max)}` : r.value ?? 'not found'}</span>
          </span>
          <span className="ds-token-role">{r.role}</span>
          {[390, 1440].map((w) => (
            <span className="ds-type-sample" key={w}>
              <span className="ds-note">{r.c ? px(r.c.at(w)) : ''}</span>
              <span style={{ fontSize: r.c ? r.c.at(w) : undefined, fontWeight: r.name === 'post body' ? 400 : 600 }}>{r.sample}</span>
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ── fixed sizes: body and chrome ───────────────────────────────────────── */
const FIXED = [
  { name: '--text-body-lg', mono: false, sample: 'Wide-screen lede', role: 'WORK’s lede on wide screens, card and row titles' },
  { name: '--text-body-md', mono: false, sample: 'A lede, a CV line', role: 'WORK’s lede, CV entries and intro, chat questions and answers, the composer (16px also keeps iOS from zooming into it)' },
  { name: '--text-body-sm', mono: false, sample: 'Filters, selects, excerpts', role: 'controls, card excerpts, a demo’s body text' },
  { name: '--text-caption', mono: false, sample: 'Small body text', role: 'small body text: demo notes and figure captions, the back link, list-row dates' },
  { name: '--text-wordmark', mono: false, sample: 'JHL.', role: 'the wordmark (sans, 700)' },
  { name: '--text-ui', mono: false, sample: 'CV  WORK', role: 'nav links, seed chips, the CV’s role line and contact links' },
  { name: '--text-meta', mono: true, sample: 'SEP 2019 – MAY 2025', role: 'mono meta: eyebrows, CV dates and section labels, a post’s meta line and tagline, Related / Newer / Older, image captions in the lightbox, the contact corner' },
  { name: '--text-label', mono: true, sample: 'sources · 12 ms', role: 'small mono lines: card meta and keywords, demo control names and readouts, a chat answer’s source line, admin labels' },
  { name: '--text-hint', mono: true, sample: 'ask me anything', role: 'the smallest step: the wordmark’s home hint, counts (CV, WORK filters), card kind labels, map labels on phones' },
];

export function FixedTable() {
  const [t, setT] = useState(null);
  useEffect(() => setT(readTokens()), []);
  if (!t) return null;
  return (
    <div className="ds-tokens sb-unstyled">
      {FIXED.map((f) => (
        <div className="ds-fixed-row" key={f.name}>
          <span>
            <code className="ds-token-name">{f.name}</code>
            <span className="ds-note ds-block">
              {t.light[f.name] ?? 'not found'} · class <code>{f.name.slice(2)}</code>
            </span>
          </span>
          <span className="ds-token-role">{f.role}</span>
          <span style={{ fontSize: t.light[f.name], fontFamily: f.mono ? 'var(--font-mono)' : 'var(--font-sans)' }}>{f.sample}</span>
        </div>
      ))}
    </div>
  );
}

/* ── the three families, as the CSS names them ──────────────────────────── */
const FAMILIES = [
  { name: '--font-sans', sample: 'Ask me anything. 무엇이든 물어보세요.', role: 'everything set as text: titles, body, controls' },
  { name: '--font-mono', sample: 'MAY 2026 · 145.0 · k-means', role: 'labels, meta, numbers that line up, code' },
  { name: '--font-noto', sample: '이재홍', role: 'the Korean name on the CV. Korean elsewhere falls through --font-sans to the system’s Korean face' },
];

export function Families() {
  const [t, setT] = useState(null);
  useEffect(() => setT(readTokens()), []);
  if (!t) return null;
  return (
    <div className="ds-tokens sb-unstyled">
      {FAMILIES.map((f) => (
        <div className="ds-family-row" key={f.name}>
          <span>
            <code className="ds-token-name">{f.name}</code>
            <span className="ds-note ds-block">{t.light[f.name]}</span>
          </span>
          <span className="ds-token-role">{f.role}</span>
          <span className="ds-family-sample" style={{ fontFamily: `var(${f.name})` }}>{f.sample}</span>
        </div>
      ))}
    </div>
  );
}

/* ── a few tokens and their values, as a list ───────────────────────────── */
export function Values({ rows }) {
  const [t, setT] = useState(null);
  useEffect(() => setT(readTokens()), []);
  if (!t) return null;
  return (
    <div className="ds-tokens sb-unstyled">
      {rows.map(([name, role]) => (
        <div className="ds-fixed-row" key={name}>
          <code className="ds-token-name">{name}</code>
          <span className="ds-token-role">{role}</span>
          <code className="ds-note">{t.light[name] ?? 'not found'}</code>
        </div>
      ))}
    </div>
  );
}

/* ── the ladders hold: every display size on its line, every step in order ─ */
export function LadderCheck() {
  const rows = useFluid();
  const [t, setT] = useState(null);
  useEffect(() => setT(readTokens()), []);
  if (!rows || !t) return null;
  const problems = [];
  // on the line: the minimum at 360 (or the row's own start), the maximum at 1440
  for (const r of rows) {
    if (!r.c) {
      problems.push(`${r.name} is not a clamp() line`);
      continue;
    }
    const start = r.start ?? 360;
    if (Math.abs(r.c.line(start) - r.c.min) > 0.15 || Math.abs(r.c.line(1440) - r.c.max) > 0.15) {
      problems.push(`${r.name} is off its line (${r.c.line(start).toFixed(1)}px at ${start}, ${r.c.line(1440).toFixed(1)}px at 1440)`);
    }
  }
  // in order at every width: d1 > h1 > h2 > h3 > h4
  const ladder = rows.filter((r) => r.from === 'token' && r.c);
  for (let w = 360; w <= 1440; w += 40) {
    for (let i = 1; i < ladder.length; i++) {
      if (ladder[i].c.at(w) >= ladder[i - 1].c.at(w)) {
        problems.push(`${ladder[i].name} reaches ${ladder[i - 1].name} at ${w}px`);
        break;
      }
    }
  }
  // the fixed body ladder, largest first
  const body = ['--text-body-lg', '--text-body-md', '--text-body-sm', '--text-caption'].map((n) => [n, parseFloat(t.light[n])]);
  for (let i = 1; i < body.length; i++) {
    if (!(body[i][1] < body[i - 1][1])) problems.push(`${body[i][0]} is not smaller than ${body[i - 1][0]}`);
  }
  const unique = [...new Set(problems)];
  return (
    <p className="ds-check sb-unstyled">
      {unique.length === 0
        ? `All ${ladder.length} display steps sit on their lines and keep their order at every width from 360 to 1440; the post's own sizes sit on theirs (the body flat to 640 by design); the body ladder steps down.`
        : `Off the ladder: ${unique.join('; ')}.`}
    </p>
  );
}
