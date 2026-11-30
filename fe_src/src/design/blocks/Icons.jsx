import Icon, { OnwardArrow } from '../../components/Icon';
import { PATHS } from '../../components/Icon/paths';
import './blocks.css';

/* what each icon means on the site — an icon says what the press does */
const MEANS = {
  play: 'one step (Step, Add tree), or play (Assemble)',
  skip: 'jump ahead — to the end (Run), or ten at once (Add 10)',
  pause: 'pause, while something plays',
  renew: 'new data',
  search: 'the chat composer',
  'arrow-up': 'send',
  'arrow-right': 'to an older post',
  'arrow-left': 'to a newer post',
  'arrow-up-right': 'a CV row that links out',
  'chevron-left': 'back (the back link), less (the stepper)',
  'chevron-right': 'more (the stepper)',
  'chevron-down': 'opens a choice (WORK’s selects)',
  sun: 'the light theme, in force',
  moon: 'the dark theme, in force',
  menu: 'the phone menu, closed',
  close: 'the phone menu open, the lightbox',
  grid: 'WORK as a grid',
  list: 'WORK as a list',
};

export function IconSet() {
  return (
    <div className="ds-icon-set sb-unstyled">
      {Object.keys(PATHS).map((name) => (
        <figure className="ds-icon-cell" key={name}>
          <span className="ds-icon-glyph">
            <Icon name={name} size={24} />
          </span>
          <figcaption>
            <code className="ds-token-name">{name}</code>
            <span className="ds-note ds-block">{MEANS[name] ?? ''}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

const SIZES = [
  [12, 'inside a line of small mono text — Newer, Older'],
  [14, 'beside button and label text — demo buttons, the back link, the stepper, a CV row’s link'],
  [16, 'a control of its own — search, send, the theme, grid / list, a select’s chevron'],
  [20, 'the lightbox’s close'],
  [24, 'the phone menu'],
];

export function IconSizes() {
  return (
    <div className="ds-tokens sb-unstyled">
      {SIZES.map(([size, role]) => (
        <div className="ds-fixed-row" key={size}>
          <code className="ds-token-name">{size}px</code>
          <span className="ds-token-role">{role}</span>
          <span className="ds-icon-row">
            <Icon name="play" size={size} />
            <Icon name="search" size={size} />
            <Icon name="arrow-right" size={size} />
            <Icon name="close" size={size} />
          </span>
        </div>
      ))}
    </div>
  );
}

/* the one drawing that isn't Carbon, beside the Carbon arrow it isn't */
export function Onward() {
  return (
    <div className="ds-onward sb-unstyled">
      <span className="ds-onward-cta">
        Read post <OnwardArrow />
      </span>
      <span className="ds-onward-row">
        K-Means Visualizer <OnwardArrow />
      </span>
      <span className="ds-note">
        the onward arrow · 24 wide, a 1.2px line — next to Carbon’s <Icon name="arrow-right" size={16} />
      </span>
    </div>
  );
}
