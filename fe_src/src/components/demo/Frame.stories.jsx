import { useState } from 'react';
import { Button, Chip, Frame, Label, Section, Segmented, Sparkline, Stepper } from './index';

/* The Frame page (src/design/components/Frame.mdx) shows these together — the
   frame and the small parts that live in it: Section, Label, Sparkline. */
export default {
  title: 'Components/Demo/Frame',
  component: Frame,
  tags: ['!dev'],
  parameters: { layout: 'padded' },
  args: { title: 'k-means · lloyd', wide: false },
  argTypes: {
    title: { control: 'text', description: 'The demo’s name — what it runs, then on what, joined by “ · ”. Lower case; the header sets it in spaced capitals.', table: { type: { summary: 'string' } } },
    readout: {
      control: false,
      description: 'One live value on the right. The number the run changes is in ink (`font-semibold text-accent`); facts that only describe stay grey.',
      table: { type: { summary: 'node' } },
    },
    wide: { control: 'boolean', description: 'Breaks out of the text column like a wide image — for demos whose work is a picture.', table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } } },
    children: { control: false, description: 'Control rows, the work, and `Section`s.', table: { type: { summary: 'node' } } },
  },
};

const COST = [412, 268, 201, 176, 160, 151, 147, 146, 145.3, 145];

/* a whole demo as the posts build one: the header with its readout, control rows
   on the mat, the plot, and the action bar on the plate */
export const Anatomy = {
  render: function Render() {
    const [data, setData] = useState('blobs');
    const [k, setK] = useState(3);
    const [seed, setSeed] = useState(7);
    return (
      <div style={{ maxWidth: 680 }}>
        <Frame
          title="k-means · lloyd"
          readout={
            <>
              cost <span className="font-semibold text-accent">145.0</span>
            </>
          }
        >
          <div className="flex flex-col gap-2.5 px-4 pb-1 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <Label className="w-9">data</Label>
              <Segmented
                label="data"
                options={['blobs', 'moons', 'rings'].map((v) => ({ value: v, label: v }))}
                value={data}
                onChange={setData}
              />
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-0.5">
              <Stepper label="k" value={k} min={1} max={12} onChange={setK} />
              <Button variant="quiet" icon="renew">New data</Button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Label className="w-9">seed</Label>
              {[3, 7, 42].map((s) => (
                <Chip key={s} selected={s === seed} onClick={() => setSeed(s)} className="font-mono tabular-nums">
                  {s}
                </Chip>
              ))}
            </div>
          </div>
          <div className="px-4 py-3">
            <div className="aspect-[5/3] w-full rounded-lg" style={{ background: 'var(--plate)', boxShadow: 'inset 0 0 0 1px var(--line)' }} />
          </div>
          <Section plate className="flex flex-wrap items-center gap-2">
            <Button variant="outline" icon="play">Step</Button>
            <Button variant="fill" icon="skip">Run</Button>
            <Button variant="ghost">Reset</Button>
            <div className="ml-auto flex items-center gap-2.5">
              <Sparkline values={COST} index={9} />
              <span className="font-mono text-label tabular-nums text-[var(--fg-2)]">step 10 / 10 · converged</span>
            </div>
          </Section>
        </Frame>
      </div>
    );
  },
};

const PLOT = () => (
  <div className="px-4 py-3">
    <div className="aspect-[5/2] w-full rounded-lg" style={{ background: 'var(--plate)', boxShadow: 'inset 0 0 0 1px var(--line)' }} />
  </div>
);

export const Playground = {
  render: (args) => (
    <div style={{ maxWidth: 680 }}>
      <Frame
        {...args}
        readout={
          <>
            cost <span className="font-semibold text-accent">145.0</span>
          </>
        }
      >
        <PLOT />
      </Frame>
    </div>
  ),
};

/* the two kinds of readout: a measure the run moves, and facts that describe */
export const Readouts = {
  render: () => (
    <div className="flex max-w-[680px] flex-col gap-3">
      <Frame
        title="gradient boosting · 1d regression"
        readout={
          <>
            mse <span className="font-semibold text-accent">2.318</span>
          </>
        }
      />
      <Frame title="svd compression · one photograph" readout="600×400 · rank 20" />
    </div>
  ),
};

/* a Section on the mat holds the work; on the plate, the instrument */
export const Sections = {
  render: () => (
    <div style={{ maxWidth: 680 }}>
      <Frame title="lsa search · 20 newsgroups" readout="18,846 docs · 100 dims">
        <Section>
          <p className="m-0 text-caption text-[var(--fg-2)]">
            <code>&lt;Section&gt;</code> — on the mat: results, tiles, the work itself
          </p>
        </Section>
        <Section plate className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Label>searched as</Label>
          <span className="font-mono text-caption text-[var(--fg-1)]">space · shuttl · launch</span>
          <span className="text-caption text-[var(--fg-2)]">
            — <code>&lt;Section plate&gt;</code>: a readout, or the action bar
          </span>
        </Section>
      </Frame>
    </div>
  ),
};

/* Labels in a column take one width, so their controls line up */
export const Labels = {
  render: function Render() {
    const [init, setInit] = useState('random');
    const [data, setData] = useState('blobs');
    return (
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Label className="w-9">init</Label>
          <Segmented label="init" options={['random', 'k-means++'].map((v) => ({ value: v, label: v }))} value={init} onChange={setInit} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Label className="w-9">data</Label>
          <Segmented label="data" options={['blobs', 'moons', 'rings'].map((v) => ({ value: v, label: v }))} value={data} onChange={setData} />
        </div>
      </div>
    );
  },
};

/* the whole run, a dot on the latest (boosting, adding trees) */
export const SparklineSeries = {
  name: 'Sparkline · series',
  render: () => (
    <div className="flex items-center gap-2.5">
      <Sparkline values={COST} />
      <span className="font-mono text-label tabular-nums text-[var(--fg-2)]">10 trees</span>
    </div>
  ),
};

/* stepping through a finished run (k-means): the rest is a faint track */
export const SparklineStepping = {
  name: 'Sparkline · stepping',
  render: () => (
    <div className="flex items-center gap-2.5">
      <Sparkline values={COST} index={4} />
      <span className="font-mono text-label tabular-nums text-[var(--fg-2)]">step 5 / 10</span>
    </div>
  ),
};
