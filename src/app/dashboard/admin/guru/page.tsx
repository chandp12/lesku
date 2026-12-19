import Link from "next/link";
import { Users } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatusBadge, Table } from "@/components/dashboard/ui";
import { Empty, Tabs } from "@/components/dashboard/bits";
import { fmtDate } from "@/lib/format";
import { rupiah } from "@/lib/utils";

export const metadata = { title: "Data Guru" };
const statuses = ["PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED", "SUSPENDED"];
const names: Record<string, string> = { PENDING: "Menunggu", UNDER_REVIEW: "Ditinjau", APPROVED: "Disetujui", REJECTED: "Ditolak", SUSPENDED: "Ditangguhkan" };

export default async function Page({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  const { supabase } = await requireRole("ADMIN");
  const { data } = await supabase.from("teachers").select("id, status, city, district, hourly_rate, years_experience, created_at, profiles(full_name, email, phone, is_active)").order("created_at", { ascending: false }).limit(300);
  const all = data ?? [];
  const list = s && statuses.includes(s) ? all.filter((t: any) => t.status === s) : all;
  return (
    <>
      <PageHeader title="Data Guru" description="Semua guru mitra beserta statusnya. Buka detail untuk memeriksa dokumen dan mengubah status." icon={Users} />
      <Tabs items={[{ href: "?", label: "Semua", active: !s, count: all.length }, ...statuses.map((x) => ({ href: `?s=${x}`, label: names[x], active: s === x, count: all.filter((t: any) => t.status === x).length }))]} />
      <Panel>
        <Table head={["Nama", "Kontak", "Wilayah", "Tarif/jam", "Pengalaman", "Daftar", "Status", ""]} empty={!list.length ? <Empty>Tidak ada guru pada filter ini.</Empty> : undefined}>
          {list.map((t: any) => (
            <tr key={t.id}>
              <td className="font-semibold">{t.profiles?.full_name || "—"}</td>
              <td><p>{t.profiles?.email}</p><p className="text-xs text-muted-foreground">{t.profiles?.phone}</p></td>
              <td>{[t.district, t.city].filter(Boolean).join(", ") || "—"}</td>
              <td>{t.hourly_rate ? rupiah(t.hourly_rate) : "—"}</td>
              <td>{t.years_experience} th</td>
              <td className="whitespace-nowrap text-muted-foreground">{fmtDate(t.created_at)}</td>
              <td><StatusBadge status={t.status} /></td>
              <td><Link href={`/dashboard/admin/guru/${t.id}`} className="text-sm font-semibold text-primary hover:underline">Detail</Link></td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  );
}
