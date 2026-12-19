import Link from "next/link";
import { ChevronLeft, ChevronRight, CalendarX2 } from "lucide-react";
import { anchorOf, dayHeads, gridDays, monthNames, shift, wibNow, wibParts, ymd, type CalView } from "@/lib/calendar";
import { fmtTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface CalItem { id: string; starts_at: string; ends_at: string; title: string; sub?: string; status: string }

const tone: Record<string, string> = {
  PUBLISHED: "border-l-primary bg-soft", COMPLETED: "border-l-emerald-500 bg-emerald-500/10", CANCELLED: "border-l-red-400 bg-red-500/10 line-through opacity-70",
  PROPOSED: "border-l-amber-500 bg-amber-500/10", RESCHEDULED: "border-l-violet-500 bg-violet-500/10",
};

export function ScheduleCalendar({ items, view, d, base }: { items: CalItem[]; view: CalView; d?: string; base: string }) {
  const a = anchorOf(d);
  const days = gridDays(view, a);
  const today = ymd(wibNow());
  const byDay = new Map<string, CalItem[]>();
  for (const it of items) { const k = ymd(wibParts(it.starts_at)); byDay.set(k, [...(byDay.get(k) ?? []), it]); }
  for (const l of byDay.values()) l.sort((x, y) => x.starts_at.localeCompare(y.starts_at));
  const title = view === "bulan" ? `${monthNames[a.getUTCMonth()]} ${a.getUTCFullYear()}` : `${days[0].getUTCDate()} ${monthNames[days[0].getUTCMonth()].slice(0, 3)} – ${days[6].getUTCDate()} ${monthNames[days[6].getUTCMonth()].slice(0, 3)} ${days[6].getUTCFullYear()}`;
  const link = (v: CalView, dd: string) => `${base}?v=${v}&d=${dd}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
        <div className="flex items-center gap-2">
          <Link href={link(view, shift(view, a, -1))} aria-label="Sebelumnya" className="grid h-9 w-9 place-items-center rounded-lg border border-border hover:bg-muted"><ChevronLeft className="h-4 w-4" /></Link>
          <Link href={link(view, ymd(wibNow()))} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:bg-muted">Hari ini</Link>
          <Link href={link(view, shift(view, a, 1))} aria-label="Berikutnya" className="grid h-9 w-9 place-items-center rounded-lg border border-border hover:bg-muted"><ChevronRight className="h-4 w-4" /></Link>
          <h2 className="ml-2 font-extrabold">{title}</h2>
        </div>
        <div className="flex rounded-xl bg-muted p-1 text-sm font-semibold">
          {(["minggu", "bulan"] as const).map((v) => <Link key={v} href={link(v, ymd(a))} className={cn("rounded-lg px-4 py-1.5 capitalize", view === v ? "bg-card shadow-card text-primary" : "text-muted-foreground")}>{v}</Link>)}
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className={cn("grid min-w-[760px]", "grid-cols-7")}>
          {dayHeads.map((h) => <div key={h} className="border-b border-r border-border bg-muted/50 px-2 py-2 text-center text-xs font-bold uppercase tracking-wide text-muted-foreground last:border-r-0">{h}</div>)}
          {days.map((day) => {
            const k = ymd(day); const list = byDay.get(k) ?? []; const out = view === "bulan" && day.getUTCMonth() !== a.getUTCMonth();
            return (
              <div key={k} className={cn("border-b border-r border-border p-1.5 [&:nth-child(7n)]:border-r-0", view === "minggu" ? "min-h-56" : "min-h-28", out && "bg-muted/40")}>
                <p className={cn("mb-1 grid h-6 w-6 place-items-center rounded-full text-xs font-bold", k === today ? "bg-primary text-primary-foreground" : out ? "text-muted-foreground/50" : "text-muted-foreground")}>{day.getUTCDate()}</p>
                <div className="grid gap-1">
                  {list.slice(0, view === "bulan" ? 3 : 20).map((it) => (
                    <div key={it.id} title={`${it.title}${it.sub ? " · " + it.sub : ""}`} className={cn("rounded-md border-l-[3px] px-1.5 py-1 text-[11px] leading-tight", tone[it.status] ?? tone.PUBLISHED)}>
                      <span className="font-bold">{fmtTime(it.starts_at)}</span> <span className="font-semibold">{it.title}</span>
                      {view === "minggu" && it.sub && <span className="block text-muted-foreground">{it.sub}</span>}
                    </div>
                  ))}
                  {view === "bulan" && list.length > 3 && <span className="px-1 text-[11px] font-semibold text-primary">+{list.length - 3} lagi</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {items.length === 0 && <p className="flex items-center justify-center gap-2 border-t border-border p-6 text-sm text-muted-foreground"><CalendarX2 className="h-4 w-4" />Tidak ada jadwal pada periode ini.</p>}
    </div>
  );
}
