"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Keep the console output useful without leaking payloads or secrets.
    console.error("Route error:", error.message);
  }, [error]);

  return (
    <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-rose-400/30 bg-rose-400/10 text-rose-300">
        <AlertTriangle className="h-5 w-5" aria-hidden />
      </span>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Something failed in this route</h1>
      <p className="muted mt-2 max-w-md">
        The error was caught before it reached the browser as an unhandled crash. Retry the view, or
        go back to the dashboard and pick another module.
      </p>
      {error.digest ? (
        <p className="fine mt-2 font-mono">reference: {error.digest}</p>
      ) : null}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <button type="button" className="btn btn-primary" onClick={reset}>
          <RotateCcw className="h-4 w-4" aria-hidden />
          Try again
        </button>
        <Link href="/" className="btn">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
