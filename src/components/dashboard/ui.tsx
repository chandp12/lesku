import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { statusInfo } from "@/lib/labels";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions, icon: Icon }: { title: string; description?: string; actions?: React.ReactNode; icon?: LucideIcon }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-start gap-4">
        {Icon && <div className="hidden h-12 w-12 shrink-0 place-items-center rounded-2xl bg-soft text-primary sm:grid"><Icon className="h-6 w-6" /></div>}
        <div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>{description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}</div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, tone = "primary", href, hint }: { label: string; value: string | number; icon: LucideIcon; tone?: "primary" | "accent" | "success" | "warning"; href?: string; hint?: string }) {
  const tones = { primary: "bg-soft text-primary", accent: "bg-orange-500/15 text-accent", success: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", warning: "bg-amber-500/15 text-amber-600 dark:text-amber-400" };
  const body = (
    <Card className={cn("flex items-center gap-4 p-5 transition-all", href && "hover:-translate-y-0.5 hover:shadow-pop")}>
      <div className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-2xl", tones[tone])}><Icon className="h-6 w-6" /></div>
      <div className="min-w-0"><p className="truncate text-2xl font-extrabold leading-none">{value}</p><p className="mt-1.5 truncate text-sm text-muted-foreground">{label}</p>{hint && <p className="truncate text-xs text-muted-foreground/80">{hint}</p>}</div>
      {href && <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" />}
    </Card>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export function StatusBadge({ status }: { status: string }) {
  const { label, tone } = statusInfo(status);
  return <Badge tone={tone}>{label}</Badge>;
}

export function Panel({ title, description, actions, children, className }: { title?: string; description?: string; actions?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <Card className={className}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div><h2 className="font-bold">{title}</h2>{description && <p className="text-xs text-muted-foreground">{description}</p>}</div>
          {actions}
        </div>
      )}
      {children}
    </Card>
  );
}

export function Table({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead><tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">{head.map((h) => <th key={h} className="whitespace-nowrap px-5 py-3 font-bold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-border [&_td]:px-5 [&_td]:py-3.5 [&_td]:align-middle">{children}</tbody>
      </table>
      {empty}
    </div>
  );
}
