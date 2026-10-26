import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, readJsonBody, zodDetails } from "@/lib/api/http";
import { parseCsv } from "@/lib/data/csv";
import { profileDataset } from "@/lib/data/profile";
import { clientKey, rateLimit } from "@/lib/limits/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  csv: z.string().min(2).max(200_000),
});

export async function POST(request: Request) {
  const limit = rateLimit(`profile:${clientKey(request)}`, 20, 60_000);
  if (!limit.allowed) {
    return jsonError(429, "rate_limited", "Too many requests. Try again shortly.");
  }

  const body = await readJsonBody(request, 220_000);
  if (!body.ok) return body.response;

  const parsed = schema.safeParse(body.data);
  if (!parsed.success) {
    return jsonError(400, "invalid_request", "CSV payload failed validation.", zodDetails(parsed.error));
  }

  const table = parseCsv(parsed.data.csv, { maxRows: 2000 });
  if (table.headers.length === 0) {
    return jsonError(400, "empty_dataset", "No header row was detected.");
  }

  const profile = profileDataset(table);

  return NextResponse.json({
    headers: table.headers,
    rowCount: table.rows.length,
    truncated: table.truncated,
    delimiter: table.delimiter,
    profile: {
      cells: profile.cells,
      missingCells: profile.missingCells,
      duplicateRows: profile.duplicateRows,
      columns: profile.columns.map((column) => ({
        name: column.name,
        type: column.type,
        missing: column.missing,
        unique: column.unique,
        numeric: column.numeric
          ? {
              min: column.numeric.min,
              max: column.numeric.max,
              mean: column.numeric.mean,
              median: column.numeric.median,
              std: column.numeric.std,
            }
          : undefined,
        topValues: column.topValues,
      })),
    },
  });
}
