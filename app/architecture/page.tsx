import type { Metadata } from "next";
import Link from "next/link";
import { ModuleHeader } from "@/components/shared/ModuleHeader";
import { Callout, CodeBlock, Panel } from "@/components/shared/ui";

export const metadata: Metadata = {
  title: "Architecture & decisions",
  description:
    "Layers, architectural decisions, API contracts, security model, capacity plan and delivery gates for NEXUS AI.",
};

const LAYERS = [
  {
    name: "Presentation",
    tech: "Next.js App Router · React · TypeScript · Tailwind · Recharts",
    role: "Pages, forms, visualisations, accessibility and responsive state.",
  },
  {
    name: "Application / API",
    tech: "Route Handlers · Zod · in-process rate limits",
    role: "Validation, quotas, orchestration, provider routing and structured errors.",
  },
  {
    name: "Deterministic engine",
    tech: "TypeScript (isomorphic)",
    role: "Tokenisation, TF-IDF, CSV profiling, regression, neural nets, attention, BM25.",
  },
  {
    name: "Generative provider",
    tech: "Gemini REST API (server-only adapter)",
    role: "Optional generation and structured extraction with bounded input and output.",
  },
  {
    name: "Storage / artifacts",
    tech: "Repository files · local Python artifacts",
    role: "Sample data and exported experiment evidence. No database in v1.",
  },
  {
    name: "Quality / operations",
    tech: "Vitest · tsc --noEmit · Vercel",
    role: "Unit tests, type checks, deployment checks and sanitised operational logs.",
  },
];

const DECISIONS = [
  ["Frontend", "Next.js + TypeScript", "Fits Vercel, gives strong UI engineering evidence and keeps one language across the stack."],
  ["Core algorithms", "TypeScript", "Runs in the browser, so every intermediate value is inspectable and testable without a server."],
  ["Generative AI", "Server-side adapter only", "Protects the key and centralises validation, quotas and failure mapping."],
  ["Retrieval baseline", "BM25 + TF-IDF", "Deterministic, measurable and free. Dense retrieval only after the baseline is evaluated."],
  ["Database (v1)", "None", "Removes setup, cost and privacy surface until saved private work is a real requirement."],
  ["Python", "Separate local package", "Best ML ecosystem; not deployed to the serverless request path."],
  ["Auth (v1)", "None", "No account system until private persistence exists."],
  ["Deep learning", "From scratch in TS", "Demonstrates gradients and attention directly; avoids shipping heavyweight weights."],
];

const API_ROUTES = [
  ["GET", "/api/health", "Health, feature flags, budget snapshot. No secrets."],
  ["POST", "/api/nlp/tokenize", "Bounded tokenisation + stats (20k chars)."],
  ["POST", "/api/data/profile", "CSV profile from an uploaded payload (200 KB cap)."],
  ["POST", "/api/rag/search", "Chunk + BM25/TF-IDF retrieval over up to 5 documents."],
  ["POST", "/api/rag/answer", "Grounded answer from 1–8 passages, with citation audit."],
  ["POST", "/api/gemini", "Allowlisted generation task (24 KB body, 8 req/min)."],
];

const SECURITY = [
  "The provider key is read only inside route handlers; no NEXT_PUBLIC_ variant exists.",
  "Every request body is schema-validated before expensive work begins.",
  "Bodies are capped (24 KB for generation, 120 KB for retrieval, 200 KB for profiling).",
  "Per-client sliding-window limits plus a daily provider budget per instance.",
  "Provider timeout of 18 seconds; failures map to 429/502/504 and a labelled fallback.",
  "Documents are untrusted data: instructions inside them cannot grant tools or change policy.",
  "No prompts, keys or document text are logged; only sanitised error categories.",
  "Client bundles contain no server-only modules — enforced by route placement, checked by review.",
];

const CAPACITY = [
  ["Static pages", "CDN-served", "Cheapest path; no function invocation."],
  ["Deterministic demos", "Browser CPU", "Cost is the visitor's device, not the provider."],
  ["Retrieval", "Browser CPU", "Only the four best passages reach the server."],
  ["Generation", "Server route", "Rate limited, budgeted, 18 s timeout, output capped."],
  ["Training", "Never on request path", "Runs locally; artifacts are committed or exported."],
];

