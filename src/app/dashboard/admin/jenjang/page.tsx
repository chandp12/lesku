import { Layers } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { ActionForm } from "@/components/dashboard/forms";
import { Input } from "@/components/ui/input";
import { renameLevel } from "@/features/admin/actions";

export const metadata = { title: "Jenjang Pendidikan" };

export default async function Page() {
  const { supabase } = await requireRole("ADMIN");
  const [{ data: levels }, { data: st }, { data: tc }] = await Promise.all([
    supabase.from("education_levels").select("*").order("sort_order"),
    supabase.from("students").select("level_id"),
    supabase.from("teacher_subjects").select("level_id, teacher_id"),
  ]);
  return (
    <>
      <PageHeader title="Jenjang Pendidikan" description="Jenjang yang dilayani LesKu. Kode dan rentang kelas bersifat tetap; nama tampilan dapat diubah." icon={Layers} />
      <div className="grid gap-4 sm:grid-cols-2">
        {(levels ?? []).map((l: any) => (
          <Panel key={l.id}>
            <div className="p-5">
              <div className="mb-4 flex items-center justify-between"><span className="rounded-lg bg-primary px-3 py-1 text-sm font-extrabold text-primary-foreground">{l.code}</span><span className="text-sm text-muted-foreground">Kelas {l.grade_from}–{l.grade_to}</span></div>
              <div className="mb-4 grid grid-cols-2 gap-3 text-center"><div className="rounded-xl bg-muted/60 p-3"><p className="text-2xl font-extrabold">{(st ?? []).filter((x: any) => x.level_id === l.id).length}</p><p className="text-xs text-muted-foreground">Siswa</p></div><div className="rounded-xl bg-muted/60 p-3"><p className="text-2xl font-extrabold">{new Set((tc ?? []).filter((x: any) => x.level_id === l.id).map((x: any) => x.teacher_id)).size}</p><p className="text-xs text-muted-foreground">Guru</p></div></div>
              <ActionForm action={renameLevel.bind(null, l.id)} submit="Simpan nama" variant="outline"><Input name="name" defaultValue={l.name} required aria-label={`Nama jenjang ${l.code}`} /></ActionForm>
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}
