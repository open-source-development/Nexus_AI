import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Lock,
  Repeat2,
  ShieldCheck,
  TestTube2,
} from "lucide-react";
import { MODULES, PILLARS, SITE } from "@/lib/site";
import { ModuleIcon } from "@/components/shared/ModuleIcon";
import { Callout, Metric, MetricGrid, Panel, StatusDot } from "@/components/shared/ui";
import { cn } from "@/lib/utils/cn";

const STATUS_LABEL = {
  live: "Live · tested",
  experimental: "Experimental",
  planned: "Planned",
} as const;

const GATES = [
  {
    id: "P0",
    title: "First working public release",
    items: ["Dashboard + navigation", "NLP Playground", "Data Explorer", "Deterministic workflows", "Tests + deployment"],
    tone: "border-accent/30 bg-accent/[0.06]",
  },
  {
    id: "P1",
    title: "Complete portfolio MVP",
    items: ["ML Model Studio", "Deep Learning Lab", "Transformer Lab", "Agent and chain labs", "RAG Studio with citations"],
    tone: "border-violet/30 bg-violet/[0.06]",
  },
  {
    id: "P2",
    title: "Advanced research extensions",
    items: ["Dense + hybrid retrieval", "Reranking", "Knowledge graphs", "Constrained agents", "Monitoring"],
    tone: "border-line bg-surface",
  },
];

const EVIDENCE = [
  {
    icon: TestTube2,
    title: "Deterministic tests",
    body: "Tokenisation, TF-IDF, CSV parsing, statistics, BM25, metrics and citation auditing are covered by a Jest suite.",
  },
  {
    icon: Repeat2,
    title: "Reproducible splits",
    body: "Seeds are explicit. The scaler is fitted on training rows only, and cross-validation never touches the hold-out set.",
  },
  {
    icon: Database,
    title: "No database",
    body: "Version one keeps state in the browser and in the repository. There is no account system, no server-side store and no migration to run.",
  },
  {
    icon: ShieldCheck,
    title: "Bounded endpoints",
    body: "Schema validation, body caps, per-client rate limits and a daily budget are enforced before any work starts.",
  },
];

