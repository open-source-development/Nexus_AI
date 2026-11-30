"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FlaskConical, Play, RotateCcw } from "lucide-react";
import { Callout, EmptyState, Metric, MetricGrid, Panel } from "@/components/shared/ui";
import { parseCsv } from "@/lib/data/csv";
import { prepareDataset, numericFeatureCandidates, targetCandidates } from "@/lib/ml/prepare";
import { stratifiedSplit, trainTestSplit } from "@/lib/ml/split";
import {
  explainLinear,
  predictLinear,
  trainLinearRegression,
} from "@/lib/ml/linear";
import {
  explainLogistic,
  predictProbabilities,
  trainLogisticRegression,
} from "@/lib/ml/logistic";
import { predictKnn, trainKnn } from "@/lib/ml/knn";
import {
  confusionMatrix,
  regressionMetrics,
  thresholdMetrics,
  type ConfusionMatrix,
  type RegressionMetrics,
} from "@/lib/ml/metrics";
import { crossValidateClassification, crossValidateRegression, type CvSummary } from "@/lib/ml/cv";
import { formatNumber, formatPercent } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

type Task = "regression" | "classification";
type Algorithm = "linear" | "logistic" | "knn";

type Result =
  | {
      kind: "regression";
      metrics: RegressionMetrics;
      loss: number[];
      coefficients: Array<{ feature: string; coefficient: number }>;
      actual: number[];
      predicted: number[];
      nTrain: number;
      nTest: number;
      dropped: number;
      cv: CvSummary | null;
    }
  | {
      kind: "classification";
      cm: ConfusionMatrix;
      loss: number[];
      probabilities: number[] | null;
      actual: number[];
      predicted: number[];
      labels: string[];
      coefficients: Array<{ feature: string; coefficient: number; oddsRatio: number }> | null;
      nTrain: number;
      nTest: number;
      dropped: number;
      cv: CvSummary | null;
      algorithm: Algorithm;
    };

const DATASETS = [
  { file: "study_sessions.csv", label: "Study sessions" },
  { file: "retention.csv", label: "Customer retention" },
];

function pickTarget(headers: string[], candidates: string[], preferred: string): string {
  if (candidates.includes(preferred)) return preferred;
  return candidates[0] ?? headers[0] ?? "";
}

