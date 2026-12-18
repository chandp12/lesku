import { CalendarDays, CreditCard, GraduationCap, UsersRound } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatCard, StatusBadge, Table } from "@/components/dashboard/ui";
import { ButtonLink } from "@/components/ui/button";
import { fmtDateTime } from "@/lib/format";
import { rupiah } from "@/lib/utils";

export const metadata = { title: "Dashboard Orang Tua" };

export default async function ParentHome() {
  const { supabase, user, profile } = await requireRole("PARENT");
  const now = new Date().toISOString();
  const [{ count: kids }, { count: active }, { data: next }, { data: unpaid }, { data: recs }] = await Promise.all([
    supabase.from("students").select("id", { count: "exact", head: true }).eq("parent_id", user.id),
    supabase.from("lesson_packages").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("schedules").select("id, starts_at, status, students(full_name), subjects(name)").eq("status", "PUBLISHED").gte("starts_at", now).order("starts_at").limit(5),
    supabase.from("payments").select("id, invoice_no, amount, status").in("status", ["UNPAID", "PENDING"]),
    supabase.from("learning_records").select("id, topic, created_at, students(full_name)").order("created_at", { ascending: false }).limit(4),
  ]);
  return (
    <>
      <PageHeader title={`Halo, ${profile.full_name || "Bapak/Ibu"}`} description="Ringkasan belajar anak-anak Anda." actions={<ButtonLink href="/dashboard/orang-tua/anak/baru" variant="accent">Tambah anak</ButtonLink>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Anak terdaftar" value={kids ?? 0} icon={UsersRound} />
        <StatCard label="Les aktif" value={active ?? 0} icon={GraduationCap} tone="success" />
        <StatCard label="Jadwal terdekat" value={next?.length ?? 0} icon={CalendarDays} tone="accent" />
        <StatCard label="Tagihan belum dibayar" value={unpaid?.length ?? 0} icon={CreditCard} tone="warning" hint={unpaid?.length ? rupiah(unpaid.reduce((s, p) => s + p.amount, 0)) : undefined} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Jadwal terdekat">
          <Table head={["Waktu", "Anak", "Mapel"]} empty={!next?.length ? <p className="px-5 py-8 text-center text-sm text-muted-foreground">Belum ada jadwal les.</p> : undefined}>
            {(next ?? []).map((s: any) => <tr key={s.id}><td className="whitespace-nowrap">{fmtDateTime(s.starts_at)}</td><td className="font-semibold">{s.students?.full_name}</td><td>{s.subjects?.name}</td></tr>)}
          </Table>
        </Panel>
        <Panel title="Riwayat pembelajaran terbaru">
          <Table head={["Tanggal", "Anak", "Materi"]} empty={!recs?.length ? <p className="px-5 py-8 text-center text-sm text-muted-foreground">Belum ada catatan belajar.</p> : undefined}>
            {(recs ?? []).map((r: any) => <tr key={r.id}><td className="whitespace-nowrap">{fmtDateTime(r.created_at)}</td><td className="font-semibold">{r.students?.full_name}</td><td>{r.topic}</td></tr>)}
          </Table>
        </Panel>
      </div>
      <span className="hidden"><StatusBadge status="PAID" /></span>
    </>
  );
}
