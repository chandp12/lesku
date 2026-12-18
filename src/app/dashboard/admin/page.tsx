import { AlertCircle, ClipboardList, CreditCard, GraduationCap, ShieldCheck, Users, UsersRound, CalendarDays } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatCard, Table, StatusBadge } from "@/components/dashboard/ui";
import { TrendChart } from "@/components/dashboard/charts";
import { monthlySeries } from "@/services/shared";
import { fmtDateTime } from "@/lib/format";
import { rupiah } from "@/lib/utils";

export const metadata = { title: "Dashboard Admin" };

export default async function AdminHome() {
  const { supabase, profile } = await requireRole("ADMIN");
  const c = (t: string, f?: (q: any) => any) => { const q = supabase.from(t).select("id", { count: "exact", head: true }); return (f ? f(q) : q).then((r: { count: number | null }) => r.count ?? 0); };
  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0); const todayEnd = new Date(todayStart.getTime() + 864e5);
  const [parents, students, teachers, pending, active, newReq, today, unpaid, profilesRows, paidRows, audit] = await Promise.all([
    c("parents"), c("students"), c("teachers"), c("teachers", (q) => q.in("status", ["PENDING", "UNDER_REVIEW"])), c("teachers", (q) => q.eq("status", "APPROVED")),
    c("lesson_requests", (q) => q.eq("status", "NEW")), c("schedules", (q) => q.gte("starts_at", todayStart.toISOString()).lt("starts_at", todayEnd.toISOString()).neq("status", "CANCELLED")),
    c("payments", (q) => q.in("status", ["UNPAID", "PENDING"])),
    supabase.from("profiles").select("created_at").neq("role", "ADMIN").then((r) => r.data ?? []),
    supabase.from("payments").select("amount, paid_at").eq("status", "PAID").then((r) => r.data ?? []),
    supabase.from("audit_logs").select("id, action, entity, created_at").order("created_at", { ascending: false }).limit(8).then((r) => r.data ?? []),
  ]);
  const totalPaid = paidRows.reduce((s, r) => s + r.amount, 0);
  return (
    <>
      <PageHeader title={`Halo, ${profile.full_name || "Admin"}`} description="Ringkasan operasional LesKu. Semua angka berasal dari database." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total orang tua" value={parents} icon={UsersRound} href="/dashboard/admin/orang-tua" />
        <StatCard label="Total siswa" value={students} icon={GraduationCap} href="/dashboard/admin/siswa" />
        <StatCard label="Total guru" value={teachers} icon={Users} tone="accent" href="/dashboard/admin/guru" />
        <StatCard label="Guru menunggu verifikasi" value={pending} icon={ShieldCheck} tone="warning" href="/dashboard/admin/verifikasi-guru" />
        <StatCard label="Guru aktif" value={active} icon={ShieldCheck} tone="success" />
        <StatCard label="Permintaan les baru" value={newReq} icon={ClipboardList} tone="accent" href="/dashboard/admin/permintaan" />
        <StatCard label="Jadwal hari ini" value={today} icon={CalendarDays} href="/dashboard/admin/jadwal" />
        <StatCard label="Pembayaran menunggu" value={unpaid} icon={CreditCard} tone="warning" href="/dashboard/admin/pembayaran" hint={`Terbayar: ${rupiah(totalPaid)}`} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Pendaftaran pengguna" description="6 bulan terakhir"><div className="p-4"><TrendChart data={monthlySeries(profilesRows, (r) => r.created_at)} /></div></Panel>
        <Panel title="Transaksi lunas" description="Nominal per bulan"><div className="p-4"><TrendChart color="#ff7a1a" label="Rupiah" data={monthlySeries(paidRows, (r) => r.paid_at ?? new Date().toISOString(), (r) => r.amount)} /></div></Panel>
      </div>
      <Panel title="Aktivitas terbaru" className="mt-6">
        <Table head={["Waktu", "Aksi", "Entitas"]} empty={audit.length === 0 ? <p className="px-5 py-8 text-center text-sm text-muted-foreground">Belum ada aktivitas tercatat.</p> : undefined}>
          {audit.map((a) => <tr key={a.id}><td className="whitespace-nowrap text-muted-foreground">{fmtDateTime(a.created_at)}</td><td className="font-semibold">{a.action}</td><td>{a.entity}</td></tr>)}
        </Table>
      </Panel>
      <span className="hidden"><AlertCircle /><StatusBadge status="NEW" /></span>
    </>
  );
}
