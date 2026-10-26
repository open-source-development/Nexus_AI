import Link from "next/link";
import { MODULES, SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-ink-950/60">
      <div className="shell grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-sm font-semibold tracking-[0.22em] text-slate-200">{SITE.name}</p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
            {SITE.description}
          </p>
          <p className="fine mt-4">
            Version {SITE.version} · Free-tier-conscious · No database, no GPU and no API key
            required for the core lab.
          </p>
        </div>

        <nav aria-label="Modules">
          <p className="eyebrow">Modules</p>
          <ul className="mt-3 grid gap-1.5">
            {MODULES.slice(0, 5).map((m) => (
              <li key={m.href}>
                <Link href={m.href} className="text-sm text-slate-400 transition hover:text-accent-soft">
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Project">
          <p className="eyebrow">Project</p>
          <ul className="mt-3 grid gap-1.5">
            {MODULES.slice(5).map((m) => (
              <li key={m.href}>
                <Link href={m.href} className="text-sm text-slate-400 transition hover:text-accent-soft">
                  {m.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/architecture" className="text-sm text-slate-400 transition hover:text-accent-soft">
                Scope gates &amp; decisions
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/5">
        <div className="shell flex flex-col gap-2 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>Built as portfolio evidence — every claim should be reproducible from this repository.</p>
          <p>Generated output is labelled and can be wrong. Verify citations.</p>
        </div>
      </div>
    </footer>
  );
}
