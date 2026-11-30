import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import useTheme from "../hooks/useTheme";
import { Button, Frame, Label, Section, Segmented, Sparkline, Stepper, plotInk } from "./demo";

// Interactive KMeans demo — a small "lab instrument" embedded in the post.
// Talks to the be_src backend at /api/kmeans/* (Vite proxies /api → :8000 in dev;
// nginx proxies it in prod).

const RANGE = 10; // data domain is [0, RANGE]^2 on the backend
const VW = 1000; // landscape backing store; CSS scales it down, so it stays crisp
const VH = 600;
const PAD = 28;
/* cluster colours — the work's own, so not tokens. The dark set keeps each hue
   and chroma, and maps lightness 0.36–0.75 onto 0.60–0.80 in OKLCH so the order
   holds; every colour is at least 4.3:1 on the dark bed, and the closest pair
   stays as far apart as in light (ΔE 0.052 against 0.056). */
const PALETTE = {
  light: [
    "#12406a", "#ff8c00", "#2e9e5b", "#c0392b", "#8e44ad", "#16a085",
    "#d49a00", "#195a96", "#e84393", "#0984e3", "#6ab04c", "#a55eea",
  ],
  dark: [
    "#5785b3", "#ffa458", "#56c17c", "#f46a58", "#c074e1", "#48c1a5",
    "#e7ad2d", "#5593d4", "#ff75b0", "#55aaff", "#81c864", "#c189ff",
  ],
};

const INIT_METHODS = [
  { value: "random", label: "Random" },
  { value: "farthest_first", label: "Farthest First" },
  { value: "kmeans++", label: "KMeans++" },
  { value: "manual", label: "Manual" },
];
const DATASETS = [
  { value: "blobs", label: "Blobs" },
  { value: "uneven", label: "Uneven blobs" },
  { value: "moons", label: "Two moons" },
  { value: "uniform", label: "Uniform" },
];

