import { PATHS } from "./paths";

/* An icon from the site's one set (IBM Carbon, see paths.js), in the colour of
   the text around it. Always decoration — the button's words or aria-label
   name the action. Sizes: 14 beside small text, 16 for a standalone control,
   20 and 24 for the few large ones (Storybook Foundations/Icons). */
export default function Icon({ name, size = 14, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/* The onward arrow — a long hairline that carries a line of words on ("Read post",
   a WORK row), and slides on hover. It is typography rather than an icon, so it is
   the one drawing not from Carbon: a 1.2px line with a small head, sized by width. */
export function OnwardArrow({ width = 24, className = "" }) {
  return (
    <svg
      width={width}
      height={(width * 10) / 24}
      viewBox="0 0 24 10"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M0 5h22M18 1.5l4 3.5-4 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
