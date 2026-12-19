// Utilitas kalender dalam zona WIB (UTC+7).
const WIB = 7 * 3600 * 1000;
const DAY = 864e5;

export type CalView = "minggu" | "bulan";
export const pad = (n: number) => String(n).padStart(2, "0");
export const ymd = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
export const wibNow = () => new Date(Date.now() + WIB);
export const wibParts = (iso: string) => new Date(new Date(iso).getTime() + WIB);

/** Tanggal acuan (default hari ini WIB) sebagai Date "tengah malam" dalam kerangka UTC-shifted. */
export function anchorOf(d?: string) {
  const base = d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(`${d}T00:00:00Z`) : wibNow();
  return new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate()));
}
export function weekStart(a: Date) { const dow = (a.getUTCDay() + 6) % 7; return new Date(a.getTime() - dow * DAY); }
export function gridDays(view: CalView, a: Date): Date[] {
  if (view === "minggu") { const s = weekStart(a); return Array.from({ length: 7 }, (_, i) => new Date(s.getTime() + i * DAY)); }
  const first = new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), 1));
  const s = weekStart(first);
  return Array.from({ length: 42 }, (_, i) => new Date(s.getTime() + i * DAY));
}
/** Rentang ISO (UTC sebenarnya) untuk query. */
export function rangeOf(view: CalView, a: Date) {
  const days = gridDays(view, a);
  return { from: new Date(days[0].getTime() - WIB).toISOString(), to: new Date(days[days.length - 1].getTime() + DAY - WIB).toISOString() };
}
export function shift(view: CalView, a: Date, dir: -1 | 1) {
  if (view === "minggu") return ymd(new Date(a.getTime() + dir * 7 * DAY));
  return ymd(new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + dir, 1)));
}
export const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export const dayHeads = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
