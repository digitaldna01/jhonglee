import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import Label from './Label';
import Stepper from './Stepper';

/* The Stepper page (src/design/components/Stepper.mdx) shows these together. */
export default {
  title: 'Components/Demo/Stepper',
  component: Stepper,
  tags: ['!dev'],
  args: { label: 'k', value: 3, min: 1, max: 12, step: 1, disabled: false },
  argTypes: {
    label: { control: 'text', description: 'The name shown before the box, and in the buttons’ names (“decrease k”).', table: { type: { summary: 'string' } } },
    value: { control: { type: 'number' }, description: 'The current number.', table: { type: { summary: 'number' } } },
    min: { control: { type: 'number' }, description: 'The lowest value; ‹ disables there.', table: { type: { summary: 'number' } } },
    max: { control: { type: 'number' }, description: 'The highest value; › disables there.', table: { type: { summary: 'number' } } },
    step: { control: { type: 'number' }, description: 'How far one press moves.', table: { type: { summary: 'number' }, defaultValue: { summary: '1' } } },
    onChange: { control: false, description: 'Called with the new value, already clamped to [min, max].', table: { type: { summary: '(value) => void' } } },
    disabled: { control: 'boolean', description: 'Disables both buttons.', table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } } },
  },
};

export const Playground = {
  render: function Render(args) {
    const [, update] = useArgs();
    return <Stepper {...args} onChange={(value) => update({ value })} />;
  },
};

/* a control row as k-means has it: two steppers side by side */
export const Default = {
  render: function Render() {
    const [k, setK] = useState(3);
    const [n, setN] = useState(300);
    return (
      <div className="flex flex-wrap items-center gap-4">
        <Stepper label="k" value={k} min={1} max={12} onChange={setK} />
        <Stepper label="pts" value={n} min={50} max={2000} step={50} onChange={setN} />
      </div>
    );
  },
};

/* at either end the button that would leave the range is disabled */
export const Limits = {
  render: () => (
    <div className="inline-grid grid-cols-[repeat(2,max-content)] items-center gap-x-4 gap-y-3">
      <Label>at min</Label>
      <Stepper label="depth" value={1} min={1} max={3} onChange={() => {}} />
      <Label>at max</Label>
      <Stepper label="depth" value={3} min={1} max={3} onChange={() => {}} />
      <Label>disabled</Label>
      <Stepper label="depth" value={2} min={1} max={3} onChange={() => {}} disabled />
    </div>
  ),
};
