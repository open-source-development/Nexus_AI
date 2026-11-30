"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Play, RotateCcw } from "lucide-react";
import { Callout, EmptyState, Metric, MetricGrid, Panel } from "@/components/shared/ui";
import { forward, predictProbability, trainMlp, type Activation, type Network, type OptimizerKind, type TrainResult } from "@/lib/nn/mlp";
import { bounds, makeCircles, makeMoons, type Point } from "@/lib/nn/datasets";
import { formatNumber, formatPercent } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

type DatasetKind = "moons" | "circles";

const VIEW_WIDTH = 460;
const VIEW_HEIGHT = 320;
const GRID_COLS = 46;
const GRID_ROWS = 32;

export function DeepLearningLab() {
  const [datasetKind, setDatasetKind] = useState<DatasetKind>("moons");
  const [noise, setNoise] = useState(0.18);
  const [samples, setSamples] = useState(200);
  const [hidden, setHidden] = useState("8,8");
  const [activation, setActivation] = useState<Activation>("relu");
  const [optimizer, setOptimizer] = useState<OptimizerKind>("adam");
  const [learningRate, setLearningRate] = useState(0.05);
  const [epochs, setEpochs] = useState(900);
  const [seed, setSeed] = useState(7);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TrainResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [probe, setProbe] = useState({ x1: 0.2, x2: 0.4 });

  const points = useMemo<Point[]>(
    () => (datasetKind === "moons" ? makeMoons(samples, noise, seed) : makeCircles(samples, noise, seed)),
    [datasetKind, samples, noise, seed],
  );

  const view = useMemo(() => bounds(points), [points]);

  const mapX = (value: number) => ((value - view.minX) / (view.maxX - view.minX)) * VIEW_WIDTH;
  const mapY = (value: number) => VIEW_HEIGHT - ((value - view.minY) / (view.maxY - view.minY)) * VIEW_HEIGHT;

  const hiddenLayers = useMemo(
    () =>
      hidden
        .split(",")
        .map((part) => Number(part.trim()))
        .filter((value) => Number.isFinite(value) && value > 0 && value <= 64)
        .slice(0, 3),
    [hidden],
  );

  function run() {
    if (hiddenLayers.length === 0) {
      setError("Add at least one hidden layer, for example 8 or 8,8.");
      return;
    }
    setError(null);
    setBusy(true);
    window.setTimeout(() => {
      try {
        const X = points.map((p) => [p.x1, p.x2]);
        const y = points.map((p) => p.label);
        const trained = trainMlp(X, y, {
          hidden: hiddenLayers,
          activation,
          learningRate,
          epochs,
          optimizer,
          seed,
        });
        setResult(trained);
      } catch {
        setError("Training failed. Try fewer epochs or a smaller network.");
      } finally {
        setBusy(false);
      }
    }, 40);
  }

  const boundary = useMemo(() => {
    if (!result) return [];
    const cells: Array<{ x: number; y: number; w: number; h: number; p: number; label: 0 | 1 }> = [];
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const x1 = view.minX + ((col + 0.5) / GRID_COLS) * (view.maxX - view.minX);
        const x2 = view.maxY - ((row + 0.5) / GRID_ROWS) * (view.maxY - view.minY);
        const probability = predictProbability(result.network, [x1, x2]);
        cells.push({
          x: (col / GRID_COLS) * VIEW_WIDTH,
          y: (row / GRID_ROWS) * VIEW_HEIGHT,
          w: VIEW_WIDTH / GRID_COLS + 0.6,
          h: VIEW_HEIGHT / GRID_ROWS + 0.6,
          p: probability,
          label: probability >= 0.5 ? 1 : 0,
        });
      }
    }
    return cells;
  }, [result, view]);

  const probePass = useMemo(() => {
    if (!result) return null;
    return forward(result.network, [probe.x1, probe.x2]);
  }, [result, probe]);

  function reset() {
    setDatasetKind("moons");
    setNoise(0.18);
    setSamples(200);
    setHidden("8,8");
    setActivation("relu");
    setOptimizer("adam");
    setLearningRate(0.05);
    setEpochs(900);
    setSeed(7);
    setResult(null);
    setError(null);
    setProbe({ x1: 0.2, x2: 0.4 });
  }

  return (
    <div className="shell grid gap-4 py-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <Panel eyebrow="Neural network" title="Configuration">
          <div className="grid gap-3">
            <div>
              <span className="label">Dataset</span>
              <div className="grid grid-cols-2 gap-2">
                {(["moons", "circles"] as DatasetKind[]).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => {
                      setDatasetKind(kind);
                      setResult(null);
                    }}
                    className={cn(
                      "btn btn-sm capitalize",
                      datasetKind === kind && "border-accent/40 bg-accent/10 text-accent-soft",
                    )}
                  >
                    {kind}
                  </button>
                ))}
              </div>
            </div>

            <label className="grid gap-1">
              <span className="label">Samples: {samples}</span>
              <input
                type="range"
                min={80}
                max={400}
                step={20}
                value={samples}
                onChange={(e) => {
                  setSamples(Number(e.target.value));
                  setResult(null);
                }}
                className="w-full accent-accent"
              />
            </label>

            <label className="grid gap-1">
              <span className="label">Noise: {noise.toFixed(2)}</span>
              <input
                type="range"
                min={0}
                max={0.45}
                step={0.01}
                value={noise}
                onChange={(e) => {
                  setNoise(Number(e.target.value));
                  setResult(null);
                }}
                className="w-full accent-accent"
              />
            </label>

            <div>
              <label htmlFor="hidden" className="label">
                Hidden layers (comma separated)
              </label>
              <input
                id="hidden"
                value={hidden}
                onChange={(e) => setHidden(e.target.value)}
                className="input font-mono"
                placeholder="8,8"
              />
              <p className="fine mt-1">
                Parsed as {hiddenLayers.length ? hiddenLayers.join(" → ") : "—"} → 1 output.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="activation" className="label">
                  Activation
                </label>
                <select
                  id="activation"
                  className="input"
                  value={activation}
                  onChange={(e) => setActivation(e.target.value as Activation)}
                >
                  <option value="relu">ReLU</option>
                  <option value="tanh">tanh</option>
                </select>
              </div>
              <div>
                <label htmlFor="optimizer" className="label">
                  Optimiser
                </label>
                <select
                  id="optimizer"
                  className="input"
                  value={optimizer}
                  onChange={(e) => setOptimizer(e.target.value as OptimizerKind)}
                >
                  <option value="adam">Adam</option>
                  <option value="sgd">SGD</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="lr" className="label">
                  Learning rate
                </label>
                <input
                  id="lr"
                  type="number"
                  step={0.01}
                  min={0.001}
                  max={0.5}
                  value={learningRate}
                  onChange={(e) => setLearningRate(Number(e.target.value) || 0.05)}
                  className="input font-mono"
                />
              </div>
              <div>
                <label htmlFor="epochs" className="label">
                  Epochs
                </label>
                <input
                  id="epochs"
                  type="number"
                  step={100}
                  min={100}
                  max={3000}
                  value={epochs}
                  onChange={(e) => setEpochs(Number(e.target.value) || 900)}
                  className="input font-mono"
                />
              </div>
            </div>

            <div>
              <label htmlFor="seed" className="label">
                Seed
              </label>
              <input
                id="seed"
                type="number"
                value={seed}
                onChange={(e) => {
                  setSeed(Number(e.target.value) || 0);
                  setResult(null);
                }}
                className="input font-mono"
              />
            </div>

            <div className="flex items-center gap-2">
              <button type="button" className="btn btn-primary flex-1" onClick={run} disabled={busy}>
                <Play className="h-3.5 w-3.5" aria-hidden />
                {busy ? "Training…" : "Train network"}
              </button>
              <button type="button" className="btn" onClick={reset} aria-label="Reset">
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {error ? <p className="text-xs text-rose-300">{error}</p> : null}
          </div>
        </Panel>

        <Callout tone="warn" title="Training accuracy, not test accuracy">
          This lab trains on every point to make the decision boundary visible. The reported accuracy
          is therefore an in-sample number; it is not evidence of generalisation. The ML Studio is the
          module that reports held-out metrics.
        </Callout>
      </div>

      <div className="grid content-start gap-4">
        {result ? (
          <>
            <Panel
              eyebrow="Run summary"
              title={`${hiddenLayers.join("–")} → 1 network`}
              actions={
                <span className="chip chip-accent">
                  {result.parameters} parameters · {optimizer.toUpperCase()}
                </span>
              }
            >
              <MetricGrid cols={4}>
                <Metric label="Train accuracy" value={formatPercent(result.accuracy, 1)} tone="accent" />
                <Metric label="Final BCE loss" value={formatNumber(result.loss, 4)} />
                <Metric label="Epochs" value={epochs} />
                <Metric label="Activation" value={activation} />
              </MetricGrid>

              <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div>
                  <p className="fine mb-2">Loss and accuracy per epoch</p>
                  <div className="h-56 rounded-xl border border-line bg-inset p-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={result.history}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                        <XAxis
                          dataKey="epoch"
                          tick={{ fill: "var(--c-chart-muted)", fontSize: 10 }}
                          stroke="var(--c-chart-grid)"
                        />
                        <YAxis
                          yAxisId="loss"
                          tick={{ fill: "var(--c-chart-muted)", fontSize: 10 }}
                          stroke="var(--c-chart-grid)"
                        />
                        <YAxis
                          yAxisId="accuracy"
                          orientation="right"
                          domain={[0, 1]}
                          tick={{ fill: "var(--c-chart-muted)", fontSize: 10 }}
                          stroke="var(--c-chart-grid)"
                        />
                        <Tooltip
                          contentStyle={{
                            background: "var(--c-chart-surface)",
                            border: "1px solid rgba(255,255,255,0.12)",
                            borderRadius: 12,
                            fontSize: 12,
                          }}
                        />
                        <Line
                          yAxisId="loss"
                          type="monotone"
                          dataKey="loss"
                          name="loss"
                          stroke="var(--c-chart-violet)"
                          dot={false}
                          strokeWidth={2}
                        />
                        <Line
                          yAxisId="accuracy"
                          type="monotone"
                          dataKey="accuracy"
                          name="accuracy"
                          stroke="var(--c-chart-accent)"
                          dot={false}
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="fine mt-1">
                    <span className="text-violet-soft">violet</span> = binary cross-entropy ·{" "}
                    <span className="text-accent-soft">teal</span> = accuracy (right axis)
                  </p>
                </div>

                <div>
                  <p className="fine mb-2">Decision boundary</p>
                  <div className="overflow-hidden rounded-xl border border-line bg-inset">
                    <svg
                      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
                      className="h-auto w-full"
                      role="img"
                      aria-label="Decision boundary over the two-dimensional dataset"
                    >
                      {boundary.map((cell, index) => (
                        <rect
                          key={index}
                          x={cell.x}
                          y={cell.y}
                          width={cell.w}
                          height={cell.h}
                          fill={cell.label === 1 ? "var(--c-chart-violet)" : "var(--c-chart-accent)"}
                          opacity={0.12 + Math.abs(cell.p - 0.5) * 0.55}
                        />
                      ))}
                      {points.map((point, index) => (
                        <circle
                          key={index}
                          cx={mapX(point.x1)}
                          cy={mapY(point.x2)}
                          r={3.2}
                          fill={point.label === 1 ? "var(--c-chart-violet-soft)" : "var(--c-chart-accent-soft)"}
                          stroke="rgba(5,7,13,0.8)"
                          strokeWidth={0.7}
                        />
                      ))}
                      <circle
                        cx={mapX(probe.x1)}
                        cy={mapY(probe.x2)}
                        r={6}
                        fill="none"
                        stroke="var(--c-chart-amber)"
                        strokeWidth={2}
                      />
                    </svg>
                  </div>
                  <p className="fine mt-1">
                    Teal region → class 0, violet region → class 1. Amber ring is the probe point.
                  </p>
                </div>
              </div>
            </Panel>

            <Panel eyebrow="Interpretability" title="Forward pass inspector">
              <div className="grid gap-4 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
                <div className="grid gap-3">
                  <label className="grid gap-1">
                    <span className="label">Probe x₁: {probe.x1.toFixed(2)}</span>
                    <input
                      type="range"
                      min={view.minX}
                      max={view.maxX}
                      step={0.01}
                      value={probe.x1}
                      onChange={(e) => setProbe((p) => ({ ...p, x1: Number(e.target.value) }))}
                      className="w-full accent-amber"
                    />
                  </label>
                  <label className="grid gap-1">
                    <span className="label">Probe x₂: {probe.x2.toFixed(2)}</span>
                    <input
                      type="range"
                      min={view.minY}
                      max={view.maxY}
                      step={0.01}
                      value={probe.x2}
                      onChange={(e) => setProbe((p) => ({ ...p, x2: Number(e.target.value) }))}
                      className="w-full accent-amber"
                    />
                  </label>
                  <div className="stat">
                    <p className="stat-label">P(class 1)</p>
                    <p className="stat-value">
                      {formatPercent(predictProbability(result.network, [probe.x1, probe.x2]), 1)}
                    </p>
                  </div>
                </div>

                <div className="grid gap-2">
                  {probePass ? (
                    <>
                      <LayerRow label="Input" values={probePass.activations[0]} />
                      {probePass.activations.slice(1, -1).map((values, index) => (
                        <LayerRow
                          key={index}
                          label={`Hidden ${index + 1} (${activation})`}
                          values={values}
                        />
                      ))}
                      <LayerRow label="Output (sigmoid)" values={probePass.activations[probePass.activations.length - 1]} highlight />
                    </>
                  ) : null}
                </div>
              </div>
            </Panel>
          </>
        ) : (
          <Panel eyebrow="Results" title="No network trained yet">
            <EmptyState
              title="Train a small network to see the boundary"
              body="Weights start from a seeded Gaussian initialisation. Change the architecture, optimiser or noise and retrain to see how the boundary responds."
            />
          </Panel>
        )}
      </div>
    </div>
  );
}

function LayerRow({ label, values, highlight }: { label: string; values: number[]; highlight?: boolean }) {
  return (
    <div className="rounded-lg border border-line bg-inset p-2">
      <p className="text-[11px] uppercase tracking-wide text-slate-500">{label}</p>
      <div className="mt-1 flex flex-wrap gap-1">
        {values.slice(0, 16).map((value, index) => (
          <span
            key={index}
            className={cn(
              "rounded px-1.5 py-0.5 font-mono text-[11px]",
              highlight ? "bg-accent/15 text-accent-soft" : "bg-surface-hover text-slate-300",
            )}
          >
            {formatNumber(value, 2)}
          </span>
        ))}
      </div>
    </div>
  );
}
