/* A suggestion to try: a preset value or an example query, as a pill.
   `selected` (when given) marks the one in force with the same pale wash of
   ink as Segmented, and tells assistive tech it is pressed. 24px tall —
   smaller than a control, since chips sit in a row of their own.
   Other <button> props pass through; add `font-mono tabular-nums` for numbers. */
export default function Chip({ selected, className = "", type = "button", ...props }) {
  const look = selected
    ? "border-accent bg-[var(--accent-tint)] text-accent"
    : "border-[var(--line)] bg-[var(--plate)] text-[var(--fg-2)] hover:border-accent hover:text-accent";
  return (
    <button
      type={type}
      aria-pressed={selected}
      {...props}
      className={`inline-flex h-6 items-center rounded-full border px-2.5 text-caption transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${look} ${className}`}
    />
  );
}
