import { CalendarRange, XCircle } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatusBadge, Table } from "@/components/dashboard/ui";
import { ScheduleCalendar } from "@/components/dashboard/calendar";
import { ActionForm } from "@/components/dashboard/forms";
import { Disclosure, Empty } from "@/components/dashboard/bits";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { ButtonLink } from "@/components/ui/button";
import { cancelSchedule, decideChange } from "@/features/admin/actions";
import { anchorOf, rangeOf, type CalView } from "@/lib/calendar";
import { fmtDateTime } from "@/lib/format";

export const metadata = { title: "Manajemen Jadwal" };

export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string; d?: string; guru?: string; siswa?: string }> }) {
  const sp = await searchParams;
  const view: CalView = sp.v === "bulan" ? "bulan" : "minggu";
  const a = anchorOf(sp.d); const { from, to } = rangeOf(view, a);
  const { supabase } = await requireRole("ADMIN");
  let q = supabase.from("schedules").select("id, starts_at, ends_at, status, location, teacher_id, student_id, students(full_name), subjects(name), teachers(profiles(full_name))").gte("starts_at", from).lt("starts_at", to).order("starts_at");
  if (sp.guru) q = q.eq("teacher_id", sp.guru); if (sp.siswa) q = q.eq("student_id", sp.siswa);
  const [{ data: sch }, { data: tchs }, { data: stds }, { data: chg }] = await Promise.all([
    q,
    supabase.from("teachers").select("id, profiles(full_name)").eq("status", "APPROVED"),
    supabase.from("students").select("id, full_name").order("full_name"),
    supabase.from("schedule_changes").select("id, reason, proposed_starts_at, proposed_ends_at, requested_by, schedules(starts_at, ends_at, students(full_name), subjects(name))").eq("status", "PENDING").order("created_at"),
  ]);
  const reqIds = [...new Set((chg ?? []).map((c: any) => c.requested_by))];
  const { data: rp } = reqIds.length ? await supabase.from("profiles").select("id, full_name, role").in("id", reqIds) : { data: [] };
  const rn = new Map((rp ?? []).map((p: any) => [p.id, `${p.full_name} (${p.role === "TEACHER" ? "guru" : "orang tua"})`]));
  const items = (sch ?? []).map((s: any) => ({ id: s.id, starts_at: s.starts_at, ends_at: s.ends_at, title: s.students?.full_name ?? "Siswa", sub: `${s.subjects?.name} · ${s.teachers?.profiles?.full_name ?? ""}`, status: s.status }));
  const upcoming = (sch ?? []).filter((s: any) => ["PUBLISHED", "RESCHEDULED"].includes(s.status) && new Date(s.starts_at) > new Date());
  return (
    <>
      <PageHeader title="Manajemen Jadwal" description="Kalender seluruh jadwal. Jadwal baru dibuat lewat Pencocokan Guru agar bebas bentrok." icon={CalendarRange} actions={<ButtonLink href="/dashboard/admin/pencocokan" variant="outline">Buat jadwal baru</ButtonLink>} />
      <form className="mb-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input type="hidden" name="v" value={view} /><input type="hidden" name="d" value={sp.d ?? ""} />
        <Select name="guru" defaultValue={sp.guru ?? ""} aria-label="Filter guru"><option value="">Semua guru</option>{(tchs ?? []).map((t: any) => <option key={t.id} value={t.id}>{t.profiles?.full_name}</option>)}</Select>
        <Select name="siswa" defaultValue={sp.siswa ?? ""} aria-label="Filter siswa"><option value="">Semua siswa</option>{(stds ?? []).map((s: any) => <option key={s.id} value={s.id}>{s.full_name}</option>)}</Select>
        <button className="h-11 rounded-xl border border-border bg-card px-5 text-sm font-semibold hover:bg-muted">Terapkan</button>
      </form>
      <ScheduleCalendar items={items} view={view} d={sp.d} base="/dashboard/admin/jadwal" />

      {!!chg?.length && (
        <Panel title="Pengajuan perubahan jadwal" description={`${chg.length} menunggu keputusan`} className="mt-6">
          <div className="grid gap-4 p-5">
            {chg.map((c: any) => (
              <div key={c.id} className="rounded-xl border border-border p-4">
                <p className="font-semibold">{c.schedules?.students?.full_name} · {c.schedules?.subjects?.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">Diajukan {rn.get(c.requested_by) ?? "—"}</p>
                <p className="mt-2 text-sm">Dari <b>{fmtDateTime(c.schedules?.starts_at)}</b> ke <b className="text-primary">{fmtDateTime(c.proposed_starts_at)}</b></p>
                <p className="mt-1 text-sm">Alasan: “{c.reason}”</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <ActionForm action={decideChange.bind(null, c.id, true)} submit="Setujui" className="grid gap-2"><Input name="note" placeholder="Catatan (opsional)" /></ActionForm>
                  <ActionForm action={decideChange.bind(null, c.id, false)} submit="Tolak" variant="outline" className="grid gap-2"><Input name="note" placeholder="Alasan penolakan" /></ActionForm>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      <Panel title="Jadwal mendatang pada periode ini" className="mt-6">
        <Table head={["Waktu", "Siswa", "Mapel", "Guru", "Status", "Aksi"]} empty={!upcoming.length ? <Empty>Tidak ada jadwal mendatang.</Empty> : undefined}>
          {upcoming.map((s: any) => (
            <tr key={s.id}>
              <td className="whitespace-nowrap">{fmtDateTime(s.starts_at)}</td><td className="font-semibold">{s.students?.full_name}</td><td>{s.subjects?.name}</td><td>{s.teachers?.profiles?.full_name}</td><td><StatusBadge status={s.status} /></td>
              <td className="min-w-[160px]"><Disclosure summary="Batalkan" icon={<XCircle className="h-4 w-4 text-red-600" />}><ActionForm action={cancelSchedule.bind(null, s.id)} submit="Batalkan jadwal" variant="outline"><Field label="Alasan"><Textarea name="reason" /></Field></ActionForm></Disclosure></td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  );
}
