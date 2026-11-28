/* A tiny line of a run's error over its steps (k-means cost, boosting mse).
   Without `index` the whole series is drawn with a dot on the latest value;
   with it — when the reader steps back and forth through a finished run —
   the series is a faint track and the line runs up to the step on screen. */
export default function Sparkline({ values, index }) {
  if (values.length < 2) return null;
  const w = 88;
  const h = 22;
  const p = 3;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const x = (i) => p + (i / (values.length - 1)) * (w - 2 * p);
  const y = (v) => p + (1 - (v - min) / span) * (h - 2 * p);
  const path = (upto) =>
    values
      .slice(0, upto + 1)
      .map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
      .join(" ");
  const at = index ?? values.length - 1;
  return (
    <svg width={w} height={h} aria-hidden="true">
      {index != null && (
        <path d={path(values.length - 1)} fill="none" stroke="var(--hairline)" strokeWidth="1.5" />
      )}
      <path d={path(at)} fill="none" style={{ stroke: "var(--accent)" }} strokeWidth="1.5" />
      <circle cx={x(at)} cy={y(values[at])} r="2.5" style={{ fill: "var(--accent)" }} />
    </svg>
  );
}
