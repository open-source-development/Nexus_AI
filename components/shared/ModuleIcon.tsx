import {
  BookOpen,
  Brain,
  FileSearch,
  LayoutDashboard,
  LineChart,
  Network,
  Sparkles,
  Table2,
  Type,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Type,
  Table2,
  LineChart,
  Brain,
  Network,
  Sparkles,
  FileSearch,
  BookOpen,
  LayoutDashboard,
};

export function ModuleIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? LayoutDashboard;
  return <Icon className={className} aria-hidden />;
}
