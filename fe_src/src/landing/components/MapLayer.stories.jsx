import { useRef } from 'react';
import useTheme from '../../hooks/useTheme';
import { PROJECTS } from '../data/corpus';
import { EDGES } from '../data/retrieval';
import MapLayer from './MapLayer';
import '../../styles/landing.css';

/* The MapLayer page (src/design/components/landing/MapLayer.mdx). The map is
   live: point at a node. It draws the bundled corpus (what the landing falls
   back to without the backend); the box is transformed so the fixed layer
   fills it instead of the window. No intro hangs over it here, so the map
   takes the whole box (introActive off) instead of the band below an intro. */
export default {
  title: 'Components/Landing/MapLayer',
  component: MapLayer,
  tags: ['!dev'],
};

function Live() {
  const { theme } = useTheme();
  const graphRef = useRef(null);
  return (
    <div className="relative w-full overflow-hidden rounded-lg bg-[var(--ground)]" style={{ height: 620, transform: 'translateZ(0)' }}>
      <MapLayer theme={theme} introActive={false} projects={PROJECTS} edges={EDGES} graphRef={graphRef} onHover={() => {}} onSelect={() => {}} />
    </div>
  );
}

export const Map = { render: () => <Live /> };
