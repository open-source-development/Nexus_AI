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
import { Callout, Metric, MetricGrid, Panel } from "@/components/shared/ui";
import { trainMlp, type Activation, type OptimizerKind, type TrainResult } from "@/lib/nn/mlp";
import { makeMoons } from "@/lib/nn/datasets";
import { formatNumber, formatPercent } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const OPTIMIZERS: OptimizerKind[] = ["adam", "sgd"];
const ACTIVATIONS: Activation[] = ["relu", "tanh"];

export function KerasLab() {
  const [hidden, setHidden] = useState("16,8");
  const [activation, setActivation] = useState<Activation>("relu");
  const [optimizer, setOptimizer] = useState<OptimizerKind>("adam");
  const [learningRate, setLearningRate] = useState(0.05);
  const [epochs, setEpochs] = useState(400);
  const [noise, setNoise] = useState(0.15);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TrainResult | null>(null);
  const [error, setError] = useState<string | null>(null);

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
      setError("Add at least one hidden layer, for example 16 or 16,8.");
      return;
    }
    setError(null);
    setBusy(true);
    window.setTimeout(() => {
      try {
        const points = makeMoons(240, noise, 11);
        const X = points.map((p) => [p.x1, p.x2]);
        const y = points.map((p) => p.label);
        const trained = trainMlp(X, y, {
          hidden: hiddenLayers,
          activation,
          learningRate,
          epochs,
          optimizer,
          seed: 11,
        });
        setResult(trained);
      } catch {
        setError("Training failed. Try fewer epochs or a smaller network.");
      } finally {
        setBusy(false);
      }
    }, 40);
  }

  function reset() {
    setHidden("16,8");
    setActivation("relu");
    setOptimizer("adam");
    setLearningRate(0.05);
    setEpochs(400);
    setNoise(0.15);
    setResult(null);
    setError(null);
  }

  return (
    <div className="shell grid gap-4 py-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <Panel eyebrow="Keras-style API" title="Model configuration">
          <div className="grid gap-3">
            <label className="grid gap-1">
              <span className="label">Hidden layers</span>
              <input
                className="input font-mono"
                value={hidden}
                onChange={(e) => setHidden(e.target.value)}
                placeholder="16,8"
              />
              <span className="fine">Comma-separated widths, max 3 layers.</span>
            </label>

            <div>
              <span className="label">Activation</span>
              <div className="grid grid-cols-2 gap-2">
                {ACTIVATIONS.map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    className={cn("btn btn-sm capitalize", activation === kind && "border-accent/40 bg-accent/10 text-accent-soft")}
                    onClick={() => setActivation(kind)}
                  >
                    {kind}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="label">Optimizer</span>
              <div className="grid grid-cols-2 gap-2">
                {OPTIMIZERS.map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    className={cn("btn btn-sm uppercase", optimizer === kind && "border-accent/40 bg-accent/10 text-accent-soft")}
                    onClick={() => setOptimizer(kind)}
                  >
                    {kind}
                  </button>
                ))}
              </div>
            </div>

            <label className="grid gap-1">
              <span className="label">Learning rate: {learningRate}</span>
              <input
                type="range"
                min={0.001}
                max={0.2}
                step={0.001}
                value={learningRate}
                onChange={(e) => setLearningRate(Number(e.target.value))}
                className="accent-accent"
              />
            </label>

            <label className="grid gap-1">
              <span className="label">Epochs: {epochs}</span>
              <input
                type="range"
                min={50}
                max={1200}
                step={50}
                value={epochs}
                onChange={(e) => setEpochs(Number(e.target.value))}
                className="accent-accent"
              />
            </label>

            <label className="grid gap-1">
              <span className="label">Dataset noise: {noise.toFixed(2)}</span>
              <input
                type="range"
                min={0.01}
                max={0.4}
                step={0.01}
                value={noise}
                onChange={(e) => setNoise(Number(e.target.value))}
                className="accent-accent"
              />
            </label>

            <div className="flex gap-2">
              <button type="button" className="btn btn-primary flex-1" onClick={run} disabled={busy}>
                <Play className="h-4 w-4" aria-hidden />
                {busy ? "Training…" : "Compile & fit"}
              </button>
              <button type="button" className="btn" onClick={reset} aria-label="Reset">
                <RotateCcw className="h-4 w-4" aria-hidden />
              </button>
            </div>

            {error ? <Callout tone="danger" title="Cannot train">{error}</Callout> : null}
          </div>
        </Panel>

        <Callout tone="info" title="What this teaches">
          A Keras-style API hides the training loop behind `compile()` and `fit()`. This lab performs the same
          forward/backward passes and optimiser steps, so the metrics are real.
        </Callout>
      </div>

      <div className="grid content-start gap-4">
        <Panel eyebrow="Training" title="Results">
          {result ? (
            <div className="grid gap-4">
              <MetricGrid cols={4}>
                <Metric label="Train accuracy" value={formatPercent(result.accuracy, 1)} tone="accent" />
                <Metric label="Final loss" value={formatNumber(result.loss, 4)} />
                <Metric label="Parameters" value={formatNumber(result.parameters)} />
                <Metric label="Epochs" value={formatNumber(epochs)} />
              </MetricGrid>

              <div className="h-64 rounded-xl border border-line bg-inset p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={result.history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="epoch" tick={{ fill: "var(--c-chart-muted)", fontSize: 10 }} stroke="var(--c-chart-grid)" />
                    <YAxis tick={{ fill: "var(--c-chart-muted)", fontSize: 10 }} stroke="var(--c-chart-grid)" />
                    <Tooltip />
                    <Line type="monotone" dataKey="loss" stroke="var(--c-chart-accent)" dot={false} strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-line-strong bg-surface px-4 py-10 text-center">
              <p className="text-sm font-medium text-slate-300">No model trained yet</p>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                Choose a configuration and press “Compile & fit”. The loss curve is computed from the same seeded
                dataset every time.
              </p>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