// Fit the data's bounding box (plus a small margin) into the plot rect with
// equal aspect + centered, so the view crops to wherever the points actually
// are — no empty bands, and circles/moons stay undistorted.
function fitView(points) {
  const plotW = VW - 2 * PAD;
  const plotH = VH - 2 * PAD;
  let minX = 0, minY = 0, maxX = RANGE, maxY = RANGE;
  if (points.length) {
    minX = minY = Infinity;
    maxX = maxY = -Infinity;
    for (const [x, y] of points) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  const m = 0.08 * Math.max(maxX - minX, maxY - minY, 1);
  const bw = maxX - minX + 2 * m;
  const bh = maxY - minY + 2 * m;
  const scale = Math.min(plotW / bw, plotH / bh);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return {
    scale,
    tx: PAD + plotW / 2 - cx * scale,
    ty: PAD + plotH / 2 + cy * scale,
  };
}

const project = (v, x, y) => [v.tx + x * v.scale, v.ty - y * v.scale];
const unproject = (v, px, py) => [(px - v.tx) / v.scale, (v.ty - py) / v.scale];

export default function KMeansDemo() {
  const { theme } = useTheme(); // redraw the plot when the theme turns
  const canvasRef = useRef(null);
  const [numPoints, setNumPoints] = useState(300);
  const [k, setK] = useState(3);
  const [init, setInit] = useState("random");
  const [dataset, setDataset] = useState("blobs");
  const [points, setPoints] = useState([]);
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(-1);
  const [converged, setConverged] = useState(false);
  const [manual, setManual] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // Crop the view to wherever the points actually are (equal aspect, centered).
  const view = useMemo(() => fitView(points), [points]);

  const resetRun = () => {
    setSteps([]);
    setStepIndex(-1);
    setConverged(false);
    setManual([]);
    setError(null);
  };

  const fetchDataset = useCallback(async (n, kind) => {
    resetRun();
    try {
      const seed = Math.floor(Math.random() * 1e6);
      const res = await fetch(`/api/kmeans/dataset?n=${n}&seed=${seed}&kind=${kind}`);
      if (!res.ok) throw new Error(`dataset ${res.status}`);
      const data = await res.json();
      setPoints(data.points);
    } catch {
      setError("Can't reach the demo backend (/api). Is the server running?");
    }
  }, []);

  useEffect(() => {
    fetchDataset(300, "blobs");
  }, [fetchDataset]);

  const runKMeans = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const body = { points, k, init };
      if (init === "manual") body.manual_centroids = manual;
      const res = await fetch("/api/kmeans/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error((await res.text()) || `run ${res.status}`);
      const data = await res.json();
      setSteps(data.steps);
      setConverged(!!data.converged);
      return data.steps;
    } catch (e) {
      setError("Run failed: " + e.message);
      return null;
    } finally {
      setBusy(false);
    }
  }, [points, k, init, manual]);

  const needsMorePicks = init === "manual" && manual.length < k;
  const picksWarning = `Manual mode: place ${k} centroids first (${manual.length}/${k}).`;

  const handleStep = async () => {
    if (needsMorePicks) return setError(picksWarning);
    if (steps.length === 0) {
      const s = await runKMeans();
      if (s) setStepIndex(0);
    } else {
      setStepIndex((i) => Math.min(i + 1, steps.length - 1));
    }
  };

  const handleRun = async () => {
    if (needsMorePicks) return setError(picksWarning);
    let s = steps;
    if (s.length === 0) s = await runKMeans();
    if (s) setStepIndex(s.length - 1);
  };

  const handleInitChange = (value) => {
    setInit(value);
    resetRun();
  };

  const handleDatasetChange = (value) => {
    setDataset(value);
    fetchDataset(numPoints, value);
  };

  const handleCanvasClick = (e) => {
    if (init !== "manual" || manual.length >= k || steps.length) return;
    const c = canvasRef.current;
    const rect = c.getBoundingClientRect();
    const bx = (e.clientX - rect.left) * (c.width / rect.width);
    const by = (e.clientY - rect.top) * (c.height / rect.height);
    if (bx < PAD || bx > VW - PAD || by < PAD || by > VH - PAD) return;
    const [dx, dy] = unproject(view, bx, by);
    setManual((m) => (m.length < k ? [...m, [dx, dy]] : m));
  };

  // Render the plot whenever state changes.
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, VW, VH);
    const ink = plotInk();
    const pal = PALETTE[ink.theme];

    const plotW = VW - 2 * PAD;
    const plotH = VH - 2 * PAD;
    // recessed plot bed
    ctx.fillStyle = ink.bed;
    ctx.fillRect(PAD, PAD, plotW, plotH);
    // faint graph-paper grid (fixed spacing, square cells)
    ctx.strokeStyle = ink.grid;
    ctx.lineWidth = 1;
    const cell = plotH / 4;
    for (let gx = PAD + cell; gx < VW - PAD; gx += cell) {
      ctx.beginPath();
      ctx.moveTo(gx, PAD);
      ctx.lineTo(gx, VH - PAD);
      ctx.stroke();
    }
    for (let gy = PAD + cell; gy < VH - PAD; gy += cell) {
      ctx.beginPath();
      ctx.moveTo(PAD, gy);
      ctx.lineTo(VW - PAD, gy);
      ctx.stroke();
    }
    // frame
    ctx.strokeStyle = ink.frame;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(PAD, PAD, plotW, plotH);

    const cur = stepIndex >= 0 ? steps[stepIndex] : null;
    const assignments = cur ? cur.assignments : null;

    points.forEach((p, i) => {
      const [px, py] = project(view, p[0], p[1]);
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fillStyle = assignments
        ? pal[assignments[i] % pal.length]
        : ink.muted;
      ctx.globalAlpha = assignments ? 0.8 : 0.5;
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    const centroids = cur ? cur.centroids : manual;
    // manual centroids (not yet clustered) take the site accent
    const accent = ink.accent;
    centroids.forEach((ctr, j) => {
      const [px, py] = project(view, ctr[0], ctr[1]);
      const color = cur ? pal[j % pal.length] : accent;
      const a = 14;
      // soft halo disc
      ctx.beginPath();
      ctx.arc(px, py, a + 4, 0, Math.PI * 2);
      ctx.fillStyle = color + "1f";
      ctx.fill();
      // an underlay in the bed's colour so the mark reads on top of points
      ctx.lineCap = "round";
      ctx.strokeStyle = ink.bed;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(px - a, py - a);
      ctx.lineTo(px + a, py + a);
      ctx.moveTo(px + a, py - a);
      ctx.lineTo(px - a, py + a);
      ctx.stroke();
      // colored X
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(px - a, py - a);
      ctx.lineTo(px + a, py + a);
      ctx.moveTo(px + a, py - a);
      ctx.lineTo(px - a, py + a);
      ctx.stroke();
    });
  }, [points, steps, stepIndex, manual, view, theme]);

  const total = steps.length;
  const cur = stepIndex >= 0 ? steps[stepIndex] : null;
  const cost = cur ? cur.inertia : null;

  let status;
  if (error) {
    status = error;
  } else if (busy) {
    status = "running…";
  } else if (total === 0) {
    status =
      init === "manual" ? `place centroids ${manual.length}/${k}` : "idle";
  } else {
    const atEnd = stepIndex === total - 1;
    status =
      `step ${stepIndex + 1} / ${total}` +
      (atEnd ? (converged ? " · converged" : " · max-iter") : "");
  }

  return (
    <Frame
      title="k-means · lloyd"
      readout={
        <>
          cost{" "}
          <span className={cost != null ? "font-semibold text-accent" : ""}>
            {cost != null ? cost.toFixed(1) : "—"}
          </span>
        </>
      }
    >

      {/* controls */}
      <div className="flex flex-col gap-2.5 px-4 pb-1 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <Label className="w-9">init</Label>
          <Segmented label="init" options={INIT_METHODS} value={init} onChange={handleInitChange} disabled={busy} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Label className="w-9">data</Label>
          <Segmented label="data" options={DATASETS} value={dataset} onChange={handleDatasetChange} disabled={busy} />
        </div>
        <div className="flex flex-wrap items-center gap-4 pt-0.5">
          <Stepper
            label="k"
            value={k}
            min={1}
            max={12}
            onChange={(v) => {
              setK(v);
              resetRun();
            }}
            disabled={busy}
          />
          <Stepper
            label="pts"
            value={numPoints}
            min={50}
            max={2000}
            step={50}
            onChange={setNumPoints}
            disabled={busy}
          />
          <Button
            icon="renew"
            variant="quiet"
            onClick={() => fetchDataset(numPoints, dataset)}
            disabled={busy}
          >
            New data
          </Button>
        </div>
      </div>

      {/* plot */}
      <div className="px-4 py-3">
        <canvas
          ref={canvasRef}
          width={VW}
          height={VH}
          onClick={handleCanvasClick}
          className={`block aspect-[5/3] w-full rounded-lg ${
            init === "manual" && !steps.length ? "cursor-crosshair" : ""
          }`}
        />
      </div>

      {/* footer */}
      <Section plate className="flex flex-wrap items-center gap-2">
        <Button
          icon="play"
          variant="outline"
          onClick={handleStep}
          disabled={busy || !points.length}
        >
          Step
        </Button>
        <Button
          icon="skip"
          variant="fill"
          onClick={handleRun}
          disabled={busy || !points.length}
        >
          Run
        </Button>
        <Button
          variant="ghost"
          onClick={resetRun}
          disabled={busy}
        >
          Reset
        </Button>
        <div className="ml-auto flex items-center gap-2.5">
          {total > 1 && stepIndex >= 0 && (
            <Sparkline values={steps.map((s) => s.inertia)} index={stepIndex} />
          )}
          {/* a new element when an error appears, so screen readers announce it */}
          <span
            key={error ? "error" : "status"}
            role={error ? "alert" : undefined}
            className="font-mono text-label tabular-nums text-[var(--fg-2)]"
          >
            {status}
          </span>
        </div>
      </Section>
    </Frame>
  );
}
