import { BarChart3, Download } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatCard, Table } from "@/components/dashboard/ui";
import { BarsChart, TrendChart } from "@/components/dashboard/charts";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/dashboard/bits";
import { monthlySeries } from "@/services/shared";
import { statusInfo } from "@/lib/labels";
import { rupiah } from "@/lib/utils";
import { CalendarCheck2, CheckCircle2, CreditCard, Percent } from "lucide-react";

export const metadata = { title: "Laporan" };

export default async function Page() {
  const { supabase } = await requireRole("ADMIN");
  const [{ data: reqs }, { data: pays }, { data: sch }, { data: stds }, { data: users }] = await Promise.all([
    supabase.from("lesson_requests").select("status, created_at"),
    supabase.from("payments").select("amount, status, paid_at, created_at"),
    supabase.from("schedules").select("status, starts_at, teacher_id, teachers(profiles(full_name))"),
    supabase.from("students").select("education_levels(code)"),
    supabase.from("profiles").select("role, created_at").neq("role", "ADMIN"),
  ]);
  const paid = (pays ?? []).filter((p: any) => p.status === "PAID");
  const done = (sch ?? []).filter((s: any) => s.status === "COMPLETED");
  const cancelled = (sch ?? []).filter((s: any) => s.status === "CANCELLED").length;
  const counts = (arr: any[], f: (x: any) => string) => arr.reduce((m: Record<string, number>, x) => { const k = f(x); m[k] = (m[k] ?? 0) + 1; return m; }, {});
  const reqStatus = counts(reqs ?? [], (r) => r.status);
  const lv = counts(stds ?? [], (s) => s.education_levels?.code ?? "?");
  const top = Object.entries(counts(done, (s) => s.teachers?.profiles?.full_name ?? "—")).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const conv = (reqs ?? []).length ? Math.round(((reqs ?? []).filter((r: any) => r.status === "SCHEDULED" || r.status === "COMPLETED").length / (reqs ?? []).length) * 100) : 0;
  return (
    <>
      <PageHeader title="Laporan Operasional" description="Ringkasan kinerja platform. Semua angka dihitung dari database." icon={BarChart3}
        actions={<><ButtonLink href="/dashboard/admin/laporan/export?type=pembayaran" variant="outline" size="sm"><Download className="h-4 w-4" />CSV pembayaran</ButtonLink><ButtonLink href="/dashboard/admin/laporan/export?type=jadwal" variant="outline" size="sm"><Download className="h-4 w-4" />CSV jadwal</ButtonLink></>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pendapatan lunas" value={rupiah(paid.reduce((a: number, p: any) => a + p.amount, 0))} icon={CreditCard} tone="success" />
        <StatCard label="Pertemuan selesai" value={done.length} icon={CheckCircle2} />
        <StatCard label="Jadwal dibatalkan" value={cancelled} icon={CalendarCheck2} tone="warning" />
        <StatCard label="Permintaan → terjadwal" value={`${conv}%`} icon={Percent} tone="accent" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Pendapatan lunas per bulan"><div className="p-4"><BarsChart color="#0a72e8" label="Rupiah" money data={monthlySeries(paid, (p: any) => p.paid_at ?? p.created_at, (p: any) => p.amount)} /></div></Panel>
        <Panel title="Pertemuan selesai per bulan"><div className="p-4"><TrendChart color="#ff7a1a" label="Pertemuan" data={monthlySeries(done, (s: any) => s.starts_at)} /></div></Panel>
        <Panel title="Pengguna baru per bulan"><div className="p-4"><TrendChart label="Pengguna" data={monthlySeries(users ?? [], (u: any) => u.created_at)} /></div></Panel>
        <Panel title="Permintaan les per bulan"><div className="p-4"><BarsChart label="Permintaan" data={monthlySeries(reqs ?? [], (r: any) => r.created_at)} /></div></Panel>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Status permintaan"><ul className="grid gap-2 p-5 text-sm">{Object.keys(reqStatus).length ? Object.entries(reqStatus).map(([k, v]) => <li key={k} className="flex justify-between"><span>{statusInfo(k).label}</span><b>{v}</b></li>) : <li className="text-muted-foreground">Belum ada data.</li>}</ul></Panel>
        <Panel title="Siswa per jenjang"><ul className="grid gap-2 p-5 text-sm">{Object.keys(lv).length ? Object.entries(lv).map(([k, v]) => <li key={k} className="flex justify-between"><span>{k}</span><b>{v}</b></li>) : <li className="text-muted-foreground">Belum ada data.</li>}</ul></Panel>
        <Panel title="Guru dengan pertemuan terbanyak"><Table head={["Guru", "Pertemuan"]} empty={!top.length ? <Empty>Belum ada pertemuan selesai.</Empty> : undefined}>{top.map(([n, c]) => <tr key={n}><td className="font-semibold">{n}</td><td>{c}</td></tr>)}</Table></Panel>
      </div>
    </>
  );
}
