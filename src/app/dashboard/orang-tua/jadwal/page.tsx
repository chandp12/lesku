import { CalendarDays, Repeat } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatusBadge, Table } from "@/components/dashboard/ui";
import { ScheduleCalendar } from "@/components/dashboard/calendar";
import { ActionForm } from "@/components/dashboard/forms";
import { Disclosure, Empty, Grid2 } from "@/components/dashboard/bits";
import { Field, Input, Textarea } from "@/components/ui/input";
import { requestChange } from "@/features/parent/actions";
import { anchorOf, rangeOf, type CalView } from "@/lib/calendar";
import { fmtDateTime } from "@/lib/format";

export const metadata = { title: "Jadwal Les" };

export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string; d?: string }> }) {
  const sp = await searchParams;
  const view: CalView = sp.v === "bulan" ? "bulan" : "minggu";
  const { from, to } = rangeOf(view, anchorOf(sp.d));
  const { supabase, user } = await requireRole("PARENT");
  const [{ data: sch }, { data: up }, { data: chg }] = await Promise.all([
    supabase.from("schedules").select("id, starts_at, ends_at, status, students(full_name), subjects(name), teachers(profiles(full_name))").gte("starts_at", from).lt("starts_at", to).order("starts_at"),
    supabase.from("schedules").select("id, starts_at, location, students(full_name), subjects(name), teachers(profiles(full_name))").eq("status", "PUBLISHED").gt("starts_at", new Date().toISOString()).order("starts_at").limit(20),
    supabase.from("schedule_changes").select("id, reason, status, proposed_starts_at, admin_note, schedules(students(full_name))").eq("requested_by", user.id).order("created_at", { ascending: false }).limit(8),
  ]);
  const items = (sch ?? []).map((s: any) => ({ id: s.id, starts_at: s.starts_at, ends_at: s.ends_at, title: s.students?.full_name ?? "Anak", sub: `${s.subjects?.name} · ${s.teachers?.profiles?.full_name ?? ""}`, status: s.status }));
  return (
    <>
      <PageHeader title="Jadwal Les" description="Jadwal resmi yang sudah ditetapkan. Perubahan waktu diajukan ke admin." icon={CalendarDays} />
      <ScheduleCalendar items={items} view={view} d={sp.d} base="/dashboard/orang-tua/jadwal" />
      <Panel title="Ajukan perubahan jadwal" className="mt-6">
        {!up?.length ? <Empty>Belum ada jadwal mendatang.</Empty> : <div className="grid gap-3 p-5">{up.map((s: any) => (
          <Disclosure key={s.id} icon={<Repeat className="h-4 w-4 text-accent" />} summary={<span className="font-semibold">{s.students?.full_name} · {s.subjects?.name} · {fmtDateTime(s.starts_at)}</span>}>
            <p className="mb-3 text-sm text-muted-foreground">Guru: {s.teachers?.profiles?.full_name}</p>
            <ActionForm action={requestChange.bind(null, s.id)} submit="Ajukan perubahan" variant="outline" resetOnSuccess>
              <Grid2><Field label="Mulai baru (WIB)"><Input name="start" type="datetime-local" required /></Field><Field label="Selesai baru (WIB)"><Input name="end" type="datetime-local" required /></Field></Grid2>
              <Field label="Alasan"><Textarea name="reason" rows={2} required /></Field>
            </ActionForm>
          </Disclosure>))}</div>}
      </Panel>
      <Panel title="Pengajuan saya" className="mt-6">
        <Table head={["Anak", "Usulan waktu", "Alasan", "Status"]} empty={!chg?.length ? <Empty>Belum ada pengajuan.</Empty> : undefined}>
          {(chg ?? []).map((c: any) => <tr key={c.id}><td>{c.schedules?.students?.full_name}</td><td className="whitespace-nowrap">{fmtDateTime(c.proposed_starts_at)}</td><td>{c.reason}{c.admin_note && <span className="block text-xs text-muted-foreground">Admin: {c.admin_note}</span>}</td><td><StatusBadge status={c.status} /></td></tr>)}
        </Table>
      </Panel>
    </>
  );
}
