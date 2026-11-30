import Button from './Button';

/* The Button page (src/design/components/Button.mdx) shows these stories
   together; '!dev' keeps them out of the sidebar, so the page is the entry. */
export default {
  title: 'Components/Demo/Button',
  component: Button,
  tags: ['!dev'],
  args: { variant: 'fill', icon: 'skip', children: 'Run' },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['fill', 'outline', 'quiet', 'ghost'],
      description: 'The role: `fill` the main action (one per frame) · `outline` the step beside it · `quiet` a side action · `ghost` Reset.',
      table: { type: { summary: "'fill' | 'outline' | 'quiet' | 'ghost'" }, defaultValue: { summary: 'outline' } },
    },
    icon: {
      control: 'inline-radio',
      options: [undefined, 'play', 'skip', 'pause', 'renew'],
      description: 'A Carbon icon before the words, by what the press does: `play` one step or play · `skip` jump ahead · `pause` · `renew` new data.',
      table: { type: { summary: "'play' | 'skip' | 'pause' | 'renew'" } },
    },
    children: { control: 'text', description: 'The words — a verb in sentence case.', table: { type: { summary: 'node' } } },
    disabled: { control: 'boolean', description: 'Faded to 40%, with a not-allowed cursor.', table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } } },
    type: {
      control: false,
      description: '`button` unless it submits a form (the LSA search is `submit`).',
      table: { type: { summary: "'button' | 'submit'" }, defaultValue: { summary: 'button' } },
    },
    onClick: { control: false, description: 'Any other `<button>` prop passes through.', table: { type: { summary: 'function' } } },
  },
};

/* a button with what it is for, written under it */
function Spec({ items }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-4 gap-y-5">
      {items.map(({ props, name, role }) => (
        <div key={name} className="flex flex-col items-start gap-2">
          <Button {...props} />
          <div className="flex flex-col gap-0.5">
            <code className="font-mono text-label text-[var(--fg-1)]">{name}</code>
            <span className="text-caption text-[var(--fg-2)]">{role}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export const Playground = {};

export const Variants = {
  render: () => (
    <Spec
      items={[
        { name: 'fill', role: 'The main action — one per frame', props: { variant: 'fill', icon: 'skip', children: 'Run' } },
        { name: 'outline', role: 'The step beside it', props: { variant: 'outline', icon: 'play', children: 'Step' } },
        { name: 'quiet', role: 'A side action among the controls', props: { variant: 'quiet', icon: 'renew', children: 'New data' } },
        { name: 'ghost', role: 'Reset — undoing, not the way forward', props: { variant: 'ghost', children: 'Reset' } },
      ]}
    />
  ),
};

export const Icons = {
  render: () => (
    <Spec
      items={[
        { name: 'play', role: 'One step (Step, Add tree)', props: { variant: 'outline', icon: 'play', children: 'Add tree' } },
        { name: 'skip', role: 'Jump ahead — to the end, or ten at once', props: { variant: 'fill', icon: 'skip', children: 'Add 10' } },
        { name: 'play · pause', role: 'Play, and pause while playing', props: { variant: 'fill', icon: 'play', children: 'Assemble' } },
        { name: 'renew', role: 'New data', props: { variant: 'quiet', icon: 'renew', children: 'New data' } },
      ]}
    />
  ),
};

const ALL = [
  ['fill', 'skip', 'Run'],
  ['outline', 'play', 'Step'],
  ['quiet', 'renew', 'New data'],
  ['ghost', undefined, 'Reset'],
];

/* at rest and disabled, each variant */
export const States = {
  render: () => (
    <div className="inline-grid grid-cols-[repeat(5,max-content)] items-center gap-x-4 gap-y-3">
      {['rest', 'disabled'].map((state) => [
        <span key={state} className="font-mono text-label uppercase tracking-wider text-[var(--fg-2)]">
          {state}
        </span>,
        ...ALL.map(([variant, icon, words]) => (
          <Button key={state + variant} variant={variant} icon={icon} disabled={state === 'disabled'}>
            {words}
          </Button>
        )),
      ])}
    </div>
  ),
};

/* the action bar as a demo has it: one fill, the step beside it, Reset last */
export const InABar = {
  name: 'In a bar',
  render: () => (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--plate)] px-4 py-3">
      <Button variant="outline" icon="play">Step</Button>
      <Button variant="fill" icon="skip">Run</Button>
      <Button variant="ghost">Reset</Button>
    </div>
  ),
};
