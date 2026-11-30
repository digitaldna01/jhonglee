import { useCallback, useSyncExternalStore } from 'react';

/* Theme lives on <html data-theme="light|dark">, persisted as `pf-theme`.
   index.html applies it before first paint; this hook reads and toggles it.
   Without a stored choice the theme follows the OS setting, live. Choosing
   the other theme stores it; choosing the OS's own theme forgets the choice,
   so the page follows the OS again — no third "system" state to show (the
   same rule as VueUse's useDark, which VitePress sites use). */

const STORAGE_KEY = 'pf-theme';
const listeners = new Set();

function storedChoice() {
  try { const t = localStorage.getItem(STORAGE_KEY); return t === 'light' || t === 'dark' ? t : null; } catch { return null; }
}

/* Switch every token at once. Transitions are held off for the switch itself
   (index.css, [data-theme-switching]): otherwise the ground changes in a frame
   while links and buttons fade over 150–250ms — light-theme ink on a dark
   ground for a moment. They come back two frames later, for hover. */
function applyTheme(next) {
  const root = document.documentElement;
  root.setAttribute('data-theme-switching', '');
  root.setAttribute('data-theme', next);
  requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute('data-theme-switching')));
  listeners.forEach((l) => l());
}

// while the visitor hasn't chosen, track OS theme changes as they happen
if (typeof window !== 'undefined' && window.matchMedia) {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (storedChoice()) return;
    applyTheme(e.matches ? 'dark' : 'light');
  });
}

function readTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const osTheme = () => (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

export function setTheme(next) {
  try {
    if (next === osTheme()) localStorage.removeItem(STORAGE_KEY); // the OS's own: follow it again
    else localStorage.setItem(STORAGE_KEY, next);
  } catch { /* private mode */ }
  applyTheme(next);
}

export default function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => 'light');
  const toggle = useCallback(() => setTheme(readTheme() === 'dark' ? 'light' : 'dark'), []);
  return { theme, toggle };
}
