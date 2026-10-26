import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ModuleStatus } from "@/lib/site";
import { StatusDot } from "@/components/shared/ui";

const STATUS_LABEL: Record<ModuleStatus, string> = {
  live: "Live · tested",
  experimental: "Experimental",
  planned: "Planned",
};

export function ModuleHeader({
  eyebrow,
  title,
  description,
  status,
  priority,
  runMode,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  status: ModuleStatus;
  priority: "P0" | "P1" | "P2";
  runMode: "browser" | "server" | "hybrid";
  children?: ReactNode;
}) {
  return (
    <header className="animate-fade-up border-b border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent">
      <div className="shell py-8 sm:py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-accent-soft"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Dashboard
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-[15px]">{description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">
              <StatusDot status={status} />
              {STATUS_LABEL[status]}
            </span>
            <span className="chip chip-accent">{priority}</span>
            <span className="chip chip-violet">
              {runMode === "browser" ? "Runs in browser" : runMode === "server" ? "Server" : "Hybrid"}
            </span>
          </div>
        </div>

        {children ? <div className="mt-5">{children}</div> : null}
      </div>
    </header>
  );
}

export function NextModule({ href, label }: { href: string; label: string }) {
  return (
    <div className="shell pb-4">
      <Link
        href={href}
        className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm transition hover:border-accent/30 hover:bg-accent/[0.05]"
      >
        <span className="text-slate-400">Next module</span>
        <span className="flex items-center gap-2 font-medium text-slate-100">
          {label}
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
        </span>
      </Link>
    </div>
  );
}
