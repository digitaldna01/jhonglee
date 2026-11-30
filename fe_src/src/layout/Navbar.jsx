import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../components/Icon';
import useTheme from '../hooks/useTheme';
import '../styles/navbar.css';

const NAV = [
  { label: 'CV', path: '/cv' },
  { label: 'WORK', path: '/work' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();

  // a post page belongs to WORK, so the underline stays there
  const isActive = (path) =>
    pathname === path || (path === '/work' && pathname.startsWith('/posts/'));

  return (
    <nav className={`site-nav${open ? ' open' : ''}`} aria-label="Main">
      <div className="site-nav-bar">
        <Link
          to="/"
          className="wordmark"
          onClick={() => {
            setOpen(false);
            // already home → the landing listens and resets its chat session
            if (pathname === '/') window.dispatchEvent(new Event('jhl:home'));
          }}
        >
          JHL<span className="dot">.</span>
          <span className="home"><span>ask me anything</span></span>
        </Link>

        <div className="site-nav-right">
          <ul className="nav-links">
            {NAV.map(({ label, path }) => (
              <li key={path}>
                <Link to={path} className={`nav-link${isActive(path) ? ' active' : ''}`}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="theme-toggle"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            <Icon name={theme === 'dark' ? 'moon' : 'sun'} size={16} />
          </button>

          <button
            type="button"
            className={`nav-burger${open ? ' open' : ''}`}
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            <Icon name={open ? 'close' : 'menu'} size={24} />
          </button>
        </div>
      </div>

      <div className={`nav-drawer${open ? ' open' : ''}`}>
        <ul>
          {NAV.map(({ label, path }) => (
            <li key={path}>
              <Link
                to={path}
                className={`drawer-link${isActive(path) ? ' active' : ''}`}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
