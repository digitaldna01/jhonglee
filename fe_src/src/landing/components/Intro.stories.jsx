import ContactCorner from './ContactCorner';
import Intro from './Intro';
import '../../styles/landing.css';

/* The Intro page (src/design/components/landing/Intro.mdx) shows the intro and
   the contact corner. Both are fixed to the viewport on the landing; each box
   here is transformed so they sit inside it. The intro hangs above the map's
   band — the box sets the band to nothing, so it hangs above the box's middle. */
export default {
  title: 'Components/Landing/Intro',
  component: Intro,
  tags: ['!dev'],
};

const Stage = ({ children, height = 260 }) => (
  <div
    className="relative w-full overflow-hidden rounded-lg bg-[var(--ground)]"
    style={{ height, transform: 'translateZ(0)', '--optical': '62%', '--band': '0px', '--band-gap': '0px' }}
  >
    {children}
  </div>
);

export const OnTheMap = {
  name: 'On the map',
  render: () => (
    <Stage>
      <Intro onAsk={() => {}} />
      <ContactCorner />
    </Stage>
  ),
};

/* a conversation has started: the intro has faded and risen away; the corner stays */
export const InAConversation = {
  name: 'In a conversation',
  render: () => (
    <Stage height={120}>
      <Intro gone onAsk={() => {}} />
      <ContactCorner />
    </Stage>
  ),
};
