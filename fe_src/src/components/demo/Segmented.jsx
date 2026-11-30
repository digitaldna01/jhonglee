/* A row of mutually exclusive choices, in place of a native <select>.
   options: [{ value, label }] — values may be strings, numbers or booleans. */
export default function Segmented({ options, value, onChange, disabled }) {
  return (
    <div className="inline-flex flex-wrap gap-0.5 rounded-md border border-[var(--line)] bg-[var(--plate)] p-0.5">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            disabled={disabled}
            onClick={() => onChange(o.value)}
            className={`rounded px-2.5 py-1 text-caption font-medium transition-colors disabled:opacity-40 ${
              active
                ? "bg-accent-fill text-[var(--accent-fill-fg)]"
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
