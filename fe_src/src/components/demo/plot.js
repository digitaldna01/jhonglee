/* The colours a demo's canvas draws its plot with, read from the site's tokens
   at draw time — a canvas can't use var(). The plot follows the theme like the
   rest of the frame: in dark it is a dark bed, not a white sheet (dark mode
   keeps paper only for images born on it, and these plots are drawn live).
   The data's own colours (clusters, residuals) stay with each demo, in a light
   and a dark set. Pass `theme` from useTheme so a toggle redraws. */
export function plotInk() {
  const css = getComputedStyle(document.documentElement);
  const v = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  return {
    theme: document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light",
    bed: v("--plate", "#ffffff"), // the plot's ground, recessed below the mat in dark
    grid: v("--line-soft", "#eef1f4"),
    frame: v("--line", "#d8dde3"),
    muted: v("--fg-3", "#959ba8"), // data before it means anything: unassigned points, raw samples
    faint: v("--fg-4", "#b9bec7"), // guides: a zero line
    label: v("--fg-2", "#5a616e"), // words drawn in the plot are read, so --fg-2
    accent: v("--accent", "#1a47d6"),
  };
}
