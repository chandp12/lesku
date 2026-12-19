import { BookOpen } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { ActionForm } from "@/components/dashboard/forms";
import { saveTeacherSubjects } from "@/features/teacher/actions";

export const metadata = { title: "Mata Pelajaran" };

export default async function Page() {
  const { supabase, user } = await requireRole("TEACHER");
  const [{ data: subs }, { data: lvls }, { data: mine }] = await Promise.all([
    supabase.from("subjects").select("id, name").eq("is_active", true).order("name"),
    supabase.from("education_levels").select("id, code, name").order("id"),
    supabase.from("teacher_subjects").select("subject_id, level_id").eq("teacher_id", user.id),
  ]);
  const has = new Set((mine ?? []).map((m) => `${m.subject_id}:${m.level_id}`));
  return (
    <>
      <PageHeader title="Mata Pelajaran yang Diajar" description="Centang kombinasi mata pelajaran dan jenjang yang Anda kuasai. Ini dipakai sistem pencocokan." icon={BookOpen} />
      <Panel>
        <div className="p-5">
          <ActionForm action={saveTeacherSubjects} submit="Simpan pilihan">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead><tr className="text-left text-muted-foreground"><th className="py-2 pr-4">Mata pelajaran</th>{(lvls ?? []).map((l) => <th key={l.id} className="px-3 py-2 text-center" title={l.name}>{l.code}</th>)}</tr></thead>
                <tbody>{(subs ?? []).map((s) => (
                  <tr key={s.id} className="border-t border-border"><td className="py-2.5 pr-4 font-medium">{s.name}</td>
                    {(lvls ?? []).map((l) => <td key={l.id} className="px-3 text-center"><input type="checkbox" name="sl" value={`${s.id}:${l.id}`} defaultChecked={has.has(`${s.id}:${l.id}`)} className="h-4 w-4 accent-[var(--primary)]" aria-label={`${s.name} ${l.code}`} /></td>)}</tr>
                ))}</tbody>
              </table>
            </div>
          </ActionForm>
        </div>
      </Panel>
    </>
  );
}
