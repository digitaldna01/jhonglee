import { useEffect, useState } from 'react';
import { contrast, readTokens, resolve } from './tokens';
import { apca, deltaE, toOklch } from './oklch';
import { ADOPTED, BLUE, CANDIDATES, beforeSet, resolveCandidate } from './scales';
import './blocks.css';

const THEMES = ['light', 'dark'];
const ROLE_ORDER = ['ground', 'ground-low', 'plate', 'mat', 'fg-1', 'fg-2', 'fg-3', 'fg-4', 'accent', 'accent-hover', 'accent-fill', 'accent-fill-hover'];
const fixed = (n, d = 1) => n.toFixed(d);

function useTokens() {
  const [t, setT] = useState(null);
  useEffect(() => setT(readTokens()), []);
  return t;
}

/* ── the shipped palette agrees with its parameters ──────────────────────── */
export function PaletteCheck() {
  const t = useTokens();
  if (!t) return null;
  const want = { ...BLUE, ...CANDIDATES[ADOPTED].grey };
  const rows = Object.entries(want)
    .filter(([name]) => name !== 'white')
    .map(([name, s]) => ({ name, want: s.hex, css: t.light[`--${name}`] ?? null }));
  const off = rows.filter((r) => r.css !== r.want);
  return (
    <p className="ds-check sb-unstyled">
      {off.length === 0
        ? `src/index.css holds all ${rows.length} palette steps, each equal to the value its parameters give.`
        : `Out of step with src/index.css: ${off.map((r) => `--${r.name} is ${r.css ?? 'missing'}, parameters give ${r.want}`).join('; ')}.`}
    </p>
  );
}

