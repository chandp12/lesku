import "server-only";
import { format, subMonths, startOfMonth } from "date-fns";
import { id as localeId } from "date-fns/locale";

/** Kelompokkan baris berdasar bulan (6 bulan terakhir) untuk grafik. */
export function monthlySeries<T>(rows: T[], dateOf: (r: T) => string, valueOf: (r: T) => number = () => 1, months = 6) {
  const buckets: { key: string; name: string; value: number }[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = startOfMonth(subMonths(new Date(), i));
    buckets.push({ key: format(d, "yyyy-MM"), name: format(d, "MMM", { locale: localeId }), value: 0 });
  }
  for (const r of rows) {
    const k = format(new Date(dateOf(r)), "yyyy-MM");
    const b = buckets.find((x) => x.key === k);
    if (b) b.value += valueOf(r);
  }
  return buckets.map(({ name, value }) => ({ name, value }));
}
