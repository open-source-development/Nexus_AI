"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDownUp, Filter, RotateCcw, Upload } from "lucide-react";
import { Callout, EmptyState, Metric, MetricGrid, Panel } from "@/components/shared/ui";
import { Tabs, TabPanel, type TabItem } from "@/components/shared/Tabs";
import { parseCsv } from "@/lib/data/csv";
import {
  applyFilter,
  isMissing,
  profileDataset,
  sortRows,
  type DatasetProfile,
  type Filter as DataFilter,
  type FilterOperator,
} from "@/lib/data/profile";
import { formatBytes, formatNumber, formatPercent, truncate } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

type TabId = "table" | "columns" | "distributions" | "missing";

const TABS: TabItem<TabId>[] = [
  { id: "table", label: "Records" },
  { id: "columns", label: "Columns" },
  { id: "distributions", label: "Distributions" },
  { id: "missing", label: "Missingness" },
];

const OPERATORS: Array<{ id: FilterOperator; label: string }> = [
  { id: "contains", label: "contains" },
  { id: "equals", label: "equals" },
  { id: "notEquals", label: "does not equal" },
  { id: "gt", label: "greater than" },
  { id: "lt", label: "less than" },
  { id: "isEmpty", label: "is missing" },
  { id: "isNotEmpty", label: "is present" },
];

const PAGE_SIZE = 20;
const MAX_FILE_BYTES = 1_000_000;

const TYPE_TONE: Record<string, string> = {
  number: "border-accent/30 bg-accent/10 text-accent-soft",
  string: "border-line bg-surface-hover text-slate-300",
  boolean: "border-violet/30 bg-violet/10 text-violet-soft",
  date: "border-amber/30 bg-amber/10 text-amber-200",
};

