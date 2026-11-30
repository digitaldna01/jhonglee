/* A row of mutually exclusive choices, in place of a native <select>.
   options: [{ value, label }] — values may be strings, numbers or booleans.
   The chosen one is a pale wash of ink, not a fill: solid ink is kept for
   the frame's one action. 32px tall, like every control in the kit.
   `label` names the group for assistive tech — the word on the Label beside it. */
export default function Segmented({ options, value, onChange, disabled, label }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap gap-0.5 rounded-md border border-[var(--line)] bg-[var(--plate)] p-0.5"
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`h-6.5 rounded px-2.5 text-caption font-medium transition-colors disabled:opacity-40 ${
              active
                ? "bg-[var(--accent-tint)] text-accent"
                : "text-[var(--fg-2)] hover:bg-[var(--line-soft)] hover:text-accent"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
