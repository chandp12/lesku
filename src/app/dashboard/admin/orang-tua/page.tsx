import { UsersRound } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, Table } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { ActionButton } from "@/components/dashboard/forms";
import { Empty } from "@/components/dashboard/bits";
import { setUserActive } from "@/features/admin/actions";
import { fmtDate } from "@/lib/format";

export const metadata = { title: "Data Orang Tua" };

export default async function Page() {
  const { supabase } = await requireRole("ADMIN");
  const { data } = await supabase.from("profiles").select("id, full_name, email, phone, is_active, created_at, parents(city, province, students(id))").eq("role", "PARENT").order("created_at", { ascending: false }).limit(300);
  return (
    <>
      <PageHeader title="Data Orang Tua" description={`${data?.length ?? 0} akun orang tua terdaftar.`} icon={UsersRound} />
      <Panel>
        <Table head={["Nama", "Kontak", "Kota", "Anak", "Terdaftar", "Status", "Aksi"]} empty={!data?.length ? <Empty>Belum ada orang tua yang mendaftar.</Empty> : undefined}>
          {(data ?? []).map((p: any) => (
            <tr key={p.id}>
              <td className="font-semibold">{p.full_name || "—"}</td>
              <td><p>{p.email}</p><p className="text-xs text-muted-foreground">{p.phone}</p></td>
              <td>{p.parents?.city ?? "—"}</td>
              <td>{p.parents?.students?.length ?? 0}</td>
              <td className="whitespace-nowrap text-muted-foreground">{fmtDate(p.created_at)}</td>
              <td><Badge tone={p.is_active ? "success" : "danger"}>{p.is_active ? "Aktif" : "Nonaktif"}</Badge></td>
              <td><ActionButton action={setUserActive.bind(null, p.id, !p.is_active)} confirmText={p.is_active ? "Nonaktifkan akun ini?" : "Aktifkan akun ini?"} variant={p.is_active ? "outline" : "soft"}>{p.is_active ? "Nonaktifkan" : "Aktifkan"}</ActionButton></td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  );
}
