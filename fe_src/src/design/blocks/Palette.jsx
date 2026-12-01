import { useEffect, useState } from 'react';
import { readTokens, resolve } from './tokens';
import { BLUE, GREY } from './scales';
import './blocks.css';

const THEMES = ['light', 'dark'];
const ROLE_ORDER = ['ground', 'ground-low', 'plate', 'mat', 'paper', 'frame', 'fg-1', 'fg-2', 'fg-3', 'fg-4', 'placeholder', 'accent', 'accent-hover', 'accent-fill', 'accent-fill-hover'];

function useTokens() {
  const [t, setT] = useState(null);
  useEffect(() => setT(readTokens()), []);
  return t;
}

/* src/index.css holds every step at the value its parameters (scales.js) give */
export function PaletteCheck() {
  const t = useTokens();
  if (!t) return null;
  const rows = Object.entries({ ...BLUE, ...GREY })
    .filter(([name]) => name !== 'white')
    .map(([name, s]) => ({ name, want: s.hex, css: t.light[`--${name}`] ?? null }));
  const off = rows.filter((r) => r.css !== r.want);
  return (
    <p className="ds-check sb-unstyled">
      {off.length === 0
        ? `src/index.css holds all ${rows.length} steps, each at the value its parameters give.`
        : `Out of step with src/index.css: ${off.map((r) => `--${r.name} is ${r.css ?? 'missing'}, parameters give ${r.want}`).join('; ')}.`}
    </p>
  );
}

/* which step each role points at, read from src/index.css */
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

/* a scale as a strip of swatches */
export function Scale({ which }) {
  const steps = which === 'blue' ? BLUE : GREY;
  return (
    <div className="ds-scale sb-unstyled">
      {Object.entries(steps).map(([name, s]) => (
        <div className="ds-scale-step" key={name}>
          <div className="ds-scale-chip" style={{ background: s.hex }} />
          <code>{name.replace(/^(blue|grey)-/, '')}</code>
          <code className="ds-note">{s.hex}</code>
          <span className="ds-note">L {s.L.toFixed(1)}</span>
          <span className="ds-note">C {s.C.toFixed(3)}</span>
        </div>
      ))}
    </div>
  );
}
