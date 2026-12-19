import { ClipboardList, PlusCircle } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatusBadge, Table } from "@/components/dashboard/ui";
import { ButtonLink } from "@/components/ui/button";
import { Empty } from "@/components/dashboard/bits";
import { dayShort, methodText, packageText } from "@/lib/labels";
import { fmtDate } from "@/lib/format";

export const metadata = { title: "Permintaan Les" };

export default async function Page() {
  const { supabase } = await requireRole("PARENT");
  const { data } = await supabase.from("lesson_requests").select("id, created_at, status, goal, package, method, sessions_per_week, duration_minutes, preferred_days, cancel_reason, students(full_name), subjects(name), teachers:assigned_teacher_id(profiles(full_name))").order("created_at", { ascending: false });
  return (
    <>
      <PageHeader title="Permintaan Les" description="Pantau status permintaan: Baru → Pencocokan → Terjadwal. Untuk membatalkan, hubungi admin lewat menu Bantuan." icon={ClipboardList} actions={<ButtonLink href="/dashboard/orang-tua/permintaan/baru"><PlusCircle className="h-4 w-4" />Permintaan baru</ButtonLink>} />
      <Panel>
        <Table head={["Tanggal", "Anak", "Mapel", "Rincian", "Guru", "Status"]} empty={!data?.length ? <Empty>Belum ada permintaan.</Empty> : undefined}>
          {(data ?? []).map((r: any) => (
            <tr key={r.id}><td className="whitespace-nowrap">{fmtDate(r.created_at)}</td><td className="font-semibold">{r.students?.full_name}</td><td>{r.subjects?.name}</td>
              <td className="text-xs text-muted-foreground">{packageText[r.package]} · {r.sessions_per_week}x/minggu · {r.duration_minutes} mnt · {methodText[r.method]}<br />{(r.preferred_days ?? []).map((d: number) => dayShort[d]).join(", ")}</td>
              <td>{r.teachers?.profiles?.full_name ?? "—"}</td>
              <td><StatusBadge status={r.status} />{r.cancel_reason && <span className="mt-1 block text-xs text-muted-foreground">{r.cancel_reason}</span>}</td></tr>))}
        </Table>
      </Panel>
    </>
  );
}
