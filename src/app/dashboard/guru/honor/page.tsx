import { Info, Wallet } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatCard, StatusBadge, Table } from "@/components/dashboard/ui";
import { Empty } from "@/components/dashboard/bits";
import { rupiah } from "@/lib/utils";

export const metadata = { title: "Honor dan Pembayaran" };

export default async function Page() {
  const { supabase, user } = await requireRole("TEACHER");
  const [{ data: pk }, { data: done }] = await Promise.all([
    supabase.from("lesson_packages").select("id, total_sessions, teacher_fee, total_amount, subjects(name), students(full_name)").eq("teacher_id", user.id).order("created_at", { ascending: false }),
    supabase.from("schedules").select("package_id").eq("teacher_id", user.id).eq("status", "COMPLETED"),
  ]);
  const cnt = new Map<string, number>(); (done ?? []).forEach((d) => cnt.set(d.package_id, (cnt.get(d.package_id) ?? 0) + 1));
  const rows = (pk ?? []).map((p: any) => { const c = cnt.get(p.id) ?? 0; return { ...p, c, earned: Math.round((p.teacher_fee / p.total_sessions) * c) }; });
  const earned = rows.reduce((a, r) => a + r.earned, 0), total = rows.reduce((a, r) => a + r.teacher_fee, 0);
  return (
    <>
      <PageHeader title="Honor dan Pembayaran" description="Perkiraan honor dari pertemuan yang sudah selesai." icon={Wallet} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Honor dari pertemuan selesai" value={rupiah(earned)} icon={Wallet} tone="success" />
        <StatCard label="Total honor seluruh paket" value={rupiah(total)} icon={Wallet} />
        <StatCard label="Pertemuan selesai" value={rows.reduce((a, r) => a + r.c, 0)} icon={Wallet} tone="accent" />
      </div>
      <p className="mt-4 flex items-start gap-2 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground"><Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Angka ini adalah perhitungan otomatis (honor paket ÷ jumlah pertemuan × pertemuan selesai). Status pencairan honor belum dilacak di sistem ini; pencairan dilakukan admin di luar aplikasi.</p>
      <Panel title="Rincian per paket" className="mt-6">
        <Table head={["Siswa", "Mapel", "Selesai", "Honor paket", "Estimasi diterima"]} empty={!rows.length ? <Empty>Belum ada paket.</Empty> : undefined}>
          {rows.map((r: any) => <tr key={r.id}><td className="font-semibold">{r.students?.full_name}</td><td>{r.subjects?.name}</td><td>{r.c}/{r.total_sessions}</td><td>{rupiah(r.teacher_fee)}</td><td className="font-semibold">{rupiah(r.earned)}</td></tr>)}
        </Table>
        <span className="hidden"><StatusBadge status="PAID" /></span>
      </Panel>
    </>
  );
}
