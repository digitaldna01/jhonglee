/* The box every post demo sits in: a mat-coloured card with a header row —
   the demo's name on the left, one live readout on the right (cost, mse,
   "rank 20"…). `wide` lets it break out of the text column like a wide image. */
export default function Frame({ title, readout, wide = false, children }) {
  return (
    <div
      className={`not-prose${wide ? " wide" : ""} my-7 w-full overflow-hidden rounded-xl border border-[var(--hairline)] bg-[var(--mat)] shadow-[var(--shadow-card)]`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--hairline)] bg-[var(--color-bg-alt)] px-4 py-2.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--fg-2)]">{title}</span>
        <span className="font-mono text-xs tabular-nums text-[var(--fg-3)]">{readout}</span>
      </div>
      {children}
    </div>
  );
}
