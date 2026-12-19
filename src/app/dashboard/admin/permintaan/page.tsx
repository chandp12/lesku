import Link from "next/link";
import { ClipboardList, XCircle } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatusBadge, Table } from "@/components/dashboard/ui";
import { ActionForm } from "@/components/dashboard/forms";
import { Disclosure, Empty, Tabs } from "@/components/dashboard/bits";
import { Field, Textarea } from "@/components/ui/input";
import { ButtonLink } from "@/components/ui/button";
import { cancelRequest } from "@/features/admin/actions";
import { fmtDate } from "@/lib/format";
import { methodText, packageText } from "@/lib/labels";

export const metadata = { title: "Permintaan Les" };
const st = ["NEW", "MATCHING", "SCHEDULED", "CANCELLED"];
const nm: Record<string, string> = { NEW: "Baru", MATCHING: "Pencocokan", SCHEDULED: "Terjadwal", CANCELLED: "Dibatalkan" };

export default async function Page({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  const { supabase } = await requireRole("ADMIN");
  const { data } = await supabase.from("lesson_requests").select("*, students(full_name, grade, special_needs, education_levels(code)), subjects(name), teachers:assigned_teacher_id(profiles(full_name))").order("created_at", { ascending: false }).limit(300);
  const ids = [...new Set((data ?? []).map((r: any) => r.parent_id))];
  const { data: ps } = ids.length ? await supabase.from("profiles").select("id, full_name").in("id", ids) : { data: [] };
  const pn = new Map((ps ?? []).map((p: any) => [p.id, p.full_name]));
  const all = data ?? []; const list = s ? all.filter((r: any) => r.status === s) : all;
  return (
    <>
      <PageHeader title="Permintaan Les" description="Kebutuhan les yang diajukan orang tua. Tetapkan guru dan jadwal lewat Pencocokan." icon={ClipboardList} />
      <Tabs items={[{ href: "?", label: "Semua", active: !s, count: all.length }, ...st.map((x) => ({ href: `?s=${x}`, label: nm[x], active: s === x, count: all.filter((r: any) => r.status === x).length }))]} />
      <Panel>
        <Table head={["Diajukan", "Anak", "Mapel", "Kebutuhan", "Orang tua", "Status", "Aksi"]} empty={!list.length ? <Empty>Belum ada permintaan pada filter ini.</Empty> : undefined}>
          {list.map((r: any) => (
            <tr key={r.id}>
              <td className="whitespace-nowrap text-muted-foreground">{fmtDate(r.created_at)}</td>
              <td><p className="font-semibold">{r.students?.full_name}</p><p className="text-xs text-muted-foreground">{r.students?.education_levels?.code} kelas {r.students?.grade}</p></td>
              <td>{r.subjects?.name}</td>
              <td className="text-xs"><p>{r.sessions_per_week}x/minggu · {r.duration_minutes} mnt</p><p className="text-muted-foreground">{methodText[r.method]} · {packageText[r.package]}</p>{r.goal && <p className="mt-1 max-w-[220px] truncate" title={r.goal}>“{r.goal}”</p>}</td>
              <td>{pn.get(r.parent_id) ?? "—"}</td>
              <td><StatusBadge status={r.status} />{r.teachers?.profiles?.full_name && <p className="mt-1 text-xs text-muted-foreground">{r.teachers.profiles.full_name}</p>}</td>
              <td className="min-w-[180px]">
                {["NEW", "MATCHING"].includes(r.status) ? (
                  <div className="grid gap-2">
                    <ButtonLink href={`/dashboard/admin/pencocokan/${r.id}`} size="sm">Cocokkan guru</ButtonLink>
                    <Disclosure summary="Batalkan" icon={<XCircle className="h-4 w-4 text-red-600" />}><ActionForm action={cancelRequest.bind(null, r.id)} submit="Batalkan permintaan" variant="outline"><Field label="Alasan (wajib)"><Textarea name="reason" required minLength={5} /></Field></ActionForm></Disclosure>
                  </div>
                ) : r.status === "CANCELLED" ? <p className="max-w-[200px] text-xs text-muted-foreground">{r.cancel_reason}</p> : <Link href="/dashboard/admin/jadwal" className="text-sm font-semibold text-primary hover:underline">Lihat jadwal</Link>}
              </td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  );
}
