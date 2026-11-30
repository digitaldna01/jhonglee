import { useEffect, useState } from 'react';
import { readTokens } from './tokens';
import './blocks.css';

const DURATIONS = [
  ['--dur-fast', 'colour and opacity feedback: links, buttons, the lightbox opening'],
  ['--dur-base', 'small moves: an underline growing, borders, chips, a card’s details'],
  ['--dur-slow', 'panels and lifts: a card rising, thumbnails, the mobile menu'],
  ['--dur-slower', 'large entrances: a chat message arriving, the map sliding up'],
];

/* each step moves the same dot the same distance, so the steps can be felt */
export function Durations() {
  const [t, setT] = useState(null);
  const [on, setOn] = useState(false);
  useEffect(() => setT(readTokens()), []);
  if (!t) return null;
  return (
    <div className="ds-tokens sb-unstyled">
      <button type="button" className="ds-play" onClick={() => setOn((v) => !v)}>
        {on ? '◀ back' : '▶ play'}
      </button>
      {DURATIONS.map(([name, role]) => (
        <div className="ds-motion-row" key={name}>
          <span>
            <code className="ds-token-name">{name}</code>
            <span className="ds-note ds-block">{t.light[name]}</span>
          </span>
          <span className="ds-token-role">{role}</span>
          <span className="ds-track">
            <i
              className="ds-dot-move"
              style={{
                transform: on ? 'translateX(196px)' : 'none',
                transition: `transform ${t.light[name]} ${t.light['--ease-out']}`,
              }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}

/* the one easing, drawn from its own numbers */
export function EasingCurve() {
  const [t, setT] = useState(null);
  useEffect(() => setT(readTokens()), []);
  if (!t) return null;
  const value = t.light['--ease-out'] ?? '';
  const [x1, y1, x2, y2] = (value.match(/[\d.]+/g) ?? []).map(Number);
  const S = 160;
  const P = (x, y) => `${10 + x * S},${10 + (1 - y) * S}`;
  return (
    <div className="ds-curve sb-unstyled">
      <svg viewBox={`0 0 ${S + 20} ${S + 20}`} role="img" aria-label={`The site's easing curve, ${value}`}>
        <rect x="10" y="10" width={S} height={S} fill="none" stroke="var(--line)" />
        <line x1="10" y1={S + 10} x2={S + 10} y2="10" stroke="var(--line)" strokeDasharray="3 3" />
        <path d={`M${P(0, 0)} C${P(x1, y1)} ${P(x2, y2)} ${P(1, 1)}`} fill="none" stroke="var(--accent)" strokeWidth="2" />
      </svg>
      <p className="ds-note">
        <code>--ease-out</code> {value} — fast out of the gate, settling gently. The dashed line is linear.
      </p>
    </div>
  );
}
