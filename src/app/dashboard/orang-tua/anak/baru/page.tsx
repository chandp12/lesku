import { PlusCircle } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { StudentForm } from "@/components/dashboard/student-form";
import { createStudent } from "@/features/parent/actions";

export const metadata = { title: "Tambah Anak" };

export default async function Page() {
  const { supabase } = await requireRole("PARENT");
  const { data: levels } = await supabase.from("education_levels").select("id, code, name").order("id");
  return (
    <>
      <PageHeader title="Tambah Anak" icon={PlusCircle} />
      <Panel><div className="p-5"><StudentForm action={createStudent} levels={levels ?? []} submit="Simpan data anak" /></div></Panel>
    </>
  );
}
