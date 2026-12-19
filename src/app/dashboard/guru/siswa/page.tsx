import { Users } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata = { title: "Siswa Saya" };

export default async function Page() {
  const { supabase, user } = await requireRole("TEACHER");
  const { data } = await supabase.from("lesson_packages").select("id, is_active, total_sessions, subjects(name), students(full_name, grade, school_name, special_needs, notes, city, education_levels(code))").eq("teacher_id", user.id).order("created_at", { ascending: false });
  return (
    <>
      <PageHeader title="Siswa Saya" description="Siswa yang ditugaskan kepada Anda. Data kontak orang tua dikelola admin." icon={Users} />
      {!data?.length ? <EmptyState icon={Users} title="Belum ada siswa" description="Siswa muncul setelah admin menugaskan Anda lewat pencocokan." /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{data.map((p: any) => (
          <Card key={p.id} className="p-5">
            <div className="flex items-start justify-between gap-2"><h3 className="font-bold">{p.students?.full_name}</h3><StatusBadge status={p.is_active ? "ACTIVE" : "INACTIVE"} /></div>
            <p className="text-sm text-muted-foreground">{p.students?.education_levels?.code} kelas {p.students?.grade} · {p.students?.city}</p>
            <p className="mt-2 text-sm"><b>{p.subjects?.name}</b> · {p.total_sessions} pertemuan</p>
            {p.students?.school_name && <p className="text-sm text-muted-foreground">{p.students.school_name}</p>}
            {p.students?.special_needs && <p className="mt-2 rounded-lg bg-amber-500/10 p-2 text-xs">Kebutuhan khusus: {p.students.special_needs}</p>}
            {p.students?.notes && <p className="mt-2 text-xs text-muted-foreground">Catatan: {p.students.notes}</p>}
          </Card>))}
        </div>)}
    </>
  );
}
