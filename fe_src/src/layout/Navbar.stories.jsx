import { useEffect, useRef } from 'react';
import Navbar from './Navbar';

/* The Navbar page (src/design/components/Navbar.mdx) shows these together.
   The phone layout reads the viewport (navbar.css, below 720px) and the docs
   window can be wider, so the phone stories apply that rule's own
   declarations inside their box — rendered inline, they keep the theme. */
export default {
  title: 'Components/Navbar',
  component: Navbar,
  tags: ['!dev'],
  parameters: { route: '/work', layout: 'fullscreen' },
};

const PHONE = `
.sb-phone .nav-links { display: none; }
.sb-phone .nav-burger { display: flex; }
.sb-phone .nav-drawer { display: block; }
`;
const HINT = '.sb-hint .wordmark .home { opacity: 1; } .sb-hint .wordmark .home > span { animation: none; }';

const Box = ({ className = '', width, children }) => (
  <div className={className} style={{ maxWidth: width, border: '1px solid var(--line)', borderRadius: 8, overflow: 'hidden' }}>
    {children}
  </div>
);

/* WORK's page: the underline marks where you are */
export const Desktop = {
  render: () => (
    <Box>
      <Navbar />
    </Box>
  ),
};

/* a post belongs to WORK, so the underline stays on WORK */
export const OnAPost = {
  name: 'On a post',
  parameters: { route: '/posts/kmeansVisualizer' },
  render: () => (
    <Box>
      <Navbar />
    </Box>
  ),
};

/* the wordmark's hint, as it stands once typed out (it types itself on hover or focus) */
export const Hint = {
  render: () => (
    <Box className="sb-hint">
      <style>{HINT}</style>
      <Navbar />
    </Box>
  ),
};

export const Phone = {
  render: () => (
    <Box className="sb-phone" width={390}>
      <style>{PHONE}</style>
      <Navbar />
    </Box>
  ),
};

/* the phone menu, opened */
function Opened() {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.querySelector('.nav-burger')?.click();
  }, []);
  return (
    <div ref={ref}>
      <Box className="sb-phone" width={390}>
        <style>{PHONE}</style>
        <Navbar />
      </Box>
    </div>
  );
}
export const PhoneOpen = { name: 'Phone, menu open', render: () => <Opened /> };
