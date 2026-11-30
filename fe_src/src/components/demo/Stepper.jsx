import Label from "./Label";

/* A labelled number with ‹ › buttons, clamped to [min, max]. Built like
   Segmented — a 32px box with 2px inside — so the two sit level in a row. */
export default function Stepper({ label, value, min, max, step = 1, onChange, disabled }) {
  const set = (v) => onChange(Math.max(min, Math.min(max, v)));
  const tick =
    "flex h-full w-6.5 items-center justify-center rounded text-[var(--fg-2)] transition-colors hover:bg-[var(--line-soft)] hover:text-accent disabled:opacity-40";
  return (
    <div className="inline-flex items-center gap-2">
      <Label>{label}</Label>
      <div className="inline-flex h-8 items-center rounded-md border border-[var(--line)] bg-[var(--plate)] p-0.5">
        <button
          type="button"
          className={tick}
          disabled={disabled || value <= min}
          onClick={() => set(value - step)}
          aria-label={`decrease ${label}`}
        >
          <Chevron dir="left" />
        </button>
        {/* read out when it changes, so a screen reader hears the new value */}
        <span aria-live="polite" className="w-9 text-center text-body-sm tabular-nums text-[var(--fg-1)]">
          {value}
        </span>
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
