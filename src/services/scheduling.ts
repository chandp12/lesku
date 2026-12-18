// Penyusun rekomendasi slot jadwal. Waktu dihitung dalam WIB (UTC+7, tanpa DST).
import type { Win } from "./matching";

export interface Busy { start: string; end: string } // ISO
export interface SlotInput {
  windows: Win[]; unavailableDates: string[]; teacherBusy: Busy[]; studentBusy: Busy[];
  preferredDays: number[]; prefStart: string | null; prefEnd: string | null;
  durationMin: number; sessionsPerWeek: number; weeks: number; from?: Date;
}
export interface Slot { start: string; end: string }

const WIB = 7 * 3600 * 1000;
const pad = (n: number) => String(n).padStart(2, "0");
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

function iso(dayMs: number, minutes: number) {
  // dayMs = tengah malam WIB (dalam ms epoch UTC-shifted). Hasil: ISO dengan offset +07:00
  const d = new Date(dayMs + minutes * 60000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:00+07:00`;
}
const overlaps = (a0: number, a1: number, b: Busy[]) => b.some((x) => a0 < new Date(x.end).getTime() && a1 > new Date(x.start).getTime());

export function suggestSlots(inp: SlotInput): Slot[] {
  const now = inp.from ?? new Date();
  // mulai besok, tengah malam WIB
  const wibNow = new Date(now.getTime() + WIB);
  const day0 = Date.UTC(wibNow.getUTCFullYear(), wibNow.getUTCMonth(), wibNow.getUTCDate()) + 24 * 3600 * 1000;
  const out: Slot[] = [];
  const ps = inp.prefStart ? toMin(inp.prefStart) : 0, pe = inp.prefEnd ? toMin(inp.prefEnd) : 24 * 60;
  const days = inp.preferredDays.length ? inp.preferredDays : [1, 2, 3, 4, 5, 6, 0];

  for (let w = 0; w < inp.weeks; w++) {
    let picked = 0;
    for (let d = 0; d < 7 && picked < inp.sessionsPerWeek; d++) {
      const dayMs = day0 + (w * 7 + d) * 24 * 3600 * 1000;
      const dow = new Date(dayMs).getUTCDay();
      const dateStr = `${new Date(dayMs).getUTCFullYear()}-${pad(new Date(dayMs).getUTCMonth() + 1)}-${pad(new Date(dayMs).getUTCDate())}`;
      if (!days.includes(dow) || inp.unavailableDates.includes(dateStr)) continue;
      for (const win of inp.windows.filter((x) => x.day === dow)) {
        const from = Math.max(toMin(win.start), ps), to = Math.min(toMin(win.end), pe);
        let placed = false;
        for (let m = from; m + inp.durationMin <= to; m += 30) {
          // epoch UTC sebenarnya = dayMs - WIB + m menit
          const s = dayMs - WIB + m * 60000, e = s + inp.durationMin * 60000;
          if (overlaps(s, e, inp.teacherBusy) || overlaps(s, e, inp.studentBusy)) continue;
          if (out.some((o) => new Date(o.start).getTime() < e && new Date(o.end).getTime() > s)) continue;
          out.push({ start: iso(dayMs, m), end: iso(dayMs, m + inp.durationMin) });
          picked++; placed = true; break;
        }
        if (placed) break;
      }
    }
  }
  return out;
}
