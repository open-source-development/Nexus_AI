"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type TabItem<T extends string> = { id: T; label: string; hint?: string };

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  className,
}: {
  items: ReadonlyArray<TabItem<T>>;
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label="View"
      className={cn("flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-ink-950/50 p-1", className)}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={value === item.id}
          onClick={() => onChange(item.id)}
          className={cn("tab", value === item.id && "tab-active")}
          title={item.hint}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function TabPanel({ children }: { children: ReactNode }) {
  return (
    <div role="tabpanel" className="animate-fade-up">
      {children}
    </div>
  );
}
