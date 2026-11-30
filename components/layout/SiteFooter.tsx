import Link from "next/link";
import { MODULES, NAV_GROUPS, SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-inset-strong">
      <div className="shell grid gap-8 py-10 md:grid-cols-[1.3fr_2fr]">
        <div>
          <p className="text-sm font-semibold tracking-[0.22em] text-slate-200">{SITE.name}</p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
            {SITE.description}
          </p>
          <p className="fine mt-4">
            Version {SITE.version} · No database and no GPU required for the core lab.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {NAV_GROUPS.map((group) => (
            <nav key={group.id} aria-label={group.label}>
              <p className="eyebrow">{group.label}</p>
              <ul className="mt-3 grid gap-1.5">
                {group.hrefs.map((href) => {
                  const module = MODULES.find((entry) => entry.href === href);
                  if (!module) return null;
                  return (
                    <li key={module.href}>
                      <Link
                        href={module.href}
                        className="text-sm text-slate-400 transition hover:text-accent-soft"
                      >
                        {module.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t border-line-soft">
        <div className="shell flex flex-col gap-2 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>Built as portfolio evidence — every claim should be reproducible from this repository.</p>
          <p>Seeded demos demonstrate mechanisms, not trained models. Read the evidence.</p>
        </div>
      </div>

      {/* Permanent credit strip — never scrolls. Pinned to the bottom of the
          viewport like the header is pinned to the top. `fixed` keeps it in
          place no matter how far the rest of the page scrolls. */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-surface">
        <div className="shell flex flex-col gap-2 py-4 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-slate-400">CodedBy:</span>
            <span className="font-bold tracking-tight text-slate-100">{SITE.author}</span>
          </p>

          <p className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-slate-400">ForSuggestion :</span>
            <a
              href={`mailto:${SITE.contactEmail}`}
              className="font-medium text-accent-soft underline decoration-current underline-offset-[3px] transition-colors hover:text-accent"
            >
              {SITE.contactEmail}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
