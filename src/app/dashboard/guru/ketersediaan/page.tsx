import { CalendarClock, CalendarOff, Trash2 } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { ActionButton, ActionForm } from "@/components/dashboard/forms";
import { Empty, Grid2 } from "@/components/dashboard/bits";
import { Field, Input, Select } from "@/components/ui/input";
import { addAvailability, addUnavailable, deleteAvailability, deleteUnavailable } from "@/features/teacher/actions";
import { dayName } from "@/lib/labels";
import { fmtDateLong } from "@/lib/format";

export const metadata = { title: "Ketersediaan" };
const hm = (t: string) => t.slice(0, 5);

export default async function Page() {
  const { supabase, user } = await requireRole("TEACHER");
  const today = new Date().toISOString().slice(0, 10);
  const [{ data: av }, { data: un }] = await Promise.all([
    supabase.from("teacher_availabilities").select("*").eq("teacher_id", user.id).order("day_of_week").order("start_time"),
    supabase.from("teacher_unavailable_dates").select("*").eq("teacher_id", user.id).gte("date", today).order("date"),
  ]);
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <>
      <PageHeader title="Ketersediaan Mengajar" description="Jam rutin mingguan (WIB) dan tanggal libur. Jadwal hanya dibuat di dalam jam yang Anda buka, dan tidak akan bentrok." icon={CalendarClock} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Jam rutin mingguan">
          <div className="divide-y divide-border">
            {order.map((d) => { const rows = (av ?? []).filter((a) => a.day_of_week === d); return (
              <div key={d} className="flex flex-wrap items-center gap-2 p-4"><span className="w-20 font-semibold">{dayName[d]}</span>
                {!rows.length && <span className="text-sm text-muted-foreground">—</span>}
                {rows.map((r) => <span key={r.id} className="inline-flex items-center gap-1 rounded-full bg-soft px-3 py-1 text-sm font-medium text-primary">{hm(r.start_time)}–{hm(r.end_time)}
                  <ActionButton action={deleteAvailability.bind(null, r.id)} variant="ghost" size="sm"><Trash2 className="h-3.5 w-3.5" /></ActionButton></span>)}
              </div>); })}
          </div>
          <div className="border-t border-border p-5">
            <ActionForm action={addAvailability} submit="Tambah jam" variant="outline" resetOnSuccess>
              <Grid2><Field label="Hari"><Select name="day_of_week" defaultValue="1">{order.map((d) => <option key={d} value={d}>{dayName[d]}</option>)}</Select></Field><span />
                <Field label="Mulai"><Input name="start_time" type="time" required defaultValue="15:00" /></Field><Field label="Selesai"><Input name="end_time" type="time" required defaultValue="20:00" /></Field></Grid2>
            </ActionForm>
          </div>
        </Panel>
        <Panel title="Tanggal tidak tersedia">
          <ul className="divide-y divide-border">
            {!un?.length && <Empty>Tidak ada tanggal libur mendatang.</Empty>}
            {(un ?? []).map((u) => <li key={u.id} className="flex items-center gap-3 p-4"><CalendarOff className="h-5 w-5 text-accent" /><div className="flex-1"><p className="font-medium">{fmtDateLong(u.date + "T12:00:00+07:00")}</p>{u.reason && <p className="text-xs text-muted-foreground">{u.reason}</p>}</div>
              <ActionButton action={deleteUnavailable.bind(null, u.id)} variant="ghost"><Trash2 className="h-4 w-4" /></ActionButton></li>)}
          </ul>
          <div className="border-t border-border p-5">
            <ActionForm action={addUnavailable} submit="Tambah tanggal libur" variant="outline" resetOnSuccess>
              <Field label="Tanggal"><Input name="date" type="date" min={today} required /></Field><Field label="Alasan (opsional)"><Input name="reason" /></Field>
            </ActionForm>
          </div>
        </Panel>
      </div>
    </>
  );
}
