"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Brain,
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
import { MODULES, SITE } from "@/lib/site";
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
    <Link href="/" className="group flex items-center gap-2.5" aria-label={`${SITE.name} home`}>
      <span className="relative grid h-9 w-9 place-items-center rounded-xl border border-accent/30 bg-accent/10">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <defs>
            <linearGradient id="nexus-mark" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7df3de" />
              <stop offset="100%" stopColor="#8b7bff" />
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
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-[0.22em] text-slate-100">
          {SITE.name}
        </span>
        <span className="block text-[10px] uppercase tracking-[0.18em] text-slate-500">
          {SITE.tagline}
        </span>
      </span>
    </Link>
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

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("nexus-theme", next);
    setTheme(next);
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/80 backdrop-blur-xl">
      <div className="shell flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          <Link
            href="/"
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition",
              isActive("/")
                ? "bg-white/10 text-white"
                : "text-slate-400 hover:bg-white/5 hover:text-slate-100",
            )}
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden />
            Dashboard
          </Link>
          {MODULES.map((item) => {
            const Icon = ICONS[item.icon] ?? LayoutDashboard;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition",
                  isActive(item.href)
                    ? "bg-white/10 text-white"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-100",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {item.short}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 sm:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-emerald-400" />
            Runs without a key
          </span>
          <button
            type="button"
            aria-label="Toggle theme"
            onClick={toggleTheme}
            className="btn btn-sm hidden sm:inline-flex"
            title="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            className="btn btn-sm lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close navigation" : "Open navigation"}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-white/10 bg-ink-950/95 lg:hidden">
          <nav className="shell grid gap-1 py-3" aria-label="Mobile">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm",
                isActive("/") ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5",
              )}
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden /> Dashboard
            </Link>
            {MODULES.map((item) => {
              const Icon = ICONS[item.icon] ?? LayoutDashboard;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm",
                    isActive(item.href)
                      ? "bg-white/10 text-white"
                      : "text-slate-300 hover:bg-white/5",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" aria-hidden /> {item.label}
                  </span>
                  <span className="chip">{item.priority}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
