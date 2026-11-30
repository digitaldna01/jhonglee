/* The name of a control or a readout inside a demo — DATA, K, TRY — in the
   mono label face, readable grey. Pass a width to line labels up in a column. */
export default function Label({ className = "", children }) {
  return (
    <span className={`font-mono text-label uppercase tracking-wider text-[var(--fg-2)] ${className}`}>{children}</span>
  );
}
