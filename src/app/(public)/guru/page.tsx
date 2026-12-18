import type { Metadata } from "next";
import { PageHero, Section } from "@/components/marketing/section";
import { TeacherBrowser } from "@/components/marketing/teacher-browser";
import { getPublicTeachers } from "@/services/teachers";

export const metadata: Metadata = {
  title: "Guru Mitra",
  description: "Jelajahi guru privat terverifikasi LesKu berdasarkan jenjang, mata pelajaran, kota, tarif, dan metode belajar.",
};
export const revalidate = 60;

export default async function GuruPage() {
  const { teachers, source } = await getPublicTeachers();
  return (
    <>
      <PageHero eyebrow="Guru mitra" title="Temukan guru yang paling sesuai untuk anak Anda" description="Semua guru telah diverifikasi admin LesKu. Gunakan filter untuk mempersempit pilihan." />
      <Section className="pt-10">
        {source === "demo" && (
          <p className="mb-6 rounded-xl border border-dashed border-accent/50 bg-orange-500/10 px-4 py-3 text-sm font-medium">
            Menampilkan data demonstrasi (simulasi). Guru nyata akan muncul di sini setelah disetujui admin.
          </p>
        )}
        <TeacherBrowser teachers={teachers} />
      </Section>
    </>
  );
}
