import { CalendarDays, ClipboardCheck, Repeat } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatusBadge, Table } from "@/components/dashboard/ui";
import { ScheduleCalendar } from "@/components/dashboard/calendar";
import { ActionForm } from "@/components/dashboard/forms";
import { Disclosure, Empty, Grid2 } from "@/components/dashboard/bits";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { recordLesson, requestChange } from "@/features/teacher/actions";
import { anchorOf, rangeOf, type CalView } from "@/lib/calendar";
import { fmtDateTime } from "@/lib/format";

export const metadata = { title: "Jadwal Mengajar" };

export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string; d?: string }> }) {
  const sp = await searchParams;
  const view: CalView = sp.v === "bulan" ? "bulan" : "minggu";
  const { from, to } = rangeOf(view, anchorOf(sp.d));
  const { supabase, user } = await requireRole("TEACHER");
  const nowIso = new Date().toISOString();
  const [{ data: sch }, { data: act }, { data: chg }] = await Promise.all([
    supabase.from("schedules").select("id, starts_at, ends_at, status, students(full_name), subjects(name)").eq("teacher_id", user.id).gte("starts_at", from).lt("starts_at", to).order("starts_at"),
    supabase.from("schedules").select("id, starts_at, ends_at, status, location, students(full_name, study_address), subjects(name)").eq("teacher_id", user.id).eq("status", "PUBLISHED").order("starts_at"),
    supabase.from("schedule_changes").select("id, reason, status, proposed_starts_at, admin_note, schedules(students(full_name))").eq("requested_by", user.id).order("created_at", { ascending: false }).limit(8),
  ]);
  const items = (sch ?? []).map((s: any) => ({ id: s.id, starts_at: s.starts_at, ends_at: s.ends_at, title: s.students?.full_name ?? "Siswa", sub: s.subjects?.name, status: s.status }));
  const past = (act ?? []).filter((s) => s.starts_at <= nowIso);
  const future = (act ?? []).filter((s) => s.starts_at > nowIso);
  return (
    <>
      <PageHeader title="Jadwal Mengajar" description="Jadwal ditetapkan admin. Setelah mengajar, isi catatan agar pertemuan tercatat selesai." icon={CalendarDays} />
      <ScheduleCalendar items={items} view={view} d={sp.d} base="/dashboard/guru/jadwal" />
      <Panel title="Menunggu catatan pembelajaran" description="Pertemuan yang sudah lewat" className="mt-6">
        {!past.length ? <Empty>Tidak ada pertemuan yang perlu dicatat.</Empty> : <div className="grid gap-3 p-5">{past.map((s: any) => (
          <Disclosure key={s.id} icon={<ClipboardCheck className="h-4 w-4 text-primary" />} summary={<span className="font-semibold">{s.students?.full_name} · {s.subjects?.name} · {fmtDateTime(s.starts_at)}</span>}>
            <ActionForm action={recordLesson.bind(null, s.id)} submit="Simpan & tandai selesai">
              <Field label="Kehadiran siswa"><Select name="attendance" defaultValue="PRESENT"><option value="PRESENT">Hadir</option><option value="LATE">Terlambat</option><option value="EXCUSED">Izin</option><option value="ABSENT">Tidak hadir</option></Select></Field>
              <Field label="Materi yang dibahas"><Input name="topic" required /></Field>
              <Field label="Catatan"><Textarea name="notes" rows={2} /></Field>
              <Grid2><Field label="Pekerjaan rumah"><Input name="homework" /></Field><Field label="Nilai perkembangan (0–100)"><Input name="score" type="number" min={0} max={100} /></Field></Grid2>
              <Field label="Evaluasi"><Textarea name="evaluation" rows={2} /></Field>
            </ActionForm>
          </Disclosure>))}</div>}
      </Panel>
      <Panel title="Pertemuan mendatang" description="Ajukan perubahan waktu bila berhalangan; admin yang memutuskan." className="mt-6">
        {!future.length ? <Empty>Belum ada jadwal mendatang.</Empty> : <div className="grid gap-3 p-5">{future.map((s: any) => (
          <Disclosure key={s.id} icon={<Repeat className="h-4 w-4 text-accent" />} summary={<span className="font-semibold">{s.students?.full_name} · {s.subjects?.name} · {fmtDateTime(s.starts_at)}</span>}>
            {s.location && <p className="mb-3 text-sm text-muted-foreground">Lokasi: {s.location}</p>}
            <ActionForm action={requestChange.bind(null, s.id)} submit="Ajukan perubahan" variant="outline" resetOnSuccess>
              <Grid2><Field label="Mulai baru (WIB)"><Input name="start" type="datetime-local" required /></Field><Field label="Selesai baru (WIB)"><Input name="end" type="datetime-local" required /></Field></Grid2>
              <Field label="Alasan"><Textarea name="reason" rows={2} required /></Field>
            </ActionForm>
          </Disclosure>))}</div>}
      </Panel>
      <Panel title="Pengajuan perubahan saya" className="mt-6">
        <Table head={["Siswa", "Usulan waktu", "Alasan", "Status"]} empty={!chg?.length ? <Empty>Belum ada pengajuan.</Empty> : undefined}>
          {(chg ?? []).map((c: any) => <tr key={c.id}><td>{c.schedules?.students?.full_name}</td><td className="whitespace-nowrap">{fmtDateTime(c.proposed_starts_at)}</td><td>{c.reason}{c.admin_note && <span className="block text-xs text-muted-foreground">Admin: {c.admin_note}</span>}</td><td><StatusBadge status={c.status} /></td></tr>)}
        </Table>
      </Panel>
    </>
  );
}
