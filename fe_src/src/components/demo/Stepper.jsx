/* A labelled number with ‹ › buttons, clamped to [min, max]. */
export default function Stepper({ label, value, min, max, step = 1, onChange, disabled }) {
  const set = (v) => onChange(Math.max(min, Math.min(max, v)));
  const tick =
    "flex h-6 w-6 items-center justify-center rounded text-[var(--fg-2)] transition-colors hover:bg-[var(--line-soft)] hover:text-secondary disabled:opacity-30";
  return (
    <div className="inline-flex items-center gap-1.5">
      <span className="text-[11px] uppercase tracking-wider text-[var(--fg-3)]">{label}</span>
      <div className="inline-flex items-center rounded-md border border-[var(--hairline)] bg-[var(--panel)]">
        <button
          type="button"
          className={tick}
          disabled={disabled || value <= min}
          onClick={() => set(value - step)}
          aria-label={`decrease ${label}`}
        >
          <Chevron dir="left" />
        </button>
        <span className="w-9 text-center text-sm tabular-nums text-[var(--fg-1)]">{value}</span>
        <button
          type="button"
          className={tick}
          disabled={disabled || value >= max}
          onClick={() => set(value + step)}
          aria-label={`increase ${label}`}
        >
          <Chevron dir="right" />
        </button>
      </div>
    </div>
  );
}

/* An SVG chevron centres cleanly in the button; a text ‹ / › sits on the
   baseline and reads slightly high. */
function Chevron({ dir }) {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={dir === "right" ? "rotate-180" : ""}
    >
      <path d="M9 3 5 7 9 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
