import { useEffect, useState } from 'react';
import { contrast, hex, over, readTokens, resolve, rgba } from './tokens';
import { apca } from './oklch';
import './blocks.css';

/* A table of colour tokens, light and dark side by side, each value and
 * contrast (WCAG 2 ratio and APCA Lc) computed from src/index.css when the
 * page opens.
 *
 * rows: [{ token, role, kind, on?, text? }]
 *   kind  text   "Aa" in the token's colour on `on` (default --ground)
 *         fill   the token as a field; `text` names the token written on it
 *         ground a surface, outlined so white on white still shows
 *         line   a 1px rule on `on`
 *         tint   a translucent wash over `on`
 */
export function TokenTable({ rows }) {
  const [tokens, setTokens] = useState(null);
  useEffect(() => setTokens(readTokens()), []);
  if (!tokens) return null;
  return (
    <div className="ds-tokens sb-unstyled">
      <div className="ds-tokens-head">
        <span>Token</span>
        <span>Role</span>
        <span>Light</span>
        <span>Dark</span>
      </div>
      {rows.map((row) => (
        <div className="ds-tokens-row" key={row.token}>
          <code className="ds-token-name">{row.token}</code>
          <span className="ds-token-role">{row.role}</span>
          <Cell row={row} theme={tokens.light} />
          <Cell row={row} theme={tokens.dark} />
        </div>
      ))}
    </div>
  );
}

const grade = (r) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large' : 'under 3:1');

function Cell({ row, theme }) {
  const get = (name) => resolve(theme, name);
  const value = get(row.token);
  if (!value) return <span className="ds-cell ds-missing">not set</span>;
  const ground = get(row.on ?? '--ground');
  const translucent = rgba(value)[3] < 1;
  const shown = translucent ? hex(over(value, ground)) : hex(rgba(value));

  let swatch;
  let ratio = null;
  let lc = null;
  if (row.kind === 'text') {
    swatch = (
      <div className="ds-swatch" style={{ background: ground }}>
        <span style={{ color: value }}>Aa</span>
      </div>
    );
    ratio = contrast(value, ground);
    lc = apca(value, ground);
  } else if (row.kind === 'fill') {
    const ink = row.text ? get(row.text) : null;
    swatch = (
      <div className="ds-swatch" style={{ background: value }}>
        {ink && <span style={{ color: ink }}>Aa</span>}
      </div>
    );
    if (ink) {
      ratio = contrast(ink, value);
      lc = apca(ink, value);
    }
  } else if (row.kind === 'line') {
    swatch = (
      <div className="ds-swatch" style={{ background: ground }}>
        <i className="ds-rule" style={{ background: value }} />
      </div>
    );
  } else if (row.kind === 'tint') {
    swatch = (
      <div className="ds-swatch" style={{ background: ground }}>
        <i className="ds-wash" style={{ background: value }} />
      </div>
    );
  } else {
    swatch = <div className="ds-swatch" style={{ background: value }} />;
  }

  return (
    <div className="ds-cell">
      {swatch}
      <div className="ds-cell-text">
        <code>{shown}</code>
        {translucent && <span className="ds-note">{value} over {row.on ?? '--ground'}</span>}
        {ratio != null && (
          <span className="ds-ratio">
            {ratio.toFixed(2)}:1 <span className="ds-note">{grade(ratio)}</span> · Lc {lc.toFixed(0)}
          </span>
        )}
      </div>
    </div>
  );
}
