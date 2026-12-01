import Dock from './Dock';
import '../../styles/landing.css';

/* The Dock page (src/design/components/landing/Dock.mdx) shows these together.
   On the landing the dock is fixed to the viewport; each story's box is
   transformed, so it becomes the dock's containing block and the dock sits
   inside the canvas. */
export default {
  title: 'Components/Landing/Dock',
  component: Dock,
  tags: ['!dev'],
  args: { inChat: false, busy: false, readOnly: false, note: 'read only' },
  argTypes: {
    inChat: { control: 'boolean', description: 'In a conversation: the seeds go, the composer stays at the foot.', table: { type: { summary: 'boolean' } } },
    busy: { control: 'boolean', description: 'An answer is on its way: the send button spins and takes no press.', table: { type: { summary: 'boolean' } } },
    onAsk: { control: false, description: 'Called with the question — a seed’s, or what was typed.', table: { type: { summary: '(question) => void' } } },
    inputRef: { control: false, description: 'The textarea, for the page to focus (“ask below”).', table: { type: { summary: 'ref' } } },
    readOnly: { control: 'boolean', description: 'Someone else’s conversation: a sentence and a way to start your own, in the composer’s box.', table: { type: { summary: 'boolean' } } },
    note: { control: 'text', description: 'The sentence a read-only dock shows.', table: { type: { summary: 'string' }, defaultValue: { summary: 'read only' } } },
  },
};

const Stage = ({ children, height = 150 }) => (
  <div className="relative w-full overflow-hidden rounded-lg bg-[var(--ground)]" style={{ height, transform: 'translateZ(0)' }}>
    {children}
  </div>
);

export const Playground = {
  render: (args) => (
    <Stage>
      <Dock {...args} onAsk={() => {}} />
    </Stage>
  ),
};

/* the map: three seeds over the composer */
export const OnTheMap = { name: 'On the map', render: () => <Stage><Dock onAsk={() => {}} /></Stage> };

/* in a conversation, waiting for the answer */
export const Answering = { render: () => <Stage height={90}><Dock inChat busy onAsk={() => {}} /></Stage> };

/* someone else's conversation, opened from a link */
export const ReadOnly = {
  name: 'Read only',
  render: () => (
    <Stage height={90}>
      <Dock inChat readOnly note="a shared conversation · read only" onAsk={() => {}} />
    </Stage>
  ),
};
