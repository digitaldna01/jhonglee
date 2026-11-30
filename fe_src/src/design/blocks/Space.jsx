import { useEffect, useState } from 'react';
import { parseClamp, readTokens } from './tokens';
import './blocks.css';

/* Tailwind's spacing steps: n × 4px, half steps up to 16 */
const STEPS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 10, 12, 14, 16, 20, 24];

export function SpaceLadder() {
  return (
    <div className="ds-tokens sb-unstyled">
      {STEPS.map((n) => (
        <div className="ds-space-row" key={n}>
          <code className="ds-token-name">{n * 4}px</code>
          <code className="ds-note">p-{n}</code>
          <span className="ds-space-bar" style={{ width: n * 4 }} />
        </div>
      ))}
    </div>
  );
}

const LAYOUT = [
  ['--gutter', 'the chrome’s fixed gutter: navbar, CV, the chat thread'],
  ['--nav-h', 'the sticky navbar’s height: WORK’s toolbar sticks below it, the back link pins 12px under it'],
  ['--layout-margin', 'page side padding, flowing with the viewport'],
  ['--layout-gutter', 'gaps between grid columns'],
];

export function LayoutSpacing() {
  const [t, setT] = useState(null);
  useEffect(() => setT(readTokens()), []);
  if (!t) return null;
  return (
    <div className="ds-tokens sb-unstyled">
      {LAYOUT.map(([name, role]) => {
        const v = t.light[name];
        const c = parseClamp(v);
        return (
          <div className="ds-fixed-row" key={name}>
            <span>
              <code className="ds-token-name">{name}</code>
              <span className="ds-note ds-block">{v}</span>
            </span>
            <span className="ds-token-role">{role}</span>
            <code className="ds-note">{c ? `${c.at(390).toFixed(1)}px at 390 · ${c.at(1440).toFixed(1)}px at 1440` : v}</code>
          </div>
        );
      })}
    </div>
  );
}
