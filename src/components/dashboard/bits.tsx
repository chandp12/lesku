import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function Disclosure({ summary, children, icon, className }: { summary: React.ReactNode; children: React.ReactNode; icon?: React.ReactNode; className?: string }) {
  return (
    <details className={cn("group rounded-xl border border-border bg-muted/30 open:bg-card", className)}>
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3.5 py-2.5 text-sm font-semibold">{icon}{summary}<ChevronDown className="ml-auto h-4 w-4 transition-transform group-open:rotate-180" /></summary>
      <div className="border-t border-border p-4">{children}</div>
    </details>
  );
}

export function Tabs({ items }: { items: { href: string; label: string; active: boolean; count?: number }[] }) {
  return (
    <div className="mb-5 flex gap-2 overflow-x-auto pb-1" role="tablist">
      {items.map((t) => (
        <Link key={t.href} href={t.href} role="tab" aria-selected={t.active} className={cn("inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors", t.active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted")}>
          {t.label}{t.count !== undefined && <span className={cn("rounded-full px-1.5 text-xs", t.active ? "bg-white/25" : "bg-muted")}>{t.count}</span>}
        </Link>
      ))}
    </div>
  );
}

export function KV({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</dt><dd className="mt-0.5 text-sm font-medium">{children || "—"}</dd></div>;
}

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="px-5 py-10 text-center text-sm text-muted-foreground">{children}</p>;

export function Grid2({ children }: { children: React.ReactNode }) { return <div className="grid gap-4 sm:grid-cols-2">{children}</div>; }
