import Icon from "../Icon";

/* A demo's action button. One look per role:
     fill     the main action (Run, Add 10, Search, Assemble)
     outline  the step-by-step action beside it (Step, Add tree)
     quiet    a side action in the controls (New data)
     ghost    Reset
   `icon` puts a Carbon icon before the words, by what the press does:
     play   one step (Step, Add tree), or play (Assemble)
     skip   jump ahead — to the end (Run) or several at once (Add 10)
     pause  pause · renew  new data
   Solid ink is the one thing to press, so a frame has one fill button.
   Every control in the kit is 32px tall; a border on every variant (clear
   where none shows) keeps them the same height side by side.
   Other <button> props pass through; `type` defaults to "button". */
const BASE =
  "inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-caption font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

const VARIANTS = {
  fill: "border-transparent bg-accent-fill text-[var(--accent-fill-fg)] hover:bg-accent-fill-hover",
  // on hover a pale wash, so it never turns into a second fill
  outline: "border-accent text-accent hover:bg-[var(--accent-tint)]",
  quiet: "border-[var(--line)] text-[var(--fg-2)] hover:border-accent hover:text-accent",
  ghost: "border-transparent text-[var(--fg-2)] hover:bg-[var(--line-soft)] hover:text-accent",
};

export default function Button({ variant = "outline", type = "button", icon, children, ...props }) {
  return (
    <button type={type} {...props} className={`${BASE} ${VARIANTS[variant]}`}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}
