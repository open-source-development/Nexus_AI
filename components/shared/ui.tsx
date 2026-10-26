import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function Panel({
  title,
  eyebrow,
  actions,
  children,
  className,
  bodyClassName,
  footer,
  id,
}: {
  title?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  footer?: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className={cn("panel", className)}>
      {title || eyebrow || actions ? (
        <div className="panel-head">
          <div className="min-w-0">
            {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
            {title ? <h2 className="panel-title mt-0.5">{title}</h2> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div className={cn("p-4 sm:p-5", bodyClassName)}>{children}</div>
      {footer ? <div className="border-t border-white/10 px-4 py-3 sm:px-5">{footer}</div> : null}
    </section>
  );
}

export function Metric({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "accent" | "violet" | "warn";
}) {
  return (
    <div
      className={cn(
        "stat",
        tone === "accent" && "border-accent/25 bg-accent/[0.07]",
        tone === "violet" && "border-violet/25 bg-violet/[0.07]",
        tone === "warn" && "border-amber/25 bg-amber/[0.07]",
      )}
    >
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      {hint ? <p className="mt-0.5 text-[11px] text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function MetricGrid({
  children,
  cols = 4,
}: {
  children: ReactNode;
  cols?: 2 | 3 | 4 | 5;
}) {
  return (
    <div
      className={cn(
        "grid gap-2.5",
        cols === 2 && "sm:grid-cols-2",
        cols === 3 && "sm:grid-cols-2 lg:grid-cols-3",
        cols === 4 && "grid-cols-2 lg:grid-cols-4",
        cols === 5 && "grid-cols-2 lg:grid-cols-5",
      )}
    >
      {children}
    </div>
  );
}

export function Callout({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: "info" | "warn" | "danger" | "ok";
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const Icon =
    tone === "ok" ? CheckCircle2 : tone === "warn" ? AlertTriangle : tone === "danger" ? ShieldAlert : Info;

  return (
    <div
      className={cn(
        "rounded-xl border px-3.5 py-3 text-sm",
        tone === "info" && "border-white/10 bg-white/[0.03] text-slate-300",
        tone === "ok" && "border-emerald-400/25 bg-emerald-400/[0.07] text-emerald-100",
        tone === "warn" && "border-amber/30 bg-amber/[0.08] text-amber-100",
        tone === "danger" && "border-rose-400/30 bg-rose-400/[0.08] text-rose-100",
        className,
      )}
    >
      <div className="flex gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 flex-none opacity-80" aria-hidden />
        <div className="min-w-0">
          {title ? <p className="font-medium">{title}</p> : null}
          {children ? (
            <div className={cn(typeof title === "string" ? "mt-1" : "", "leading-relaxed opacity-90")}>
              {children}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-8 text-center">
      <p className="text-sm font-medium text-slate-300">{title}</p>
      {body ? <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">{body}</p> : null}
    </div>
  );
}

export function CodeBlock({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <pre
      className={cn(
        "scroll-area max-h-80 overflow-auto rounded-xl border border-white/10 bg-ink-950/80 p-3 font-mono text-xs leading-relaxed text-slate-300",
        className,
      )}
    >
      {children}
    </pre>
  );
}

export function StatusDot({ status }: { status: "live" | "experimental" | "planned" }) {
  const tone =
    status === "live"
      ? "bg-emerald-400"
      : status === "experimental"
        ? "bg-amber"
        : "bg-slate-500";
  return <span className={cn("inline-block h-1.5 w-1.5 rounded-full", tone)} aria-hidden />;
}