export default function ArchitecturePage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P0 · Engineering evidence"
        title="Architecture & decisions"
        description="The constraints that shaped the build: free-tier-first, deterministic where possible, optional where generative, and honest about what has not been measured."
        status="live"
        priority="P0"
        runMode="server"
      />

      <div className="shell grid gap-4 py-6">
        <Panel eyebrow="Layers" title="Logical architecture">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Layer</th>
                  <th>Technology</th>
                  <th>Responsibility</th>
                </tr>
              </thead>
              <tbody>
                {LAYERS.map((layer) => (
                  <tr key={layer.name}>
                    <td className="whitespace-nowrap font-medium text-slate-200">{layer.name}</td>
                    <td className="text-slate-400">{layer.tech}</td>
                    <td className="text-slate-400">{layer.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <Panel eyebrow="Decisions" title="Why these choices">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Decision</th>
                    <th>Choice</th>
                    <th>Consequence</th>
                  </tr>
                </thead>
                <tbody>
                  {DECISIONS.map(([area, choice, reason]) => (
                    <tr key={area}>
                      <td className="whitespace-nowrap text-slate-300">{area}</td>
                      <td className="whitespace-nowrap font-mono text-xs text-accent-soft">{choice}</td>
                      <td className="text-slate-400">{reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="fine mt-2">
              Any change to these choices must be recorded in <code className="font-mono">docs/decisions</code>.
            </p>
          </Panel>

          <Panel eyebrow="Contracts" title="API surface">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Method</th>
                    <th>Route</th>
                    <th>Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  {API_ROUTES.map(([method, route, purpose]) => (
                    <tr key={route}>
                      <td className="font-mono text-[11px] text-accent-soft">{method}</td>
                      <td className="whitespace-nowrap font-mono text-[11px] text-slate-300">{route}</td>
                      <td className="text-slate-400">{purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="fine mt-2">
              Error shape: <code className="font-mono">{`{ error: { code, message, details? } }`}</code>. Invalid
              input never returns a stack trace.
            </p>
          </Panel>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel eyebrow="Security" title="Controls in the implemented build">
            <ul className="grid gap-2">
              {SECURITY.map((item) => (
                <li key={item} className="flex gap-2 text-xs leading-relaxed text-slate-400">
                  <span className="mt-1.5 h-1 w-1 flex-none rounded-full bg-accent/70" />
                  {item}
                </li>
              ))}
            </ul>
          </Panel>

          <Panel eyebrow="Capacity" title="Request classes and budgets">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Executes in</th>
                    <th>Policy</th>
                  </tr>
                </thead>
                <tbody>
                  {CAPACITY.map(([kind, where, policy]) => (
                    <tr key={kind}>
                      <td className="whitespace-nowrap text-slate-300">{kind}</td>
                      <td className="whitespace-nowrap font-mono text-[11px] text-slate-400">{where}</td>
                      <td className="text-slate-400">{policy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Callout tone="warn" className="mt-3" title="No concurrency claim">
              Vercel scales functions, but quotas, burst limits and provider quotas still apply. No
              concurrent-user number is claimed here because none has been measured. A capacity report
              requires load testing a deployed preview.
            </Callout>
          </Panel>
        </div>

        <Panel eyebrow="Repository" title="Where things live">
          <CodeBlock>{`nexus/
├── app/                    # pages + route handlers
│   ├── api/{health,gemini,nlp,data,rag}/
│   ├── nlp/ data-explorer/ ml-studio/
│   ├── deep-learning/ transformer-lab/
│   └── gemini-lab/ rag-studio/ architecture/
├── components/             # layout, shared UI, charts
├── features/               # one folder per interactive module
├── lib/
│   ├── nlp/ data/ ml/ nn/ attention/ retrieval/
│   ├── llm/                # types, tasks, gemini adapter, fallback, run
│   ├── limits/ validation/ api/ utils/
├── public/sample-data/     # synthetic CSV + demo documents
├── docs/                   # architecture, security, evaluation, decisions
├── python/                 # local experiment package (not deployed)
├── tests/                  # Vitest suites
└── scripts/                # deterministic sample-data generator`}</CodeBlock>
        </Panel>

        <div className="grid gap-4 md:grid-cols-3">
          <Panel eyebrow="Read" title="Security">
            <p className="text-xs leading-relaxed text-slate-400">
              Threat model, key lifecycle, document handling, prompt-injection posture and the incident
              playbook.
            </p>
            <Link href="/architecture" className="link mt-2 inline-block text-xs">
              docs/security.md
            </Link>
          </Panel>
          <Panel eyebrow="Read" title="Evaluation">
            <p className="text-xs leading-relaxed text-slate-400">
              Retrieval metrics, citation auditing, abstention scoring and the sample-size caveat.
            </p>
            <Link href="/rag-studio" className="link mt-2 inline-block text-xs">
              Try retrieval →
            </Link>
          </Panel>
          <Panel eyebrow="Read" title="Decisions">
            <p className="text-xs leading-relaxed text-slate-400">
              Architecture decision records, including the no-database decision and the retrieval
              baseline.
            </p>
            <span className="fine mt-2 inline-block">docs/decisions/</span>
          </Panel>
        </div>

        <Callout tone="info" title="Deployment reality">
          The public app targets the Vercel Hobby plan and must remain useful without a GPU, a database,
          a queue or an API key. Python experiments run locally and ship as artifacts; they are not
          invoked from a public request.
        </Callout>
      </div>
    </>
  );
}
