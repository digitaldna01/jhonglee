/* A band of the frame below the header, ruled off by a line and padded to
   the frame's gutter. `plate` for the instrument — the action bar, a readout
   or a small chart reading out the state; without it the band sits on the
   mat with the work (results, tiles). Lay its contents out with className. */
export default function Section({ plate = false, className = "", children }) {
  return (
    <div className={`border-t border-[var(--line)] px-4 py-3${plate ? " bg-[var(--plate)]" : ""} ${className}`}>{children}</div>
  );
}
