"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Brain,
  ChevronDown,
  FileSearch,
  LayoutDashboard,
  LineChart,
  Menu,
  Moon,
  Network,
  Sparkles,
  Sun,
  Table2,
  Type,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { MODULES, NAV_GROUPS, SITE, type NavGroup } from "@/lib/site";
import { cn } from "@/lib/utils/cn";

const ICONS: Record<string, LucideIcon> = {
  Type,
  Table2,
  LineChart,
  Brain,
  Network,
  Sparkles,
  FileSearch,
  BookOpen,
};

function Logo() {
  return (
    <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label={`${SITE.name} home`}>
      <span className="relative grid h-9 w-9 place-items-center rounded-xl border border-accent/30 bg-accent/10">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <defs>
            <linearGradient id="nexus-mark" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--c-chart-accent-soft)" />
              <stop offset="100%" stopColor="var(--c-chart-violet)" />
            </linearGradient>
          </defs>
          <path
            d="M5 18V6l14 12V6"
            fill="none"
            stroke="url(#nexus-mark)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="1.6" fill="url(#nexus-mark)" />
        </svg>
      </span>
      <span className="hidden leading-tight sm:block">
        <span className="block text-sm font-semibold tracking-[0.2em] text-slate-100">{SITE.name}</span>
        <span className="block text-[10px] uppercase tracking-[0.16em] text-slate-500">{SITE.tagline}</span>
      </span>
    </Link>
  );
}

/**
 * Desktop dropdown.
 *
 * Opens on hover and on click, closes on Escape or when focus leaves the
 * menu. The trigger is a real button so keyboard users get the same
 * affordance as pointer users.
 */
function NavDropdown({
  group,
  items,
  isActive,
  onNavigate,
}: {
  group: NavGroup;
  items: typeof MODULES;
  isActive: (href: string) => boolean;
  onNavigate: () => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  const groupActive = items.some((item) => isActive(item.href));

  function scheduleClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 140);
  }

  function cancelClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex items-center gap-1 rounded-lg px-3 py-1.5 text-[13px] font-medium transition",
          groupActive || open
            ? "bg-surface-hover text-slate-100"
            : "text-slate-400 hover:bg-surface-hover hover:text-slate-200",
        )}
      >
        {group.label}
        <ChevronDown
          className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>

      {open ? (
        <div className="absolute left-1/2 top-full z-50 w-[26rem] -translate-x-1/2 pt-2">
          <div className="panel overflow-hidden p-1.5 shadow-panel">
            <p className="px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              {group.tagline}
            </p>
            <div className="grid gap-0.5 sm:grid-cols-2">
              {items.map((item) => {
                const Icon = ICONS[item.icon] ?? LayoutDashboard;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "group/link flex items-start gap-2.5 rounded-lg px-3 py-2 transition",
                      active ? "bg-surface-active" : "hover:bg-surface-hover",
                    )}
                  >
                    <Icon
                      className={cn(
                        "mt-0.5 h-4 w-4 flex-none",
                        active ? "text-accent-soft" : "text-slate-500 group-hover/link:text-accent-soft",
                      )}
                      aria-hidden
                    />
                    <span className="min-w-0">
                      <span
                        className={cn(
                          "block truncate text-[13px] font-medium",
                          active ? "text-slate-100" : "text-slate-200",
                        )}
                      >
                        {item.label}
                      </span>
                      <span className="mt-0.5 block line-clamp-2 text-[11px] leading-snug text-slate-500">
                        {item.description}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    const saved = (localStorage.getItem("nexus-theme") as "light" | "dark") || "dark";
    document.documentElement.setAttribute("data-theme", saved);
    setTheme(saved);
  }, []);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("nexus-theme", next);
    setTheme(next);
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const groupedModules = NAV_GROUPS.map((group) => ({
    group,
    items: MODULES.filter((item) => group.hrefs.includes(item.href)),
  }));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-code backdrop-blur-xl">
      <div className="shell flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          <Link
            href="/"
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition",
              isActive("/")
                ? "bg-surface-active text-slate-100"
                : "text-slate-400 hover:bg-surface-hover hover:text-slate-200",
            )}
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden />
            Dashboard
          </Link>

          {groupedModules.map(({ group, items }) => (
            <NavDropdown
              key={group.id}
              group={group}
              items={items}
              isActive={isActive}
              onNavigate={() => setOpen(false)}
            />
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            onClick={toggleTheme}
            className="btn btn-sm"
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
          </button>
          <button
            type="button"
            className="btn btn-sm lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close navigation" : "Open navigation"}
          >
            {open ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-line bg-overlay lg:hidden">
          <nav className="shell max-h-[calc(100vh-4rem)] overflow-y-auto py-3" aria-label="Mobile">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className={cn(
                "mb-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm",
                isActive("/") ? "bg-surface-active text-slate-100" : "text-slate-300 hover:bg-surface-hover",
              )}
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden /> Dashboard
            </Link>

            {groupedModules.map(({ group, items }) => (
              <div key={group.id} className="mb-3">
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  {group.label}
                </p>
                <div className="grid gap-0.5">
                  {items.map((item) => {
                    const Icon = ICONS[item.icon] ?? LayoutDashboard;
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center gap-2 rounded-lg px-3 py-2 text-sm",
                          active ? "bg-surface-active text-slate-100" : "text-slate-300 hover:bg-surface-hover",
                        )}
                      >
                        <Icon
                          className={cn("h-4 w-4 flex-none", active ? "text-accent-soft" : "text-slate-500")}
                          aria-hidden
                        />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
