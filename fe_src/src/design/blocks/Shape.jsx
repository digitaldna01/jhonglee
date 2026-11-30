import { useEffect, useState } from 'react';
import { readTokens, resolve } from './tokens';
import './blocks.css';

const RADII = [
  ['--radius-xs', 'rounded-xs', 'a focus outline drawn around inline text'],
  ['--radius-sm', 'rounded-sm', 'images and inline code in posts, the exhibit wall, a chat bubble’s tail'],
  ['--radius-md', 'rounded-md', 'small controls (segmented, stepper, buttons, inputs), code blocks, the focus ring'],
  ['--radius-lg', 'rounded-lg', 'demo canvases, highlighted code, form fields, the send button'],
  ['--radius-xl', 'rounded-xl', 'demo frames'],
  ['--radius-2xl', 'rounded-2xl', 'the chat composer and bubbles'],
  ['--radius-full', 'rounded-full', 'pills: seed and keyword chips, preset chips, admin buttons'],
];

export function RadiusLadder() {
  const [t, setT] = useState(null);
  useEffect(() => setT(readTokens()), []);
  if (!t) return null;
  return (
    <div className="ds-tokens sb-unstyled">
      {RADII.map(([name, cls, role]) => (
        <div className="ds-fixed-row" key={name}>
          <span>
            <code className="ds-token-name">{name}</code>
            <span className="ds-note ds-block">
              {t.light[name]} · class <code>{cls}</code>
            </span>
          </span>
          <span className="ds-token-role">{role}</span>
          <span className="ds-radius-chip" style={{ borderRadius: t.light[name] }} />
        </div>
      ))}
      <div className="ds-fixed-row">
        <span>
          <code className="ds-token-name">50%</code>
          <span className="ds-note ds-block">circles</span>
        </span>
        <span className="ds-token-role">dots, the theme toggle, the lightbox’s close button</span>
        <span className="ds-radius-chip is-square" style={{ borderRadius: '50%' }} />
      </div>
    </div>
  );
}

const ELEVATION = [
  ['--shadow-1', 'resting on the page: demo frames'],
  ['--shadow-2', 'floating above it: the composer, seed chips, the mobile menu'],
  ['--shadow-3', 'covering it: the lightbox’s image'],
  ['--ring', 'the focus ring a large control lights around itself'],
];

export function Elevation() {
  const [t, setT] = useState(null);
  useEffect(() => setT(readTokens()), []);
  if (!t) return null;
  return (
    <div className="ds-elevation sb-unstyled">
      {['light', 'dark'].map((theme) => (
        <div className="ds-elevation-ground" key={theme} style={{ background: resolve(t[theme], '--ground') }}>
          {ELEVATION.map(([name, role]) => (
            <figure className="ds-elevation-item" key={name}>
              <div
                className="ds-elevation-card"
                style={{ background: resolve(t[theme], '--plate'), boxShadow: resolve(t[theme], name) }}
              />
              <figcaption style={{ color: resolve(t[theme], '--fg-2') }}>
                <code style={{ color: resolve(t[theme], '--fg-1') }}>{name}</code> {role}
              </figcaption>
            </figure>
          ))}
        </div>
      ))}
    </div>
  );
}