export default function DashboardPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse at 50% 0%, black 10%, transparent 72%)",
          }}
        />
        <div className="shell relative py-14 sm:py-20">
          <div className="animate-fade-up">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip chip-accent">
                <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-accent" />
                Version {SITE.version}
              </span>
              <span className="chip">
                <Cpu className="h-3 w-3" aria-hidden />
                CPU-only experiments
              </span>
              <span className="chip">
                <Lock className="h-3 w-3" aria-hidden />
                Server code never trusted by the client
              </span>
              <span className="chip">Next.js · TypeScript · Tailwind</span>
            </div>

            <h1 className="mt-6 max-w-4xl text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              A working AI laboratory,{" "}
              <span className="gradient-text">not a slide deck.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-[17px]">
              NEXUS AI is a modular platform where the internals are visible: tokens, TF-IDF weights,
              CSV statistics, regression coefficients, backpropagation, attention heatmaps and retrieved
              evidence. Every number is computed in front of you, and every answer cites the passage it
              came from.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <Link href="/nlp" className="btn btn-primary">
                Open the NLP Playground
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/rag-studio" className="btn">
                Try the RAG pipeline
              </Link>
              <Link href="/architecture" className="btn btn-ghost">
                Read the architecture
              </Link>
            </div>

            <div className="mt-10 grid max-w-3xl grid-cols-2 gap-2.5 sm:grid-cols-4">
              <Metric label="Interactive modules" value={MODULES.length} tone="accent" />
              <Metric label="Runs in the browser" value="100%" />
              <Metric label="Database required" value="None" />
              <Metric label="Heavy training on request path" value="No" />
            </div>
          </div>
        </div>
      </section>

      <div className="shell grid gap-6 py-10">
        <section aria-labelledby="modules">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Modules</p>
              <h2 id="modules" className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                Explore the laboratory
              </h2>
              <p className="muted mt-1 max-w-2xl">
                Each module performs real computation. Status labels describe what is implemented, not
                what is aspirational.
              </p>
            </div>
            <Link href="/architecture" className="text-sm text-slate-400 transition hover:text-accent-soft">
              Scope gates →
            </Link>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {MODULES.map((module) => (
              <Link
                key={module.href}
                href={module.href}
                className="panel group flex flex-col p-4 transition hover:border-accent/30 hover:bg-surface-hover"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface-hover text-accent-soft">
                    <ModuleIcon name={module.icon} className="h-4 w-4" />
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="chip">{module.priority}</span>
                    <span className="chip">
                      <StatusDot status={module.status} />
                      {STATUS_LABEL[module.status]}
                    </span>
                  </div>
                </div>

                <h3 className="mt-3 text-sm font-semibold text-slate-100">{module.label}</h3>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-400">{module.description}</p>

                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent-soft">
                  Open module
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="principles">
          <p className="eyebrow">Engineering principles</p>
          <h2 id="principles" className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
            What makes this portfolio-grade
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {PILLARS.map((pillar, index) => (
              <div key={pillar.title} className="panel p-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-accent">0{index + 1}</span>
                  <h3 className="text-sm font-semibold text-slate-100">{pillar.title}</h3>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{pillar.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="pipeline">
          <Panel eyebrow="Data flow" title="From text to evidence-linked answer">
            <div id="pipeline" className="grid gap-2 text-xs md:grid-cols-4">
              {[
                { step: "01", title: "Deterministic analysis", body: "Tokenise, normalise, count, vectorise. Fully inspectable, no hidden service." },
                { step: "02", title: "Modelling", body: "Seeded splits, scaled features, metrics and loss curves computed in-browser." },
                { step: "03", title: "Retrieval", body: "Chunk with offsets, score with BM25 + TF-IDF, report evidence rather than confidence theatre." },
                { step: "04", title: "Cited answer", body: "Sentences are extracted from the retrieved passages and every citation id is validated in code." },
              ].map((item, index) => (
                <div key={item.step} className="relative rounded-xl border border-line bg-inset p-3">
                  <span className="font-mono text-[10px] text-accent">{item.step}</span>
                  <p className="mt-0.5 text-sm font-medium text-slate-100">{item.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{item.body}</p>
                  {index < 3 ? (
                    <ArrowRight
                      className="absolute -right-2 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-slate-700 md:block"
                      aria-hidden
                    />
                  ) : null}
                </div>
              ))}
            </div>
            <Callout tone="info" className="mt-3" title="The site is never a blank page">
              Nothing in this laboratory depends on a third-party service being reachable. The browser
              computes the heavy work, the server routes validate and bound their inputs, and a failure
              is reported as a failure rather than hidden behind a plausible-looking answer.
            </Callout>
          </Panel>
        </section>

        <section aria-labelledby="evidence">
          <p className="eyebrow">Evidence</p>
          <h2 id="evidence" className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
            Claims backed by artifacts
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {EVIDENCE.map((item) => (
              <div key={item.title} className="panel p-4">
                <item.icon className="h-4 w-4 text-accent-soft" aria-hidden />
                <h3 className="mt-2 text-sm font-semibold text-slate-100">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="gates">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Delivery</p>
              <h2 id="gates" className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                Scope gates
              </h2>
              <p className="muted mt-1">P2 work does not start until P0 and P1 are stable.</p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {GATES.map((gate) => (
              <div key={gate.id} className={cn("rounded-2xl border p-4", gate.tone)}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-400">{gate.id}</span>
                  {gate.id === "P0" || gate.id === "P1" ? (
                    <span className="chip border-emerald-400/30 bg-emerald-400/10 text-emerald-200">
                      <CheckCircle2 className="h-3 w-3" aria-hidden />
                      shipped
                    </span>
                  ) : (
                    <span className="chip">deferred</span>
                  )}
                </div>
                <h3 className="mt-2 text-sm font-semibold text-slate-100">{gate.title}</h3>
                <ul className="mt-2 grid gap-1">
                  {gate.items.map((item) => (
                    <li key={item} className="flex items-start gap-1.5 text-[11px] text-slate-400">
                      <span className="mt-1.5 h-1 w-1 flex-none rounded-full bg-slate-600" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <Callout tone="warn" title="Honest limitations">
          The datasets are synthetic. The neural network and transformer projections are small
          educational implementations, not trained foundation models. Capacity has not been load-tested,
          so no concurrency number is claimed. Retrieval quality is reported per query in the UI rather
          than as a general accuracy figure.
        </Callout>

        <MetricGrid cols={4}>
          <Metric label="Unit tests" value="Jest" hint="run npm test" />
          <Metric label="Type safety" value="strict" hint="tsc --noEmit" />
          <Metric label="Request budget" value="400/day" hint="per instance" />
          <Metric label="Request cap" value="24 KB" hint="answer route" />
        </MetricGrid>
      </div>
    </>
  );
}
