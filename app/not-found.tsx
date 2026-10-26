import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="shell flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl border border-accent/30 bg-accent/10 text-accent-soft">
        <Compass className="h-5 w-5" aria-hidden />
      </span>
      <p className="eyebrow mt-4">404</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
        This route is not part of the laboratory
      </h1>
      <p className="muted mt-2 max-w-md">
        The page you requested does not exist. Every implemented module is reachable from the
        dashboard navigation.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Link href="/" className="btn btn-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to dashboard
        </Link>
        <Link href="/architecture" className="btn">
          See what is implemented
        </Link>
      </div>
    </div>
  );
}