export function DataExplorer() {
  const [text, setText] = useState("");
  const [datasetName, setDatasetName] = useState("study_sessions.csv");
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("table");
  const [page, setPage] = useState(0);

  const [filterColumn, setFilterColumn] = useState("");
  const [operator, setOperator] = useState<FilterOperator>("contains");
  const [filterValue, setFilterValue] = useState("");

  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const [distColumn, setDistColumn] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function loadSample(file: string) {
    setError(null);
    try {
      const response = await fetch(`/sample-data/${file}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const body = await response.text();
      setText(body);
      setDatasetName(file);
      setFilterColumn("");
      setFilterValue("");
      setSortKey(null);
      setPage(0);
    } catch {
      setError("Could not load the sample dataset. Check that the file exists in public/sample-data.");
    }
  }

  useEffect(() => {
    void loadSample("study_sessions.csv");
  }, []);

  const parsed = useMemo(() => {
    if (!text.trim()) return { headers: [], rows: [], delimiter: ",", truncated: false };
    return parseCsv(text, { maxRows: 2000 });
  }, [text]);

  const activeFilter: DataFilter | null = useMemo(() => {
    if (!filterColumn) return null;
    const needsValue = operator !== "isEmpty" && operator !== "isNotEmpty";
    if (needsValue && filterValue.trim() === "") return null;
    return { column: filterColumn, operator, value: filterValue };
  }, [filterColumn, operator, filterValue]);

  const filtered = useMemo(() => applyFilter(parsed, activeFilter), [parsed, activeFilter]);
  const sorted = useMemo(
    () => (sortKey ? sortRows(filtered, sortKey, sortDir) : filtered),
    [filtered, sortKey, sortDir],
  );
  const profile: DatasetProfile = useMemo(() => profileDataset(filtered), [filtered]);

  const pageCount = Math.max(1, Math.ceil(sorted.rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const pageRows = sorted.rows.slice(currentPage * PAGE_SIZE, currentPage * PAGE_SIZE + PAGE_SIZE);

  const numericCols = profile.columns.filter((c) => c.type === "number" && c.numeric);
  const categoricalCols = profile.columns.filter((c) => c.type !== "number");

  const selectedDist =
    profile.columns.find((c) => c.name === distColumn) ?? numericCols[0] ?? profile.columns[0];

  useEffect(() => {
    setPage(0);
  }, [filterColumn, operator, filterValue, sortKey, sortDir, text]);

  function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setError(`File is ${formatBytes(file.size)}. The limit is ${formatBytes(MAX_FILE_BYTES)} for this demo.`);
      return;
    }
    if (!/\.csv$|\.tsv$|\.txt$/i.test(file.name)) {
      setError("Only .csv, .tsv and .txt files are accepted. The parser does not guess from MIME type alone.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setText(String(reader.result ?? ""));
      setDatasetName(file.name);
      setError(null);
      setFilterColumn("");
      setFilterValue("");
      setPage(0);
    };
    reader.onerror = () => setError("The browser could not read that file.");
    reader.readAsText(file);
  }

  function toggleSort(column: string) {
    if (sortKey === column) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(column);
      setSortDir("asc");
    }
  }

  const missingRate = profile.cells ? profile.missingCells / profile.cells : 0;
  const visible = sorted.rows.length;

  return (
    <div className="shell grid gap-4 py-6">
      <Panel
        eyebrow="Dataset"
        title={datasetName}
        actions={
          <>
            <button type="button" className="btn btn-sm" onClick={() => void loadSample("study_sessions.csv")}>
              Study sessions
            </button>
            <button type="button" className="btn btn-sm" onClick={() => void loadSample("retention.csv")}>
              Retention
            </button>
            <button type="button" className="btn btn-sm" onClick={() => fileRef.current?.click()}>
              <Upload className="h-3.5 w-3.5" aria-hidden />
              Upload CSV
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.tsv,.txt,text/csv"
              className="sr-only"
              onChange={handleUpload}
              aria-label="Upload a CSV file"
            />
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setFilterColumn("");
                setFilterValue("");
                setSortKey(null);
                setPage(0);
                setError(null);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              Reset view
            </button>
          </>
        }
        footer={
          <p className="fine">
            {datasetName} · delimiter <code className="font-mono">&quot;{parsed.delimiter === "\t" ? "\\t" : parsed.delimiter}&quot;</code> ·{" "}
            {parsed.truncated ? "truncated to the first 2,000 rows" : "all rows parsed"} · files are
            processed in your browser and never uploaded.
          </p>
        }
      >
        {error ? (
          <Callout tone="danger" title="Could not load data">
            <p>{error}</p>
          </Callout>
        ) : null}

        <MetricGrid cols={5}>
          <Metric label="Rows" value={formatNumber(profile.rowCount, 0)} />
          <Metric label="Columns" value={formatNumber(profile.columnCount, 0)} />
          <Metric label="Visible after filter" value={formatNumber(visible, 0)} tone="accent" />
          <Metric label="Missing cells" value={formatPercent(missingRate, 1)} />
          <Metric label="Duplicate rows" value={formatNumber(profile.duplicateRows, 0)} />
        </MetricGrid>

        <div className="mt-4 flex flex-wrap items-end gap-2">
          <div className="min-w-[10rem] flex-1">
            <label htmlFor="filter-column" className="label">
              Filter column
            </label>
            <select
              id="filter-column"
              className="input"
              value={filterColumn}
              onChange={(e) => setFilterColumn(e.target.value)}
            >
              <option value="">No filter</option>
              {profile.columns.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.type})
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-[9rem] flex-1">
            <label htmlFor="filter-operator" className="label">
              Operator
            </label>
            <select
              id="filter-operator"
              className="input"
              value={operator}
              onChange={(e) => setOperator(e.target.value as FilterOperator)}
              disabled={!filterColumn}
            >
              {OPERATORS.map((op) => (
                <option key={op.id} value={op.id}>
                  {op.label}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-[10rem] flex-1">
            <label htmlFor="filter-value" className="label">
              Value
            </label>
            <input
              id="filter-value"
              className="input"
              value={filterValue}
              onChange={(e) => setFilterValue(e.target.value)}
              placeholder={operator === "gt" || operator === "lt" ? "number" : "text"}
              disabled={!filterColumn || operator === "isEmpty" || operator === "isNotEmpty"}
            />
          </div>

          <div className="flex items-center gap-2 pb-0.5">
            <span className="chip">
              <Filter className="h-3 w-3" aria-hidden />
              {activeFilter ? `${visible} / ${parsed.rows.length}` : "unfiltered"}
            </span>
          </div>
        </div>
      </Panel>

      <Panel
        eyebrow="Profile"
        title="Computed from the filtered view"
        actions={<Tabs items={TABS} value={tab} onChange={setTab} />}
      >
        {parsed.headers.length === 0 ? (
          <EmptyState title="No dataset loaded" body="Choose a sample or upload a CSV file." />
        ) : null}

        {tab === "table" && parsed.headers.length > 0 ? (
          <TabPanel>
            <div className="scroll-area max-h-[32rem] rounded-xl border border-line">
              <table className="table">
                <thead>
                  <tr>
                    <th className="w-10 text-slate-500">#</th>
                    {parsed.headers.map((header) => (
                      <th key={header}>
                        <button
                          type="button"
                          onClick={() => toggleSort(header)}
                          className="flex items-center gap-1 text-left hover:text-slate-100"
                        >
                          {header}
                          <ArrowDownUp
                            className={cn(
                              "h-3 w-3",
                              sortKey === header ? "text-accent" : "text-slate-600",
                            )}
                            aria-hidden
                          />
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((row, rowIndex) => (
                    <tr key={`${currentPage}-${rowIndex}`}>
                      <td className="font-mono text-[11px] text-slate-600">
                        {currentPage * PAGE_SIZE + rowIndex + 1}
                      </td>
                      {row.map((cell, cellIndex) => (
                        <td
                          key={cellIndex}
                          className={cn(
                            "max-w-[18rem] truncate font-mono text-xs",
                            isMissing(cell) && "italic text-slate-600",
                          )}
                          title={cell}
                        >
                          {isMissing(cell) ? "missing" : cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="fine">
                Showing {sorted.rows.length === 0 ? 0 : currentPage * PAGE_SIZE + 1}–
                {Math.min((currentPage + 1) * PAGE_SIZE, sorted.rows.length)} of {sorted.rows.length}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={currentPage === 0}
                >
                  Previous
                </button>
                <span className="fine px-2">
                  {currentPage + 1} / {pageCount}
                </span>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                  disabled={currentPage >= pageCount - 1}
                >
                  Next
                </button>
              </div>
            </div>
          </TabPanel>
        ) : null}

        {tab === "columns" ? (
          <TabPanel>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {profile.columns.map((column) => (
                <div key={column.name} className="rounded-xl border border-line bg-inset p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate font-mono text-sm text-slate-100" title={column.name}>
                      {column.name}
                    </p>
                    <span className={cn("chip uppercase", TYPE_TONE[column.type])}>{column.type}</span>
                  </div>
                  <dl className="mt-2 grid grid-cols-3 gap-1 text-[11px]">
                    <div>
                      <dt className="text-slate-500">Present</dt>
                      <dd className="font-mono text-slate-300">{column.nonNull}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Missing</dt>
                      <dd className="font-mono text-slate-300">{column.missing}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Unique</dt>
                      <dd className="font-mono text-slate-300">{column.unique}</dd>
                    </div>
                  </dl>

                  {column.numeric ? (
                    <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 border-t border-line-soft pt-2 text-[11px]">
                      <span className="text-slate-500">mean</span>
                      <span className="text-right font-mono text-slate-300">
                        {formatNumber(column.numeric.mean, 2)}
                      </span>
                      <span className="text-slate-500">median</span>
                      <span className="text-right font-mono text-slate-300">
                        {formatNumber(column.numeric.median, 2)}
                      </span>
                      <span className="text-slate-500">std</span>
                      <span className="text-right font-mono text-slate-300">
                        {formatNumber(column.numeric.std, 2)}
                      </span>
                      <span className="text-slate-500">range</span>
                      <span className="text-right font-mono text-slate-300">
                        {formatNumber(column.numeric.min, 1)} – {formatNumber(column.numeric.max, 1)}
                      </span>
                    </div>
                  ) : (
                    <div className="mt-2 border-t border-line-soft pt-2">
                      {column.topValues?.slice(0, 4).map((entry) => (
                        <div key={entry.value} className="flex justify-between gap-2 text-[11px]">
                          <span className="truncate text-slate-400" title={entry.value}>
                            {truncate(entry.value, 22)}
                          </span>
                          <span className="font-mono text-slate-300">{entry.count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabPanel>
        ) : null}

        {tab === "distributions" ? (
          <TabPanel>
            {profile.columns.length === 0 ? (
              <EmptyState title="Nothing to plot" />
            ) : (
              <>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="fine">Column</span>
                  <select
                    className="input max-w-xs"
                    value={selectedDist?.name ?? ""}
                    onChange={(e) => setDistColumn(e.target.value)}
                    aria-label="Distribution column"
                  >
                    {profile.columns.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name} ({c.type})
                      </option>
                    ))}
                  </select>
                  <span className="chip">
                    {selectedDist?.numeric ? "histogram · 10 bins" : "top 8 categories"}
                  </span>
                  {numericCols.length === 0 ? (
                    <span className="chip chip-violet">no numeric columns</span>
                  ) : null}
                  {categoricalCols.length === 0 ? (
                    <span className="chip chip-violet">no categorical columns</span>
                  ) : null}
                </div>

                <div className="h-[22rem] w-full rounded-xl border border-line bg-inset p-3">
                  {selectedDist?.numeric ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={selectedDist.numeric.bins.map((bin, i) => ({
                          label: `${formatNumber(bin.start, 1)}–${formatNumber(bin.end, 1)}`,
                          count: bin.count,
                          fill: i % 2 === 0 ? "var(--c-chart-accent)" : "var(--c-chart-violet)",
                        }))}
                        margin={{ top: 8, right: 12, bottom: 24, left: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: "var(--c-chart-muted)", fontSize: 10 }}
                          stroke="var(--c-chart-grid)"
                          interval={0}
                          angle={-20}
                          textAnchor="end"
                          height={50}
                        />
                        <YAxis
                          allowDecimals={false}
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
                          labelStyle={{ color: "var(--c-chart-label)" }}
                        />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                          {selectedDist.numeric.bins.map((_, i) => (
                            <Cell key={i} fill={i % 2 === 0 ? "var(--c-chart-accent)" : "var(--c-chart-violet)"} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={(selectedDist?.topValues ?? []).map((entry) => ({
                          label: truncate(entry.value, 16),
                          count: entry.count,
                        }))}
                        margin={{ top: 8, right: 12, bottom: 40, left: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: "var(--c-chart-muted)", fontSize: 10 }}
                          stroke="var(--c-chart-grid)"
                          interval={0}
                          angle={-25}
                          textAnchor="end"
                          height={60}
                        />
                        <YAxis
                          allowDecimals={false}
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
                        <Bar dataKey="count" fill="var(--c-chart-accent)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {selectedDist?.numeric ? (
                  <MetricGrid cols={4}>
                    <Metric label="Min" value={formatNumber(selectedDist.numeric.min, 2)} />
                    <Metric label="Q1" value={formatNumber(selectedDist.numeric.q1, 2)} />
                    <Metric label="Median" value={formatNumber(selectedDist.numeric.median, 2)} tone="accent" />
                    <Metric label="Q3" value={formatNumber(selectedDist.numeric.q3, 2)} />
                  </MetricGrid>
                ) : null}
              </>
            )}
          </TabPanel>
        ) : null}

        {tab === "missing" ? (
          <TabPanel>
            <div className="grid gap-2">
              {profile.columns.map((column) => {
                const rate = profile.rowCount ? column.missing / profile.rowCount : 0;
                return (
                  <div key={column.name} className="grid grid-cols-[minmax(0,12rem)_1fr_4rem] items-center gap-3">
                    <span className="truncate font-mono text-xs text-slate-300">{column.name}</span>
                    <span className="h-2 overflow-hidden rounded-full bg-surface-hover">
                      <span
                        className={cn(
                          "block h-full rounded-full",
                          rate > 0.2 ? "bg-rose-400" : rate > 0.05 ? "bg-amber" : "bg-emerald-400",
                        )}
                        style={{ width: `${Math.max(rate * 100, rate > 0 ? 2 : 0)}%` }}
                      />
                    </span>
                    <span className="text-right font-mono text-[11px] text-slate-400">
                      {formatPercent(rate, 1)}
                    </span>
                  </div>
                );
              })}
            </div>
            <Callout tone="warn" className="mt-4" title="Missing values are not silently filled">
              This explorer reports missingness but never imputes it. Imputation belongs in a modelling
              pipeline, where it must be fitted on the training split only — otherwise information
              leaks from test rows into training.
            </Callout>
          </TabPanel>
        ) : null}
      </Panel>
    </div>
  );
}
