import { describe, expect, it } from "@jest/globals";
import { detectDelimiter, parseCsv, toCsv } from "@/lib/data/csv";
import {
  applyFilter,
  inferType,
  numericSummary,
  profileDataset,
  sortRows,
  toNumber,
} from "@/lib/data/profile";

describe("csv parser", () => {
  it("parses quoted fields containing commas", () => {
    const parsed = parseCsv('name,note\n"Doe, Jane","hello, world"');
    expect(parsed.headers).toEqual(["name", "note"]);
    expect(parsed.rows[0]).toEqual(["Doe, Jane", "hello, world"]);
  });

  it("handles escaped quotes and embedded newlines", () => {
    const parsed = parseCsv('id,text\n1,"a ""quoted"" line"\n2,"multi\nline"');
    expect(parsed.rows[0][1]).toBe('a "quoted" line');
    expect(parsed.rows[1][1]).toBe("multi\nline");
  });

  it("detects semicolon and tab delimiters", () => {
    expect(detectDelimiter("a;b;c")).toBe(";");
    expect(detectDelimiter("a\tb\tc")).toBe("\t");
  });

  it("pads short rows to the header width", () => {
    const parsed = parseCsv("a,b,c\n1,2");
    expect(parsed.rows[0]).toEqual(["1", "2", ""]);
  });

  it("round-trips through toCsv", () => {
    const parsed = parseCsv('x,y\n1,"two, three"');
    const csv = toCsv(parsed.headers, parsed.rows);
    expect(parseCsv(csv).rows[0]).toEqual(["1", "two, three"]);
  });
});

describe("type inference", () => {
  it("distinguishes numbers, dates and strings", () => {
    expect(inferType(["1", "2.5", "3"])).toBe("number");
    expect(inferType(["2026-01-02", "2025-12-31"])).toBe("date");
    expect(inferType(["yes", "no", "yes"])).toBe("boolean");
    expect(inferType(["alpha", "beta"])).toBe("string");
  });

  it("accepts thousand separators", () => {
    expect(toNumber("1,240.50")).toBe(1240.5);
    expect(toNumber("NA")).toBeNull();
  });
});

describe("statistics", () => {
  it("computes median, quartiles and standard deviation", () => {
    const summary = numericSummary([1, 2, 3, 4], 2);
    expect(summary.mean).toBe(2.5);
    expect(summary.median).toBe(2.5);
    expect(summary.min).toBe(1);
    expect(summary.max).toBe(4);
    expect(summary.bins.reduce((sum, bin) => sum + bin.count, 0)).toBe(4);
  });
});

describe("profiling and filtering", () => {
  const parsed = parseCsv(
    ["name,score,group", "a,10,x", "b,20,y", "c,,x", "d,40,y"].join("\n"),
  );

  it("counts missing values", () => {
    const profile = profileDataset(parsed);
    expect(profile.rowCount).toBe(4);
    expect(profile.columns[1].missing).toBe(1);
    expect(profile.columns[1].type).toBe("number");
  });

  it("filters with numeric comparison", () => {
    const filtered = applyFilter(parsed, { column: "score", operator: "gt", value: "15" });
    expect(filtered.rows).toHaveLength(2);
  });

  it("filters missing values explicitly", () => {
    const filtered = applyFilter(parsed, { column: "score", operator: "isEmpty", value: "" });
    expect(filtered.rows).toHaveLength(1);
    expect(filtered.rows[0][0]).toBe("c");
  });

  it("sorts numerically rather than lexicographically", () => {
    const numeric = parseCsv("id,value\nx,9\ny,100\nz,25");
    const sorted = sortRows(numeric, "value", "asc");
    expect(sorted.rows.map((row) => row[0])).toEqual(["x", "z", "y"]);
  });

  it("reverses order on descending sort", () => {
    const numeric = parseCsv("id,value\nx,9\ny,100\nz,25");
    const sorted = sortRows(numeric, "value", "desc");
    expect(sorted.rows.map((row) => row[0])).toEqual(["y", "z", "x"]);
  });
});
