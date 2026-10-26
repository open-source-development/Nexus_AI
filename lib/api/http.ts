import { NextResponse } from "next/server";

export type ApiError = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export function jsonError(status: number, code: string, message: string, details?: unknown) {
  return NextResponse.json<ApiError>({ error: { code, message, details } }, { status });
}

/**
 * Reads and size-limits a JSON body. Returns a Response instead of throwing so
 * route handlers stay linear and errors stay consistent.
 */
export async function readJsonBody(
  request: Request,
  maxBytes: number,
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > maxBytes) {
    return {
      ok: false,
      response: jsonError(
        413,
        "payload_too_large",
        `Request body exceeds the ${maxBytes} byte limit.`,
      ),
    };
  }

  const raw = await request.text();
  if (raw.length > maxBytes) {
    return {
      ok: false,
      response: jsonError(413, "payload_too_large", `Request body exceeds the ${maxBytes} byte limit.`),
    };
  }

  try {
    return { ok: true, data: JSON.parse(raw) };
  } catch {
    return {
      ok: false,
      response: jsonError(400, "invalid_json", "Request body must be valid JSON."),
    };
  }
}

export function zodDetails(error: { issues: Array<{ path: PropertyKey[]; message: string }> }) {
  return error.issues.slice(0, 8).map((issue) => ({
    path: issue.path.map(String).join("."),
    message: issue.message,
  }));
}
