import { PlusCircle, UsersRound } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata = { title: "Anak Saya" };

export default async function Page() {
  const { supabase, user } = await requireRole("PARENT");
  const { data } = await supabase.from("students").select("id, full_name, grade, school_name, city, is_active, education_levels(code)").eq("parent_id", user.id).order("created_at");
  return (
    <>
      <PageHeader title="Anak Saya" description="Data anak digunakan untuk mencocokkan guru dan jadwal." icon={UsersRound} actions={<ButtonLink href="/dashboard/orang-tua/anak/baru"><PlusCircle className="h-4 w-4" />Tambah anak</ButtonLink>} />
      {!data?.length ? <EmptyState icon={UsersRound} title="Belum ada data anak" description="Tambahkan anak terlebih dahulu sebelum mengajukan permintaan les." action={<ButtonLink href="/dashboard/orang-tua/anak/baru">Tambah anak</ButtonLink>} /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{data.map((s: any) => (
          <Card key={s.id} className="p-5">
            <div className="flex items-start justify-between gap-2"><h3 className="font-bold">{s.full_name}</h3><StatusBadge status={s.is_active ? "ACTIVE" : "INACTIVE"} /></div>
            <p className="mt-1 text-sm text-muted-foreground">{s.education_levels?.code} kelas {s.grade}{s.school_name ? ` · ${s.school_name}` : ""}</p>
            <p className="text-sm text-muted-foreground">{s.city}</p>
            <div className="mt-4 flex gap-2"><ButtonLink href={`/dashboard/orang-tua/anak/${s.id}`} variant="outline" size="sm">Ubah data</ButtonLink>
              {s.is_active && <ButtonLink href="/dashboard/orang-tua/permintaan/baru" size="sm">Ajukan les</ButtonLink>}</div>
          </Card>))}
        </div>)}
    </>
  );
}
