import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import Chip from './Chip';
import Label from './Label';

/* The Chip page (src/design/components/Chip.mdx) shows these together. */
export default {
  title: 'Components/Demo/Chip',
  component: Chip,
  tags: ['!dev'],
  args: { children: '20', selected: true, disabled: false, className: 'font-mono tabular-nums' },
  argTypes: {
    children: { control: 'text', description: 'The value or query, as the reader would type it.', table: { type: { summary: 'node' } } },
    selected: {
      control: 'boolean',
      description: 'For presets: marks the one in force and sets `aria-pressed`. Leave it out for examples, which nothing keeps selected.',
      table: { type: { summary: 'boolean | undefined' } },
    },
    disabled: { control: 'boolean', description: 'Faded to 40% (no data yet, or busy).', table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } } },
    className: { control: 'text', description: '`font-mono tabular-nums` for numbers, so a row of them lines up.', table: { type: { summary: 'string' } } },
    onClick: { control: false, description: 'Any other `<button>` prop passes through.', table: { type: { summary: 'function' } } },
  },
};

export const Playground = {
  render: function Render(args) {
    const [{ selected }, update] = useArgs();
    return <Chip {...args} onClick={() => update({ selected: !selected })} />;
  },
};

/* preset values: the one in force is marked (SVD's rank presets) */
export const Presets = {
  render: function Render() {
    const [k, setK] = useState(20);
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <Label>try</Label>
        {[1, 5, 20, 50, 100].map((p) => (
          <Chip key={p} selected={p === k} onClick={() => setK(p)} className="font-mono tabular-nums">
            {p}
          </Chip>
        ))}
      </div>
    );
  },
};

/* example queries: a press runs one, nothing stays selected (LSA search) */
export const Examples = {
  render: () => (
    <div className="flex flex-wrap items-center gap-1.5">
      <Label>try</Label>
      {['space shuttle launch', 'car engine trouble', 'the goalie made a great save'].map((q) => (
        <Chip key={q}>{q}</Chip>
      ))}
    </div>
  ),
};

export const States = {
  render: () => (
    <div className="inline-grid grid-cols-[repeat(3,max-content)] items-center gap-x-4 gap-y-3">
      <Label>rest</Label>
      <Chip className="font-mono tabular-nums">5</Chip>
      <Chip>an example</Chip>
      <Label>selected</Label>
      <Chip selected className="font-mono tabular-nums">20</Chip>
      <span />
      <Label>disabled</Label>
      <Chip disabled className="font-mono tabular-nums">5</Chip>
      <Chip disabled>an example</Chip>
    </div>
  ),
};
