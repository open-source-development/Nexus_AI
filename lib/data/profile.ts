import type { ParsedCsv } from "./csv";

export type ColumnType = "number" | "boolean" | "date" | "string";

export type NumericSummary = {
  min: number;
  max: number;
  mean: number;
  median: number;
  std: number;
  q1: number;
  q3: number;
  bins: Array<{ start: number; end: number; count: number }>;
};

export type ColumnProfile = {
  name: string;
  index: number;
  type: ColumnType;
  nonNull: number;
  missing: number;
  unique: number;
  examples: string[];
  numeric?: NumericSummary;
  topValues?: Array<{ value: string; count: number }>;
};

export type DatasetProfile = {
  rowCount: number;
  columnCount: number;
  cells: number;
  missingCells: number;
  duplicateRows: number;
  columns: ColumnProfile[];
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2})?)?$/;
const BOOLEAN_VALUES = new Set(["true", "false", "yes", "no", "0", "1", "y", "n"]);

export function isMissing(value: string): boolean {
  const trimmed = value.trim();
  return trimmed === "" || trimmed.toLowerCase() === "null" || trimmed.toLowerCase() === "na" || trimmed === "—";
}

export function inferType(values: readonly string[]): ColumnType {
  const present = values.filter((v) => !isMissing(v));
  if (present.length === 0) return "string";

  const numeric = present.filter((v) => Number.isFinite(Number(v.trim().replace(/,/g, ""))));
  if (numeric.length === present.length) return "number";

  const dates = present.filter((v) => DATE_PATTERN.test(v.trim()) && !Number.isNaN(Date.parse(v.trim())));
  if (dates.length === present.length) return "date";

  const booleans = present.filter((v) => BOOLEAN_VALUES.has(v.trim().toLowerCase()));
  // "0" and "1" are numeric — require at least one word-like boolean.
  if (
    booleans.length === present.length &&
    present.some((v) => ["true", "false", "yes", "no", "y", "n"].includes(v.trim().toLowerCase()))
  ) {
    return "boolean";
  }

  return "string";
}

export function toNumber(value: string): number | null {
  if (isMissing(value)) return null;
  const parsed = Number(value.trim().replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}

function quantile(sorted: readonly number[], q: number): number {
  if (sorted.length === 0) return NaN;
  if (sorted.length === 1) return sorted[0];
  const position = (sorted.length - 1) * q;
  const base = Math.floor(position);
  const rest = position - base;
  const next = sorted[base + 1];
  return next === undefined ? sorted[base] : sorted[base] + rest * (next - sorted[base]);
}

export function numericSummary(values: readonly number[], binCount = 10): NumericSummary {
  const sorted = values.slice().sort((a, b) => a - b);
  const n = sorted.length;
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = n ? sum / n : NaN;
  const variance = n > 1 ? sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1) : 0;

  const min = n ? sorted[0] : NaN;
  const max = n ? sorted[n - 1] : NaN;
  const width = (max - min) / binCount || 1;

  const bins = Array.from({ length: binCount }, (_, i) => ({
    start: min + i * width,
    end: i === binCount - 1 ? max : min + (i + 1) * width,
    count: 0,
  }));

  for (const value of sorted) {
    const index = Math.min(binCount - 1, Math.max(0, Math.floor((value - min) / width)));
    bins[index].count += 1;
  }

  return {
    min,
    max,
    mean,
    median: quantile(sorted, 0.5),
    std: Math.sqrt(variance),
    q1: quantile(sorted, 0.25),
    q3: quantile(sorted, 0.75),
    bins,
  };
}

export function profileColumn(parsed: ParsedCsv, index: number): ColumnProfile {
  const name = parsed.headers[index] ?? `column_${index + 1}`;
  const raw = parsed.rows.map((row) => row[index] ?? "");
  const present = raw.filter((v) => !isMissing(v));
  const type = inferType(raw);
  const counts = new Map<string, number>();
  for (const value of present) {
    const key = value.trim();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const profile: ColumnProfile = {
    name,
    index,
    type,
    nonNull: present.length,
    missing: raw.length - present.length,
    unique: counts.size,
    examples: [...counts.keys()].slice(0, 3),
  };

  if (type === "number") {
    const numbers = present.map(toNumber).filter((v): v is number => v !== null);
    profile.numeric = numericSummary(numbers);
  } else {
    profile.topValues = [...counts.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
      .slice(0, 8);
  }

  return profile;
}

export function profileDataset(parsed: ParsedCsv): DatasetProfile {
  const cells = parsed.rows.length * parsed.headers.length;
  let missingCells = 0;
  for (const row of parsed.rows) {
    for (const cell of row) if (isMissing(cell)) missingCells += 1;
  }

  const seen = new Set<string>();
  let duplicateRows = 0;
  for (const row of parsed.rows) {
    const key = row.join("\u0000");
    if (seen.has(key)) duplicateRows += 1;
    else seen.add(key);
  }

  return {
    rowCount: parsed.rows.length,
    columnCount: parsed.headers.length,
    cells,
    missingCells,
    duplicateRows,
    columns: parsed.headers.map((_, i) => profileColumn(parsed, i)),
  };
}

export type FilterOperator =
  | "contains"
  | "equals"
  | "notEquals"
  | "gt"
  | "lt"
  | "isEmpty"
  | "isNotEmpty";

export type Filter = {
  column: string;
  operator: FilterOperator;
  value: string;
};

export function applyFilter(parsed: ParsedCsv, filter: Filter | null): ParsedCsv {
  if (!filter) return parsed;
  const index = parsed.headers.indexOf(filter.column);
  if (index === -1) return parsed;

  const needle = filter.value.trim().toLowerCase();

  const rows = parsed.rows.filter((row) => {
    const cell = row[index] ?? "";
    const value = cell.trim();
    switch (filter.operator) {
      case "contains":
        return value.toLowerCase().includes(needle);
      case "equals":
        return value.toLowerCase() === needle;
      case "notEquals":
        return value.toLowerCase() !== needle;
      case "gt":
        return toNumber(value) !== null && toNumber(value)! > Number(filter.value);
      case "lt":
        return toNumber(value) !== null && toNumber(value)! < Number(filter.value);
      case "isEmpty":
        return isMissing(value);
      case "isNotEmpty":
        return !isMissing(value);
      default:
        return true;
    }
  });

  return { ...parsed, rows };
}

export function sortRows(
  parsed: ParsedCsv,
  column: string,
  direction: "asc" | "desc",
): ParsedCsv {
  const index = parsed.headers.indexOf(column);
  if (index === -1) return parsed;

  const rows = parsed.rows.slice().sort((a, b) => {
    const left = a[index] ?? "";
    const right = b[index] ?? "";
    const leftNum = toNumber(left);
    const rightNum = toNumber(right);

    let comparison: number;
    if (leftNum !== null && rightNum !== null) comparison = leftNum - rightNum;
    else comparison = left.localeCompare(right);

    return direction === "asc" ? comparison : -comparison;
  });

  return { ...parsed, rows };
}

export function numericColumns(profile: DatasetProfile): ColumnProfile[] {
  return profile.columns.filter((c) => c.type === "number" && c.numeric);
}
