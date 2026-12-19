import { notFound } from "next/navigation";
import { UsersRound } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { StudentForm } from "@/components/dashboard/student-form";
import { ActionButton } from "@/components/dashboard/forms";
import { setStudentActive, updateStudent } from "@/features/parent/actions";

export const metadata = { title: "Ubah Data Anak" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireRole("PARENT");
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [{ data: s }, { data: levels }] = await Promise.all([
    supabase.from("students").select("*").eq("id", id).eq("parent_id", user.id).maybeSingle(),
    supabase.from("education_levels").select("id, code, name").order("id"),
  ]);
  if (!s) notFound();
  return (
    <>
      <PageHeader title={s.full_name} description="Ubah data anak." icon={UsersRound}
        actions={<ActionButton action={setStudentActive.bind(null, s.id, !s.is_active)} confirmText={s.is_active ? "Nonaktifkan anak ini? Les yang berjalan tidak dibatalkan." : undefined}>{s.is_active ? "Nonaktifkan" : "Aktifkan kembali"}</ActionButton>} />
      <Panel><div className="p-5"><StudentForm action={updateStudent.bind(null, s.id)} levels={levels ?? []} v={s} submit="Simpan perubahan" /></div></Panel>
    </>
  );
}
