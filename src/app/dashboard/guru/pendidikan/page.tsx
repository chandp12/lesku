import { Briefcase, GraduationCap, Trash2 } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { ActionButton, ActionForm } from "@/components/dashboard/forms";
import { Empty, Grid2 } from "@/components/dashboard/bits";
import { Field, Input, Textarea } from "@/components/ui/input";
import { addEducation, addExperience, deleteEducation, deleteExperience } from "@/features/teacher/actions";

export const metadata = { title: "Data Pendidikan" };
const yrs = (a?: number | null, b?: number | null) => [a, b].filter(Boolean).join(" – ");

export default async function Page() {
  const { supabase, user } = await requireRole("TEACHER");
  const [{ data: edu }, { data: exp }] = await Promise.all([
    supabase.from("teacher_educations").select("*").eq("teacher_id", user.id).order("end_year", { ascending: false }),
    supabase.from("teacher_experiences").select("*").eq("teacher_id", user.id).order("end_year", { ascending: false }),
  ]);
  return (
    <>
      <PageHeader title="Data Pendidikan & Pengalaman" description="Riwayat pendidikan dan pengalaman mengajar Anda." icon={GraduationCap} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Pendidikan">
          <ul className="divide-y divide-border">
            {!edu?.length && <Empty>Belum ada data pendidikan.</Empty>}
            {(edu ?? []).map((e) => (
              <li key={e.id} className="flex items-start gap-3 p-4"><GraduationCap className="mt-0.5 h-5 w-5 text-primary" />
                <div className="flex-1"><p className="font-semibold">{e.institution}</p><p className="text-sm text-muted-foreground">{e.degree}{e.major ? ` · ${e.major}` : ""} {yrs(e.start_year, e.end_year) && `· ${yrs(e.start_year, e.end_year)}`}</p></div>
                <ActionButton action={deleteEducation.bind(null, e.id)} variant="ghost" confirmText="Hapus pendidikan ini?"><Trash2 className="h-4 w-4" /></ActionButton></li>
            ))}
          </ul>
          <div className="border-t border-border p-5">
            <ActionForm action={addEducation} submit="Tambah pendidikan" variant="outline" resetOnSuccess>
              <Field label="Institusi"><Input name="institution" required /></Field>
              <Grid2><Field label="Jenjang/gelar"><Input name="degree" placeholder="S1" required /></Field><Field label="Jurusan"><Input name="major" /></Field>
                <Field label="Tahun masuk"><Input name="start_year" type="number" min={1960} max={2100} /></Field><Field label="Tahun lulus"><Input name="end_year" type="number" min={1960} max={2100} /></Field></Grid2>
            </ActionForm>
          </div>
        </Panel>
        <Panel title="Pengalaman mengajar">
          <ul className="divide-y divide-border">
            {!exp?.length && <Empty>Belum ada pengalaman.</Empty>}
            {(exp ?? []).map((e) => (
              <li key={e.id} className="flex items-start gap-3 p-4"><Briefcase className="mt-0.5 h-5 w-5 text-accent" />
                <div className="flex-1"><p className="font-semibold">{e.position} · {e.organization}</p><p className="text-sm text-muted-foreground">{yrs(e.start_year, e.end_year)}</p>{e.description && <p className="mt-1 text-sm">{e.description}</p>}</div>
                <ActionButton action={deleteExperience.bind(null, e.id)} variant="ghost" confirmText="Hapus pengalaman ini?"><Trash2 className="h-4 w-4" /></ActionButton></li>
            ))}
          </ul>
          <div className="border-t border-border p-5">
            <ActionForm action={addExperience} submit="Tambah pengalaman" variant="outline" resetOnSuccess>
              <Grid2><Field label="Lembaga"><Input name="organization" required /></Field><Field label="Posisi"><Input name="position" required /></Field>
                <Field label="Tahun mulai"><Input name="start_year" type="number" min={1960} max={2100} /></Field><Field label="Tahun selesai"><Input name="end_year" type="number" min={1960} max={2100} /></Field></Grid2>
              <Field label="Deskripsi"><Textarea name="description" rows={3} /></Field>
            </ActionForm>
          </div>
        </Panel>
      </div>
    </>
  );
}
