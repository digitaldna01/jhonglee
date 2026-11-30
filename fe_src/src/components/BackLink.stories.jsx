import BackLink from './BackLink';

/* The BackLink page (src/design/components/BackLink.mdx) shows these together. */
export default {
  title: 'Components/BackLink',
  component: BackLink,
  tags: ['!dev'],
  args: { children: 'back to work', to: '/work', inFlow: false },
  argTypes: {
    children: { control: 'text', description: 'Where it goes, lower case: “back to work”, “back to chat”, “back to map”.', table: { type: { summary: 'node' } } },
    to: { control: 'text', description: 'A route: it renders a link. Leave it out for a button that calls `onClick`.', table: { type: { summary: 'string' } } },
    onClick: { control: false, description: 'For the button form (leaving the chat for the map), or alongside `to`.', table: { type: { summary: 'function' } } },
    inFlow: {
      control: 'boolean',
      description: 'Below 1120px, sit in the page flow above the title instead of pinned — where the reading column or a wide block would reach under it.',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
  },
};

/* a page in miniature: a 60px navbar, and the link pinned 12px under it.
   The transform makes this box the link's containing block, so `fixed`
   stays inside the canvas. */
const Page = ({ children }) => (
  <div className="relative h-36 w-full overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--ground)]" style={{ transform: 'translateZ(0)' }}>
    <div className="flex h-[60px] items-center border-b border-[var(--line)] px-6 font-bold text-[var(--fg-1)]">JHL.</div>
    {children}
  </div>
);

export const Pinned = {
  render: (args) => (
    <Page>
      <BackLink {...args} />
    </Page>
  ),
};

/* below 1120px with inFlow: in the flow, 24px above the title. The real rule
   reads the viewport, and the docs window can be wider than 1120, so this box
   shows the narrow state by applying the rule's own two declarations
   (BackLink.css, @media (max-width: 1119px)). A separate frame would read a
   narrow viewport but miss the toolbar's theme. */
const NARROW = '.sb-narrow .back-link.in-flow { position: static; margin-bottom: 20px; }';

export const InFlow = {
  name: 'In flow',
  render: () => (
    <div className="sb-narrow max-w-[390px] rounded-lg border border-[var(--line)] bg-[var(--ground)] p-5">
      <style>{NARROW}</style>
      <BackLink to="/work" inFlow>
        back to work
      </BackLink>
      <p className="m-0 text-[length:var(--h3)] font-bold leading-tight text-[var(--fg-1)]">Interactive KMeans Clustering</p>
    </div>
  ),
};

/* the button form: no route, an onClick (the chat back to the map) */
export const AsButton = {
  name: 'As a button',
  render: () => (
    <Page>
      <BackLink onClick={() => {}}>back to map</BackLink>
    </Page>
  ),
};
