import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import Label from './Label';
import Segmented from './Segmented';

const DATA = ['blobs', 'moons', 'rings'].map((v) => ({ value: v, label: v }));

/* The Segmented page (src/design/components/Segmented.mdx) shows these together. */
export default {
  title: 'Components/Demo/Segmented',
  component: Segmented,
  tags: ['!dev'],
  args: { options: DATA, value: 'blobs', label: 'data', disabled: false },
  argTypes: {
    options: {
      description: 'The choices, in order: `{ value, label }`. Values may be strings, numbers or booleans; the label is what shows.',
      table: { type: { summary: '{ value, label }[]' } },
    },
    value: {
      control: 'inline-radio',
      options: ['blobs', 'moons', 'rings'],
      description: 'The chosen value — compared with `===`.',
      table: { type: { summary: 'string | number | boolean' } },
    },
    onChange: { control: false, description: 'Called with the pressed value.', table: { type: { summary: '(value) => void' } } },
    label: {
      control: 'text',
      description: 'Names the group for assistive tech — the same word as the `Label` beside it.',
      table: { type: { summary: 'string' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables every choice (while the demo is busy).',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
  },
};

export const Playground = {
  render: function Render(args) {
    const [, update] = useArgs();
    return <Segmented {...args} onChange={(value) => update({ value })} />;
  },
};

/* with its Label, as a demo's control row has it */
export const Default = {
  render: function Render() {
    const [v, setV] = useState('blobs');
    return (
      <div className="flex items-center gap-2">
        <Label className="w-9">data</Label>
        <Segmented label="data" options={DATA} value={v} onChange={setV} />
      </div>
    );
  },
};

/* values need not be strings: the boosting demo's learning rates */
export const Numbers = {
  render: function Render() {
    const [v, setV] = useState(0.3);
    return (
      <div className="flex items-center gap-2">
        <Label>
          <span className="normal-case">η</span> rate
        </Label>
        <Segmented label="η rate" options={[0.1, 0.3, 1].map((n) => ({ value: n, label: n.toFixed(1) }))} value={v} onChange={setV} />
      </div>
    );
  },
};

export const States = {
  render: () => (
    <div className="inline-grid grid-cols-[repeat(2,max-content)] items-center gap-x-4 gap-y-3">
      <Label>rest</Label>
      <Segmented options={DATA} value="moons" onChange={() => {}} />
      <Label>disabled</Label>
      <Segmented options={DATA} value="moons" onChange={() => {}} disabled />
    </div>
  ),
};
