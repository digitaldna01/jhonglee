import { sourceCounts } from './usage';
import './blocks.css';

/* One line saying a ladder holds across the site's source — or the list of
   places that leave it, file:line first. */
export default function Check({ run, what, pass = 'sit on the ladder' }) {
  const { checked, off } = run();
  if (off.length === 0) {
    return (
      <p className="ds-check sb-unstyled">
        {`All ${checked} ${what} in the site's ${sourceCounts.css} CSS and ${sourceCounts.jsx} JSX files ${pass}.`}
      </p>
    );
  }
  return (
    <div className="ds-check sb-unstyled">
      {`Off the ladder (${off.length}):`}
      <ul className="ds-offenders">
        {off.map((o) => (
          <li key={o}>
            <code>{o}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}
