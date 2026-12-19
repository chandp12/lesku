import { Search } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/ui";
import { TeacherCard } from "@/components/marketing/teacher-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { getPublicTeachers } from "@/services/teachers";

export const metadata = { title: "Cari Guru" };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireRole("PARENT");
  const q = ((await searchParams).q ?? "").trim().toLowerCase();
  const { teachers } = await getPublicTeachers({ allowDemo: false });
  const list = q ? teachers.filter((t) => [t.name, t.city, t.headline, ...t.subjects].join(" ").toLowerCase().includes(q)) : teachers;
  return (
    <>
      <PageHeader title="Cari Guru" description="Guru terverifikasi. Pemilihan akhir dilakukan lewat pencocokan otomatis agar jadwal bebas bentrok." icon={Search} actions={<ButtonLink href="/dashboard/orang-tua/permintaan/baru">Ajukan permintaan les</ButtonLink>} />
      <form className="mb-5 flex gap-2"><input name="q" defaultValue={q} placeholder="Cari nama, kota, atau mata pelajaran" className="h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm" /><button className="h-11 rounded-xl border border-border bg-card px-5 text-sm font-semibold hover:bg-muted">Cari</button></form>
      {!list.length ? <EmptyState icon={Search} title="Belum ada guru yang cocok" description="Guru yang sudah diverifikasi admin akan tampil di sini." /> : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{list.map((t) => <TeacherCard key={t.id} t={t} />)}</div>)}
    </>
  );
}
