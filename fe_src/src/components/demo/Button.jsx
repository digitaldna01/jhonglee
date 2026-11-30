/* A demo's action button. One look per role:
     fill     the main action (Run, Add 10, Search, assemble)
     outline  the step-by-step action beside it (Step, Add tree)
     quiet    a side action in the controls (↻ new data)
     ghost    Reset
   Other <button> props pass through; `type` defaults to "button". */
const BASE =
  "inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-caption font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

const VARIANTS = {
  fill: "bg-accent-fill text-[var(--accent-fill-fg)] hover:bg-accent-fill-hover",
  outline: "border border-accent text-accent hover:border-accent-fill hover:bg-accent-fill hover:text-[var(--accent-fill-fg)]",
  quiet: "border border-[var(--line)] text-[var(--fg-2)] hover:border-accent hover:text-accent",
  ghost: "text-[var(--fg-2)] hover:bg-[var(--line-soft)] hover:text-accent",
};

export default function Button({ variant = "outline", type = "button", ...props }) {
  return <button type={type} {...props} className={`${BASE} ${VARIANTS[variant]}`} />;
}
