"use client";

import { useMemo, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Callout, Metric, MetricGrid, Panel } from "@/components/shared/ui";
import { formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

type Matrix = number[][];
type Op = "add" | "matmul" | "relu" | "softmax" | "gradient";

const A: Matrix = [
  [1, 2],
  [3, 4],
];

const B: Matrix = [
  [5, 6],
  [7, 8],
];

function matAdd(a: Matrix, b: Matrix): Matrix {
  return a.map((row, i) => row.map((value, j) => value + b[i][j]));
}

function matMul(a: Matrix, b: Matrix): Matrix {
  const rows = a.length;
  const cols = b[0].length;
  const inner = b.length;
  const out: Matrix = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      let sum = 0;
      for (let k = 0; k < inner; k++) sum += a[i][k] * b[k][j];
      out[i][j] = sum;
    }
  }
  return out;
}

function relu(a: Matrix): Matrix {
  return a.map((row) => row.map((value) => Math.max(0, value)));
}

function softmaxRow(row: number[]): number[] {
  const max = Math.max(...row);
  const exps = row.map((value) => Math.exp(value - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  return exps.map((value) => value / total);
}

function softmax(a: Matrix): Matrix {
  return a.map((row) => softmaxRow(row));
}

function gradientOfSumSquares(a: Matrix): Matrix {
  // d/dx sum(x^2) = 2x
  return a.map((row) => row.map((value) => 2 * value));
}

function matrixText(m: Matrix): string {
  return m.map((row) => `[${row.map((v) => formatNumber(v, 4)).join(", ")}]`).join("\n");
}

export function TensorFlowLab() {
  const [op, setOp] = useState<Op>("matmul");
  const [inputA, setInputA] = useState("1,2\n3,4");
  const [inputB, setInputB] = useState("5,6\n7,8");
  const [error, setError] = useState<string | null>(null);

  const tensors = useMemo<{ a: Matrix; b: Matrix } | { error: string }>(() => {
    try {
      const parse = (raw: string, name: string): Matrix => {
        const rows = raw
          .trim()
          .split(/\n+/)
          .map((line) => line.split(/[,\s]+/).map((value) => Number(value.trim())));
        if (rows.length === 0 || rows.some((row) => row.length === 0 || row.some((value) => !Number.isFinite(value)))) {
          throw new Error(`${name} must contain numbers.`);
        }
        const width = rows[0].length;
        if (rows.some((row) => row.length !== width)) {
          throw new Error(`${name} rows must have the same length.`);
        }
        return rows;
      };
      return { a: parse(inputA, "Tensor A"), b: parse(inputB, "Tensor B") };
    } catch (err) {
      return { error: err instanceof Error ? err.message : "Invalid tensor." };
    }
  }, [inputA, inputB]);

  const result = useMemo(() => {
    if ("error" in tensors) return { error: tensors.error };
    const { a, b } = tensors;
    if (op === "add") {
      if (a.length !== b.length || a[0].length !== b[0].length) return { error: "Add needs equal shapes." };
      return { output: matAdd(a, b), note: "Elementwise addition" };
    }
    if (op === "matmul") {
      if (a[0].length !== b.length) return { error: "matmul needs A.columns = B.rows." };
      return { output: matMul(a, b), note: "Matrix multiplication" };
    }
    if (op === "relu") return { output: relu(a), note: "max(0, x)" };
    if (op === "softmax") return { output: softmax(a), note: "Row-wise softmax" };
    return { output: gradientOfSumSquares(a), note: "d/dx sum(x²) = 2x" };
  }, [op, tensors]);

  function reset() {
    setOp("matmul");
    setInputA("1,2\n3,4");
    setInputB("5,6\n7,8");
    setError(null);
  }

  return (
    <div className="shell grid gap-4 py-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <Panel eyebrow="TensorFlow-style" title="Tensor inputs">
          <div className="grid gap-3">
            <label className="grid gap-1">
              <span className="label">Tensor A</span>
              <textarea
                className="input min-h-[72px] font-mono"
                value={inputA}
                onChange={(e) => setInputA(e.target.value)}
              />
            </label>
            <label className="grid gap-1">
              <span className="label">Tensor B</span>
              <textarea
                className="input min-h-[72px] font-mono"
                value={inputB}
                onChange={(e) => setInputB(e.target.value)}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["add", "matmul", "relu", "softmax", "gradient"] as Op[]).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  className={cn(
                    "btn btn-sm",
                    kind === "gradient" && "col-span-2",
                    op === kind && "border-accent/40 bg-accent/10 text-accent-soft",
                  )}
                  onClick={() => setOp(kind)}
                >
                  {kind}
                </button>
              ))}
            </div>
            <button type="button" className="btn" onClick={reset}>
              <RotateCcw className="h-4 w-4" aria-hidden />
              Reset tensors
            </button>
            {error ? <Callout tone="danger" title="Invalid input">{error}</Callout> : null}
          </div>
        </Panel>

        <Callout tone="info" title="What this teaches">
          Tensors are n-dimensional arrays. TensorFlow adds automatic differentiation and device placement;
          here the same shapes, broadcasting rules and maths run in plain TypeScript.
        </Callout>
      </div>

      <div className="grid content-start gap-4">
        <Panel eyebrow="Execution" title={op === "gradient" ? "Gradient of sum(x²)" : `Operation: ${op}`}>
          {"error" in result ? (
            <Callout tone="danger" title="Operation failed">{result.error}</Callout>
          ) : (
            <div className="grid gap-4">
              <MetricGrid cols={3}>
                <Metric label="Operation" value={op} />
                <Metric label="Output shape" value={`${result.output.length} × ${result.output[0].length}`} />
                <Metric label="Rule" value={result.note} />
              </MetricGrid>

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <p className="label">Input A</p>
                  <pre className="scroll-area rounded-xl border border-white/10 bg-ink-950/40 p-3 font-mono text-xs text-slate-300">
                    {matrixText("a" in tensors ? tensors.a : A)}
                  </pre>
                </div>
                <div>
                  <p className="label">Output</p>
                  <pre className="scroll-area rounded-xl border border-white/10 bg-ink-950/40 p-3 font-mono text-xs text-slate-300">
                    {matrixText(result.output)}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