export function MlStudio() {
  const [csvText, setCsvText] = useState("");
  const [datasetFile, setDatasetFile] = useState(DATASETS[0].file);
  const [task, setTask] = useState<Task>("regression");
  const [target, setTarget] = useState("");
  const [features, setFeatures] = useState<string[]>([]);
  const [algorithm, setAlgorithm] = useState<Algorithm>("linear");
  const [testRatio, setTestRatio] = useState(0.25);
  const [seed, setSeed] = useState(42);
  const [epochs, setEpochs] = useState(400);
  const [learningRate, setLearningRate] = useState(0.05);
  const [k, setK] = useState(5);
  const [withCv, setWithCv] = useState(true);
  const [threshold, setThreshold] = useState(0.5);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ranAt, setRanAt] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(`/sample-data/${datasetFile}`);
        const body = await response.text();
        if (!cancelled) {
          setCsvText(body);
          setResult(null);
          setError(null);
        }
      } catch {
        if (!cancelled) setError("Could not load the sample dataset.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [datasetFile]);

  const parsed = useMemo(() => parseCsv(csvText, { maxRows: 2000 }), [csvText]);

  const numericFeatures = useMemo(() => numericFeatureCandidates(parsed), [parsed]);
  const targets = useMemo(() => targetCandidates(parsed, task), [parsed, task]);

  // Reset target/features whenever the dataset or task changes.
  useEffect(() => {
    if (parsed.headers.length === 0) return;
    const preferred = task === "regression" ? "final_score" : "passed";
    const nextTarget = pickTarget(parsed.headers, targets, preferred);
    setTarget(nextTarget);
    const candidates = numericFeatures.filter((name) => name !== nextTarget);
    setFeatures(candidates.slice(0, 3));
    setAlgorithm(task === "regression" ? "linear" : "logistic");
    setResult(null);
  }, [parsed.headers.join("|"), task, targets.join("|"), numericFeatures.join("|")]);

  const classCounts = useMemo(() => {
    if (task !== "classification" || !target) return null;
    const index = parsed.headers.indexOf(target);
    if (index === -1) return null;
    const counts = new Map<string, number>();
    for (const row of parsed.rows) {
      const value = (row[index] ?? "").trim();
      if (!value) continue;
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [parsed, target, task]);

  function toggleFeature(name: string) {
    setFeatures((current) =>
      current.includes(name) ? current.filter((f) => f !== name) : [...current, name],
    );
    setResult(null);
  }

  function runExperiment() {
    const prepared = prepareDataset(parsed, { features, target, task });
    if (!prepared.ok) {
      setError(prepared.error);
      setResult(null);
      return;
    }
    setError(null);
    const data = prepared.data;

    const items = data.X.map((x, i) => ({ x, y: data.y[i] }));
    const split =
      task === "classification"
        ? stratifiedSplit(items, (item) => item.y, testRatio, seed)
        : trainTestSplit(items, testRatio, seed);

    const XTrain = split.train.map((item) => item.x);
    const yTrain = split.train.map((item) => item.y);
    const XTest = split.test.map((item) => item.x);
    const yTest = split.test.map((item) => item.y);

    if (task === "regression") {
      const { model, lossHistory } = trainLinearRegression(XTrain, yTrain, data.featureNames, {
        epochs,
        learningRate,
      });
      const predicted = predictLinear(model, XTest);
      const metrics = regressionMetrics(yTest, predicted);
      const cv = withCv
        ? crossValidateRegression(data.X, data.y, 5, seed)
        : null;

      setResult({
        kind: "regression",
        metrics,
        loss: lossHistory,
        coefficients: explainLinear(model),
        actual: yTest,
        predicted,
        nTrain: XTrain.length,
        nTest: XTest.length,
        dropped: data.droppedRows,
        cv,
      });
      setRanAt(new Date().toLocaleTimeString());
      return;
    }

    if (algorithm === "logistic" && data.labels.length !== 2) {
      setError(
        `Logistic regression here is binary, but "${target}" has ${data.labels.length} classes. Use k-NN for multiclass.`,
      );
      setResult(null);
      return;
    }

    if (algorithm === "logistic") {
      const { model, lossHistory } = trainLogisticRegression(XTrain, yTrain, data.featureNames, {
        epochs: Math.max(epochs, 200),
        learningRate: Math.max(learningRate, 0.1),
      });
      const probabilities = predictProbabilities(model, XTest);
      const predicted = probabilities.map((p) => (p >= threshold ? 1 : 0));

      setResult({
        kind: "classification",
        cm: confusionMatrix(yTest, predicted, data.labels),
        loss: lossHistory,
        probabilities,
        actual: yTest,
        predicted,
        labels: data.labels,
        coefficients: explainLogistic(model),
        nTrain: XTrain.length,
        nTest: XTest.length,
        dropped: data.droppedRows,
        cv: withCv ? crossValidateClassification(data.X, data.y, 5, seed, "logistic", k) : null,
        algorithm: "logistic",
      });
      setRanAt(new Date().toLocaleTimeString());
      return;
    }

    const model = trainKnn(XTrain, yTrain, k, data.featureNames);
    const predicted = predictKnn(model, XTest);

    setResult({
      kind: "classification",
      cm: confusionMatrix(yTest, predicted, data.labels),
      loss: [],
      probabilities: null,
      actual: yTest,
      predicted,
      labels: data.labels,
      coefficients: null,
      nTrain: XTrain.length,
      nTest: XTest.length,
      dropped: data.droppedRows,
      cv: withCv ? crossValidateClassification(data.X, data.y, 5, seed, "knn", k) : null,
      algorithm: "knn",
    });
    setRanAt(new Date().toLocaleTimeString());
  }

  function reset() {
    setTask("regression");
    setAlgorithm("linear");
    setTestRatio(0.25);
    setSeed(42);
    setEpochs(400);
    setLearningRate(0.05);
    setK(5);
    setThreshold(0.5);
    setWithCv(true);
    setResult(null);
    setError(null);
  }

  const liveThreshold =
    result?.kind === "classification" && result.probabilities
      ? thresholdMetrics(result.probabilities, result.actual, threshold)
      : null;

  const algorithmOptions: Array<{ id: Algorithm; label: string; hint: string }> =
    task === "regression"
      ? [{ id: "linear", label: "Linear regression", hint: "Full-batch gradient descent on MSE" }]
      : [
          { id: "logistic", label: "Logistic regression", hint: "Binary, gradient descent on cross-entropy" },
          { id: "knn", label: "k-Nearest Neighbours", hint: "Standardised Euclidean distance" },
        ];

  return (
    <div className="shell grid gap-4 py-6 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <Panel eyebrow="Experiment" title="Configuration" actions={<span className="chip">{datasetFile}</span>}>
          <div className="grid gap-3">
            <div>
              <span className="label">Dataset</span>
              <div className="grid gap-2 sm:grid-cols-2">
                {DATASETS.map((dataset) => (
                  <button
                    key={dataset.file}
                    type="button"
                    onClick={() => setDatasetFile(dataset.file)}
                    className={cn(
                      "btn btn-sm justify-start",
                      datasetFile === dataset.file && "border-accent/40 bg-accent/10 text-accent-soft",
                    )}
                  >
                    {dataset.label}
                  </button>
                ))}
              </div>
              <p className="fine mt-1">Synthetic, licence-free sample data generated by a seeded script.</p>
            </div>

            <div>
              <span className="label">Task</span>
              <div className="grid grid-cols-2 gap-2">
                {(["regression", "classification"] as Task[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setTask(option)}
                    className={cn(
                      "btn btn-sm capitalize",
                      task === option && "border-accent/40 bg-accent/10 text-accent-soft",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="target" className="label">
                Target column
              </label>
              <select id="target" className="input" value={target} onChange={(e) => setTarget(e.target.value)}>
                {targets.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              {classCounts ? (
                <p className="fine mt-1">
                  {classCounts.map(([label, count]) => `${label}: ${count}`).join(" · ")}
                </p>
              ) : null}
            </div>

            <div>
              <span className="label">Features ({features.length})</span>
              <div className="grid max-h-40 gap-1 overflow-auto pr-1">
                {numericFeatures
                  .filter((name) => name !== target)
                  .map((name) => (
                    <label
                      key={name}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-xs text-slate-300 hover:bg-surface-hover"
                    >
                      <input
                        type="checkbox"
                        checked={features.includes(name)}
                        onChange={() => toggleFeature(name)}
                        className="h-3.5 w-3.5 accent-accent"
                      />
                      <span className="font-mono">{name}</span>
                    </label>
                  ))}
              </div>
              <p className="fine mt-1">Target columns are excluded automatically.</p>
            </div>

            <div>
              <label htmlFor="algorithm" className="label">
                Algorithm
              </label>
              <select
                id="algorithm"
                className="input"
                value={algorithm}
                onChange={(e) => setAlgorithm(e.target.value as Algorithm)}
              >
                {algorithmOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="fine mt-1">
                {algorithmOptions.find((o) => o.id === algorithm)?.hint}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="test-ratio" className="label">
                  Test split
                </label>
                <input
                  id="test-ratio"
                  type="range"
                  min={10}
                  max={40}
                  step={5}
                  value={Math.round(testRatio * 100)}
                  onChange={(e) => setTestRatio(Number(e.target.value) / 100)}
                  className="w-full accent-accent"
                />
                <p className="fine">{Math.round(testRatio * 100)}% held out</p>
              </div>
              <div>
                <label htmlFor="seed" className="label">
                  Random seed
                </label>
                <input
                  id="seed"
                  type="number"
                  value={seed}
                  onChange={(e) => setSeed(Number(e.target.value) || 0)}
                  className="input font-mono"
                />
                <p className="fine">Deterministic split</p>
              </div>
            </div>

            {algorithm === "knn" ? (
              <div>
                <label htmlFor="k" className="label">
                  Neighbours (k = {k})
                </label>
                <input
                  id="k"
                  type="range"
                  min={1}
                  max={21}
                  step={2}
                  value={k}
                  onChange={(e) => setK(Number(e.target.value))}
                  className="w-full accent-accent"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="epochs" className="label">
                    Epochs
                  </label>
                  <input
                    id="epochs"
                    type="number"
                    min={50}
                    max={2000}
                    step={50}
                    value={epochs}
                    onChange={(e) => setEpochs(Number(e.target.value) || 400)}
                    className="input font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="lr" className="label">
                    Learning rate
                  </label>
                  <input
                    id="lr"
                    type="number"
                    min={0.001}
                    max={0.5}
                    step={0.01}
                    value={learningRate}
                    onChange={(e) => setLearningRate(Number(e.target.value) || 0.05)}
                    className="input font-mono"
                  />
                </div>
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-inset px-2.5 py-2">
              <input
                type="checkbox"
                checked={withCv}
                onChange={(e) => setWithCv(e.target.checked)}
                className="h-3.5 w-3.5 accent-accent"
              />
              <span className="text-xs text-slate-300">Also run 5-fold CV on the training pool</span>
            </label>

            <div className="flex items-center gap-2">
              <button type="button" className="btn btn-primary flex-1" onClick={runExperiment}>
                <Play className="h-3.5 w-3.5" aria-hidden />
                Run experiment
              </button>
              <button type="button" className="btn" onClick={reset} aria-label="Reset configuration">
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {ranAt ? <p className="fine">Last run at {ranAt} · in-browser, no server call.</p> : null}
          </div>
        </Panel>

        <Callout tone="info" title="Leakage guards in this pipeline">
          The scaler is fitted on the training rows only, the split is seeded, and the target is
          removed from the feature list. Cross-validation is computed on the training pool so the
          held-out test set stays untouched.
        </Callout>
      </div>

      <div className="grid content-start gap-4">
        {error ? (
          <Callout tone="danger" title="Experiment rejected">
            {error}
          </Callout>
        ) : null}

        {!result && !error ? (
          <Panel eyebrow="Results" title="No run yet">
            <EmptyState
              title="Configure an experiment and press Run"
              body="Metrics are computed from the held-out split, not from the training data. Nothing here is pre-recorded."
            />
          </Panel>
        ) : null}

        {result?.kind === "regression" ? (
          <>
            <Panel
              eyebrow="Held-out test set"
              title="Regression metrics"
              actions={<span className="chip chip-accent">{result.nTest} test rows</span>}
            >
              <MetricGrid cols={4}>
                <Metric label="R²" value={formatNumber(result.metrics.r2, 3)} tone="accent" />
                <Metric label="RMSE" value={formatNumber(result.metrics.rmse, 2)} />
                <Metric label="MAE" value={formatNumber(result.metrics.mae, 2)} />
                <Metric label="MSE" value={formatNumber(result.metrics.mse, 2)} />
              </MetricGrid>

              <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
                <div>
                  <p className="fine mb-2">Training loss (MSE sampled over epochs)</p>
                  <div className="h-52 rounded-xl border border-line bg-inset p-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={result.loss.map((value, index) => ({ epoch: index, loss: value }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                        <XAxis dataKey="epoch" tick={{ fill: "var(--c-chart-muted)", fontSize: 10 }} stroke="var(--c-chart-grid)" />
                        <YAxis tick={{ fill: "var(--c-chart-muted)", fontSize: 10 }} stroke="var(--c-chart-grid)" />
                        <Tooltip
                          contentStyle={{
                            background: "var(--c-chart-surface)",
                            border: "1px solid rgba(255,255,255,0.12)",
                            borderRadius: 12,
                            fontSize: 12,
                          }}
                          formatter={(value) => [formatNumber(Number(value), 3), "MSE"]}
                        />
                        <Line type="monotone" dataKey="loss" stroke="var(--c-chart-accent)" dot={false} strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div>
                  <p className="fine mb-2">Coefficients (original feature scale)</p>
                  <div className="scroll-area max-h-52 rounded-xl border border-line">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Feature</th>
                          <th className="text-right">Coefficient</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.coefficients.map((row) => (
                          <tr key={row.feature}>
                            <td className="font-mono text-xs">{row.feature}</td>
                            <td className="text-right font-mono text-xs">
                              {formatNumber(row.coefficient, 3)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                <Metric label="Train rows" value={result.nTrain} />
                <Metric label="Dropped (incomplete)" value={result.dropped} />
                <Metric
                  label="5-fold CV R²"
                  value={result.cv ? `${formatNumber(result.cv.mean, 3)} ± ${formatNumber(result.cv.std, 3)}` : "off"}
                  tone="violet"
                />
              </div>

              <div className="mt-4">
                <p className="fine mb-2">Sample predictions from the held-out split</p>
                <div className="scroll-area max-h-60 rounded-xl border border-line">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th className="text-right">Actual</th>
                        <th className="text-right">Predicted</th>
                        <th className="text-right">Residual</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.predicted.slice(0, 12).map((prediction, index) => (
                        <tr key={index}>
                          <td className="font-mono text-[11px] text-slate-600">{index + 1}</td>
                          <td className="text-right font-mono text-xs">
                            {formatNumber(result.actual[index], 2)}
                          </td>
                          <td className="text-right font-mono text-xs">{formatNumber(prediction, 2)}</td>
                          <td
                            className={cn(
                              "text-right font-mono text-xs",
                              Math.abs(result.actual[index] - prediction) > result.metrics.rmse
                                ? "text-amber"
                                : "text-slate-400",
                            )}
                          >
                            {formatNumber(result.actual[index] - prediction, 2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Panel>
          </>
        ) : null}

        {result?.kind === "classification" ? (
          <Panel
            eyebrow="Held-out test set"
            title="Classification metrics"
            actions={
              <>
                <span className="chip chip-accent">{result.nTest} test rows</span>
                <span className="chip">
                  {result.algorithm === "knn" ? `k = ${k}` : "logistic"}
                </span>
              </>
            }
          >
            <MetricGrid cols={4}>
              <Metric
                label="Accuracy"
                value={formatPercent(liveThreshold?.accuracy ?? result.cm.accuracy, 1)}
                tone="accent"
              />
              <Metric label="Precision (macro)" value={formatPercent(result.cm.macroPrecision, 1)} />
              <Metric label="Recall (macro)" value={formatPercent(result.cm.macroRecall, 1)} />
              <Metric label="F1 (macro)" value={formatPercent(result.cm.macroF1, 1)} />
            </MetricGrid>

            {liveThreshold ? (
              <div className="mt-3 rounded-xl border border-line bg-inset p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="threshold" className="text-xs text-slate-300">
                    Decision threshold: <span className="font-mono text-accent-soft">{threshold.toFixed(2)}</span>
                  </label>
                  <span className="fine">TP {liveThreshold.tp} · FP {liveThreshold.fp} · TN {liveThreshold.tn} · FN {liveThreshold.fn}</span>
                </div>
                <input
                  id="threshold"
                  type="range"
                  min={0.05}
                  max={0.95}
                  step={0.01}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="mt-2 w-full accent-accent"
                />
                <p className="fine mt-1">
                  The default 0.5 cut-off is not automatically the right one. Moving it trades precision
                  against recall without retraining the model.
                </p>
              </div>
            ) : null}

            <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div>
                <p className="fine mb-2">Confusion matrix (rows = actual, columns = predicted)</p>
                <div className="scroll-area rounded-xl border border-line">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>actual \ pred</th>
                        {result.cm.labels.map((label) => (
                          <th key={label}>{label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.cm.matrix.map((row, i) => (
                        <tr key={i}>
                          <th className="bg-transparent text-slate-400">{result.cm.labels[i]}</th>
                          {row.map((count, j) => (
                            <td
                              key={j}
                              className={cn(
                                "font-mono",
                                i === j ? "bg-emerald-400/10 text-emerald-200" : "text-slate-400",
                              )}
                            >
                              {count}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 grid gap-1.5">
                  {result.cm.perClass.map((row) => (
                    <div key={row.label} className="grid grid-cols-[6rem_1fr_auto] items-center gap-2 text-[11px]">
                      <span className="truncate font-mono text-slate-300">{row.label}</span>
                      <span className="h-1.5 overflow-hidden rounded-full bg-surface-hover">
                        <span
                          className="block h-full rounded-full bg-gradient-to-r from-accent to-violet"
                          style={{ width: `${Math.max(2, row.f1 * 100)}%` }}
                        />
                      </span>
                      <span className="font-mono text-slate-400">F1 {formatNumber(row.f1, 2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                {result.loss.length > 0 ? (
                  <>
                    <p className="fine mb-2">Training loss (binary cross-entropy)</p>
                    <div className="h-48 rounded-xl border border-line bg-inset p-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={result.loss.map((value, index) => ({ epoch: index, loss: value }))}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                          <XAxis dataKey="epoch" tick={{ fill: "var(--c-chart-muted)", fontSize: 10 }} stroke="var(--c-chart-grid)" />
                          <YAxis tick={{ fill: "var(--c-chart-muted)", fontSize: 10 }} stroke="var(--c-chart-grid)" />
                          <Tooltip
                            contentStyle={{
                              background: "var(--c-chart-surface)",
                              border: "1px solid rgba(255,255,255,0.12)",
                              borderRadius: 12,
                              fontSize: 12,
                            }}
                            formatter={(value) => [formatNumber(Number(value), 4), "loss"]}
                          />
                          <Line type="monotone" dataKey="loss" stroke="var(--c-chart-violet)" dot={false} strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </>
                ) : (
                  <Callout tone="info" title="k-NN has no training curve">
                    It stores the training vectors and votes at prediction time. There is no gradient
                    descent and therefore no loss to plot — an honest property of the algorithm, not a
                    missing feature.
                  </Callout>
                )}

                {result.coefficients ? (
                  <>
                    <p className="fine mb-2 mt-3">Log-odds coefficients (original scale)</p>
                    <div className="scroll-area max-h-40 rounded-xl border border-line">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Feature</th>
                            <th className="text-right">Coef.</th>
                            <th className="text-right">Odds ratio</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.coefficients.map((row) => (
                            <tr key={row.feature}>
                              <td className="font-mono text-xs">{row.feature}</td>
                              <td className="text-right font-mono text-xs">{formatNumber(row.coefficient, 3)}</td>
                              <td className="text-right font-mono text-xs">{formatNumber(row.oddsRatio, 2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : null}
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-4">
              <Metric label="Train rows" value={result.nTrain} />
              <Metric label="Dropped (incomplete)" value={result.dropped} />
              <Metric
                label={`5-fold CV ${result.cv?.metric ?? "accuracy"}`}
                value={result.cv ? `${formatPercent(result.cv.mean, 1)} ± ${formatPercent(result.cv.std, 1)}` : "off"}
                tone="violet"
              />
              <Metric label="Classes" value={result.labels.length} />
            </div>

            <div className="mt-4">
              <p className="fine mb-2">First 12 held-out predictions</p>
              <div className="scroll-area max-h-56 rounded-xl border border-line">
                <table className="table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Actual</th>
                      <th>Predicted</th>
                      {result.probabilities ? <th className="text-right">P(positive)</th> : null}
                      <th className="text-right">Correct</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.predicted.slice(0, 12).map((prediction, index) => (
                      <tr key={index}>
                        <td className="font-mono text-[11px] text-slate-600">{index + 1}</td>
                        <td className="font-mono text-xs">{result.labels[result.actual[index]]}</td>
                        <td className="font-mono text-xs">{result.labels[prediction]}</td>
                        {result.probabilities ? (
                          <td className="text-right font-mono text-xs">
                            {formatPercent(result.probabilities[index], 1)}
                          </td>
                        ) : null}
                        <td
                          className={cn(
                            "text-right font-mono text-xs",
                            prediction === result.actual[index] ? "text-emerald-300" : "text-rose-300",
                          )}
                        >
                          {prediction === result.actual[index] ? "yes" : "no"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Panel>
        ) : null}

        <Callout tone="warn" title="What a single split cannot tell you">
          One hold-out split is one sample. A high R² or accuracy here is not proof that the model
          generalises; that is why the 5-fold cross-validation band is reported next to it. These
          models are deliberately simple, and the datasets are synthetic.
        </Callout>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <FlaskConical className="h-3.5 w-3.5" aria-hidden />
          Deterministic: same dataset + seed + features ⇒ same split and same metrics.
        </div>
      </div>
    </div>
  );
}
