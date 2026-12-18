import { CalendarDays, Clock, ShieldCheck, Users, Wallet } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatCard, StatusBadge, Table } from "@/components/dashboard/ui";
import { fmtDateTime } from "@/lib/format";
import { rupiah } from "@/lib/utils";

export const metadata = { title: "Dashboard Guru" };

export default async function TeacherHome() {
  const { supabase, user, profile } = await requireRole("TEACHER");
  const { data: t } = await supabase.from("teachers").select("status, rejection_reason").eq("id", user.id).single();
  const now = new Date(); const weekEnd = new Date(now.getTime() + 7 * 864e5);
  const [{ data: upcoming }, { data: pk }, { data: done }] = await Promise.all([
    supabase.from("schedules").select("id, starts_at, ends_at, status, students(full_name), subjects(name)").eq("teacher_id", user.id).eq("status", "PUBLISHED").gte("starts_at", now.toISOString()).order("starts_at").limit(8),
    supabase.from("lesson_packages").select("student_id, teacher_fee, is_active").eq("teacher_id", user.id),
    supabase.from("schedules").select("starts_at, ends_at").eq("teacher_id", user.id).eq("status", "COMPLETED"),
  ]);
  const hours = (done ?? []).reduce((s, r) => s + (new Date(r.ends_at).getTime() - new Date(r.starts_at).getTime()) / 36e5, 0);
  const students = new Set((pk ?? []).filter((p) => p.is_active).map((p) => p.student_id)).size;
  const week = (upcoming ?? []).filter((s) => new Date(s.starts_at) <= weekEnd).length;
  const fee = (pk ?? []).reduce((s, p) => s + p.teacher_fee, 0);
  return (
    <>
      <PageHeader title={`Halo, ${profile.full_name || "Guru"}`} description="Ringkasan aktivitas mengajar Anda." />
      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-card">
        <ShieldCheck className="h-6 w-6 text-primary" /><div className="flex-1"><p className="text-sm text-muted-foreground">Status verifikasi</p>{t?.rejection_reason && <p className="text-xs text-red-600">{t.rejection_reason}</p>}</div><StatusBadge status={t?.status ?? "PENDING"} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Siswa aktif" value={students} icon={Users} />
        <StatCard label="Jadwal minggu ini" value={week} icon={CalendarDays} tone="accent" />
        <StatCard label="Total jam mengajar" value={hours.toFixed(1)} icon={Clock} tone="success" />
        <StatCard label="Estimasi honor paket" value={rupiah(fee)} icon={Wallet} tone="warning" hint="Akumulasi seluruh paket" />
      </div>
      <Panel title="Jadwal mendatang" className="mt-6">
        <Table head={["Waktu", "Siswa", "Mapel", "Status"]} empty={!upcoming?.length ? <p className="px-5 py-8 text-center text-sm text-muted-foreground">Belum ada jadwal. Penugasan ditetapkan admin setelah pencocokan.</p> : undefined}>
          {(upcoming ?? []).map((s: any) => <tr key={s.id}><td className="whitespace-nowrap">{fmtDateTime(s.starts_at)}</td><td className="font-semibold">{s.students?.full_name}</td><td>{s.subjects?.name}</td><td><StatusBadge status={s.status} /></td></tr>)}
        </Table>
      </Panel>
    </>
  );
}
