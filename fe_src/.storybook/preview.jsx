import { MemoryRouter } from 'react-router-dom';
import '../src/index.css';
import ThemedDocs from './ThemedDocs';

/* Theme works as on the site: data-theme on <html> switches every token in
   src/index.css. The toolbar sets it; the canvas background is the site's own
   ground, so Storybook's backgrounds tool is off. */
const withTheme = (Story, { globals }) => {
  document.documentElement.setAttribute('data-theme', globals.theme ?? 'light');
  return <Story />;
};

/* Components that use <Link> or useLocation need a router. A story picks the
   current path with `parameters: { route: '/work' }` (e.g. the active nav link). */
const withRouter = (Story, { parameters }) => (
  <MemoryRouter initialEntries={[parameters.route ?? '/']}>
    <Story />
  </MemoryRouter>
);

export default {
  globalTypes: {
    theme: {
      description: 'Site theme — data-theme on <html>, as on jhonglee.com',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [withTheme, withRouter],
  parameters: {
    // the sidebar reads like the system: the idea, then the values, then the parts
    options: {
      storySort: {
        order: [
          'Introduction',
          'Foundations',
          ['Colour', 'Palette', 'Type', 'Space', 'Shape', 'Motion', 'Icons'],
          'Components',
          ['Demo', ['Overview', 'Frame', 'Button', 'Segmented', 'Stepper', 'Chip'], 'BackLink', 'Navbar', 'PostCard', 'Landing', ['Intro', 'MapLayer', 'Dock', 'ChatThread', '*'], '*'],
          '*',
        ],
      },
    },
    docs: { container: ThemedDocs },
    backgrounds: { disable: true },
    viewport: {
      // the two widths every layout is checked at (CLAUDE.md: phones at 390)
      options: {
        phone: { name: 'Phone 390', styles: { width: '390px', height: '844px' }, type: 'mobile' },
        desktop: { name: 'Desktop 1440', styles: { width: '1440px', height: '900px' }, type: 'desktop' },
      },
    },
  },
};
