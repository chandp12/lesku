import { GraduationCap } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, Table } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { Empty } from "@/components/dashboard/bits";

export const metadata = { title: "Data Siswa" };

export default async function Page() {
  const { supabase } = await requireRole("ADMIN");
  const [{ data }, { data: reqs }] = await Promise.all([
    supabase.from("students").select("id, full_name, grade, school_name, special_needs, notes, study_address, city, is_active, education_levels(code), parents(profiles(full_name)), lesson_packages(is_active, subjects(name))").order("created_at", { ascending: false }).limit(300),
    supabase.from("lesson_requests").select("student_id, status, subjects(name)").in("status", ["NEW", "MATCHING", "ASSIGNED"]),
  ]);
  return (
    <>
      <PageHeader title="Data Siswa" description="Seluruh anak yang didaftarkan orang tua. Data kebutuhan khusus hanya terlihat oleh admin dan guru yang ditugaskan." icon={GraduationCap} />
      <Panel>
        <Table head={["Nama", "Orang tua", "Jenjang", "Mata pelajaran", "Alamat belajar", "Kebutuhan belajar", "Status layanan"]} empty={!data?.length ? <Empty>Belum ada siswa terdaftar.</Empty> : undefined}>
          {(data ?? []).map((s: any) => {
            const active = (s.lesson_packages ?? []).filter((p: any) => p.is_active);
            const pending = (reqs ?? []).filter((r: any) => r.student_id === s.id);
            const subj = [...new Set([...active.map((p: any) => p.subjects?.name), ...pending.map((r: any) => r.subjects?.name)].filter(Boolean))];
            return (
              <tr key={s.id}>
                <td><p className="font-semibold">{s.full_name}</p><p className="text-xs text-muted-foreground">{s.school_name}</p></td>
                <td>{s.parents?.profiles?.full_name ?? "—"}</td>
                <td className="whitespace-nowrap">{s.education_levels?.code} · Kelas {s.grade}</td>
                <td>{subj.length ? subj.join(", ") : "—"}</td>
                <td className="max-w-[220px] truncate" title={s.study_address ?? ""}>{s.study_address || s.city || "—"}</td>
                <td className="max-w-[200px] truncate" title={`${s.special_needs ?? ""} ${s.notes ?? ""}`}>{s.special_needs || s.notes || "—"}</td>
                <td>{active.length ? <Badge tone="success">Aktif</Badge> : pending.length ? <Badge tone="warning">Menunggu penugasan</Badge> : <Badge>Belum ada les</Badge>}</td>
              </tr>
            );
          })}
        </Table>
      </Panel>
    </>
  );
}