/* ── which step each role points at, read from src/index.css ─────────────── */
export function RoleSteps() {
  const t = useTokens();
  if (!t) return null;
  const step = (theme, role) => {
    const raw = t[theme][`--${role}`] ?? '';
    const m = raw.match(/var\(--((?:blue|grey)-\d+)\)/);
    return { step: m ? m[1] : raw, hex: resolve(t[theme], `--${role}`) };
  };
  return (
    <div className="ds-tokens sb-unstyled">
      <div className="ds-steps-head">
        <span>Role</span>
        <span>Light</span>
        <span>Dark</span>
      </div>
      {ROLE_ORDER.map((role) => (
        <div className="ds-steps-row" key={role}>
          <code className="ds-token-name">--{role}</code>
          {THEMES.map((theme) => {
            const s = step(theme, role);
            return (
              <span className="ds-cell" key={theme}>
                <i className="ds-dot" style={{ background: s.hex }} />
                <code>{s.step}</code>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ── where every value sits on the lightness axis ───────────────────────── */
export function LightnessMap() {
  const before = { light: beforeSet('light'), dark: beforeSet('dark') };
  const uniq = (theme, roles) => [...new Map(roles.map((r) => [before[theme][r].hex, r])).entries()];
  const rows = [
    { label: 'blues before', dots: [...new Map(THEMES.flatMap((th) => ['accent', 'accent-hover', 'accent-fill', 'accent-fill-hover'].map((r) => [before[th][r].hex, `${th} ${r}`]))).entries()] },
    { label: 'blue scale', dots: Object.entries(BLUE).map(([n, s]) => [s.hex, n]), scale: true },
    { label: 'greys before · light', dots: uniq('light', ['ground', 'ground-low', 'plate', 'fg-1', 'fg-2', 'fg-3', 'fg-4']) },
    { label: 'greys before · dark', dots: uniq('dark', ['ground', 'plate', 'mat', 'fg-1', 'fg-2', 'fg-3', 'fg-4']) },
    ...Object.keys(CANDIDATES).map((k) => ({
      label: `grey ${k}${k === ADOPTED ? ' (adopted)' : ''}`,
      dots: Object.entries(CANDIDATES[k].grey).map(([n, s]) => [s.hex, n]),
      scale: true,
    })),
  ];
  const W = 1000;
  const x = (L) => 20 + (L / 100) * (W - 40);
  return (
    <div className="ds-lmap sb-unstyled">
      {rows.map((row) => {
        const pts = row.dots.map(([hex, name]) => ({ hex, name, L: toOklch(hex).L })).sort((a, b) => a.L - b.L);
        return (
          <div className="ds-lmap-row" key={row.label}>
            <span className="ds-lmap-label">{row.label}</span>
            <svg viewBox={`0 0 ${W} 44`} className="ds-lmap-axis" role="img" aria-label={`${row.label}: lightness of each value`}>
              <line x1={x(0)} x2={x(100)} y1="30" y2="30" stroke="var(--line)" />
              {[0, 20, 40, 60, 80, 100].map((tick) => (
                <text key={tick} x={x(tick)} y="43" textAnchor="middle" className="ds-lmap-tick">{tick}</text>
              ))}
              {pts.map((p, i) => (
                <g key={p.name}>
                  {i > 0 && (
                    <text x={(x(p.L) + x(pts[i - 1].L)) / 2} y="12" textAnchor="middle" className="ds-lmap-gap">
                      {fixed(p.L - pts[i - 1].L)}
                    </text>
                  )}
                  <circle cx={x(p.L)} cy="30" r={row.scale ? 6 : 7} fill={p.hex} stroke="var(--fg-3)" strokeWidth="1">
                    <title>{`${p.name} ${p.hex} — L ${fixed(p.L)}`}</title>
                  </circle>
                </g>
              ))}
            </svg>
          </div>
        );
      })}
      <p className="ds-note">Numbers above the axis are the gaps between neighbours, in OKLCH L. Hover a dot for its name.</p>
    </div>
  );
}

/* ── a scale as a strip of swatches ─────────────────────────────────────── */
export function Scale({ which }) {
  const steps = which === 'blue' ? BLUE : CANDIDATES[which].grey;
  return (
    <div className="ds-scale sb-unstyled">
      {Object.entries(steps).map(([name, s]) => (
        <div className="ds-scale-step" key={name}>
          <div className="ds-scale-chip" style={{ background: s.hex }} />
          <code>{name.replace(/^(blue|grey)-/, '')}</code>
          <code className="ds-note">{s.hex}</code>
          <span className="ds-note">L {fixed(s.L)}</span>
          <span className="ds-note">C {s.C.toFixed(3)}</span>
        </div>
      ))}
    </div>
  );
}

/* ── each role: before, A, B — with WCAG 2 and APCA on its ground ────────── */
const TEXT_ROLES = ['fg-1', 'fg-2', 'fg-3', 'fg-4', 'accent', 'accent-hover'];
const FILL_ROLES = ['accent-fill', 'accent-fill-hover'];

function Measure({ set, role, base }) {
  const v = set[role];
  const isFill = FILL_ROLES.includes(role);
  const fg = isFill ? '#ffffff' : v.hex;
  const bg = isFill ? v.hex : set.ground.hex;
  const moved = base && deltaE(base[role].hex, v.hex);
  return (
    <div className="ds-measure">
      <div className="ds-swatch" style={{ background: bg }}>
        <span style={{ color: fg }}>Aa</span>
      </div>
      <div className="ds-cell-text">
        <code>{v.hex}</code>
        <span className="ds-ratio">
          {fixed(contrast(fg, bg), 2)}:1 · Lc {fixed(apca(fg, bg), 0)}
        </span>
        <span className="ds-note">
          {v.step}
          {moved > 0.05 && ` · ΔE ${fixed(moved)}`}
        </span>
      </div>
    </div>
  );
}

const label = (k) => `${CANDIDATES[k].label}${k === ADOPTED ? ' · adopted' : ''}`;

export function RoleCompare() {
  return THEMES.map((theme) => {
    const sets = [beforeSet(theme), resolveCandidate('A', theme), resolveCandidate('B', theme)];
    return (
      <div className="ds-compare sb-unstyled" key={theme}>
        <div className="ds-compare-head">
          <span>{theme}</span>
          <span>before</span>
          <span>{label('A')}</span>
          <span>{label('B')}</span>
        </div>
        {[...TEXT_ROLES, ...FILL_ROLES].map((role) => (
          <div className="ds-compare-row" key={role}>
            <code className="ds-token-name">--{role}</code>
            {sets.map((set, i) => (
              <Measure key={i} set={set} role={role} base={i ? sets[0] : null} />
            ))}
          </div>
        ))}
      </div>
    );
  });
}

/* ── the same small page, drawn with each set of values ─────────────────── */
function Specimen({ set, line }) {
  const c = (r) => set[r].hex;
  return (
    <div className="ds-spec" style={{ background: c('ground') }}>
      <p className="ds-spec-eyebrow" style={{ color: c('fg-3') }}>
        — 01 <span style={{ color: c('fg-4') }}>/</span> POST
      </p>
      <p className="ds-spec-title" style={{ color: c('fg-1') }}>Smart Factory Dashboard</p>
      <p className="ds-spec-body" style={{ color: c('fg-2') }}>
        A design-system prompt became a working dashboard in an afternoon, and the{' '}
        <a style={{ color: c('accent'), textDecorationColor: c('accent') }}>handoff notes</a> are in the post.
      </p>
      <p className="ds-spec-meta" style={{ color: c('fg-3') }}>
        May 2026 <span style={{ color: c('fg-4') }}>·</span> 8 min read <span style={{ color: c('fg-4') }}>·</span> Claude Code
      </p>
      <div className="ds-spec-card" style={{ background: c('mat'), borderColor: line }}>
        <div className="ds-spec-bar" style={{ background: c('plate'), borderColor: line, color: c('fg-2') }}>
          <span>k-means · lloyd</span>
          <span style={{ color: c('fg-3') }}>
            cost <b style={{ color: c('accent') }}>145.0</b>
          </span>
        </div>
        <div className="ds-spec-controls">
          <span className="ds-spec-btn" style={{ border: `1px solid ${c('accent')}`, color: c('accent') }}>▸ Step</span>
          <span className="ds-spec-btn" style={{ background: c('accent-fill'), color: '#fff' }}>▸▸ Run</span>
          <span className="ds-spec-btn" style={{ background: c('accent-fill-hover'), color: '#fff' }}>hover</span>
        </div>
      </div>
      <div className="ds-spec-low" style={{ background: c('ground-low') }}>
        <span className="ds-spec-tile" style={{ background: c('mat'), borderColor: line }} />
        <span className="ds-spec-tile" style={{ background: c('mat'), borderColor: line }} />
        <span style={{ color: c('fg-3') }}>WORK ground</span>
      </div>
    </div>
  );
}

export function Specimens() {
  return (
    <div className="ds-specs sb-unstyled">
      {THEMES.map((theme) => {
        const line = beforeSet(theme).line.hex;
        return [
          ['before', beforeSet(theme)],
          [label('A'), resolveCandidate('A', theme)],
          [label('B'), resolveCandidate('B', theme)],
        ].map(([name, set]) => (
          <figure className="ds-spec-fig" key={theme + name}>
            <Specimen set={set} line={line} />
            <figcaption className="ds-note">
              {theme} · {name}
            </figcaption>
          </figure>
        ));
      })}
    </div>
  );
}
