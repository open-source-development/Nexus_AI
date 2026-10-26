/**
 * RFC 4180–style CSV parsing without a dependency.
 * Handles quoted fields, escaped quotes ("") and newlines inside quotes.
 */

export type ParsedCsv = {
  headers: string[];
  rows: string[][];
  delimiter: string;
  truncated: boolean;
};

const CANDIDATE_DELIMITERS = [",", ";", "\t", "|"] as const;

export function detectDelimiter(sample: string): string {
  const firstLine =
    sample
      .split(/\r?\n/)
      .find((line) => line.trim().length > 0) ?? "";

  let best: string = ",";
  let bestCount = -1;
  for (const candidate of CANDIDATE_DELIMITERS) {
    const count = firstLine.split(candidate).length - 1;
    if (count > bestCount) {
      best = candidate;
      bestCount = count;
    }
  }
  return best;
}

export function parseCsv(
  input: string,
  options: { delimiter?: string; maxRows?: number } = {},
): ParsedCsv {
  const text = input.replace(/^\uFEFF/, "");
  const delimiter = options.delimiter ?? detectDelimiter(text);
  const maxRows = options.maxRows ?? 5000;

  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let truncated = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"' && field.length === 0) {
      inQuotes = true;
    } else if (char === delimiter) {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      if (rows.length > maxRows) {
        truncated = true;
        break;
      }
    } else if (char !== "\r") {
      field += char;
    }
  }

  if (!truncated && (field.length > 0 || row.length > 0)) {
    row.push(field);
    rows.push(row);
  }

  const nonEmpty = rows.filter((r) => r.some((cell) => cell.trim() !== ""));
  const [headerRow = [], ...dataRows] = nonEmpty;
  const headers = headerRow.map((h, i) => h.trim() || `column_${i + 1}`);

  return {
    headers,
    rows: dataRows.map((r) => {
      const out = r.slice(0, headers.length);
      while (out.length < headers.length) out.push("");
      return out;
    }),
    delimiter,
    truncated,
  };
}

export function toRecords(parsed: ParsedCsv): Array<Record<string, string>> {
  return parsed.rows.map((row) => {
    const record: Record<string, string> = {};
    parsed.headers.forEach((header, i) => {
      record[header] = row[i] ?? "";
    });
    return record;
  });
}

export function toCsv(headers: string[], rows: string[][], delimiter = ","): string {
  const escape = (value: string) =>
    /[",\n\r]|^\s|\s$/.test(value) || value.includes(delimiter)
      ? `"${value.replace(/"/g, '""')}"`
      : value;

  return [headers.map(escape).join(delimiter), ...rows.map((r) => r.map(escape).join(delimiter))].join(
    "\n",
  );
}
