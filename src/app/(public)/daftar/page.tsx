import type { Metadata } from "next";
import { PageHero, Section } from "@/components/marketing/section";
import { RoleChooser } from "@/components/marketing/role-chooser";

export const metadata: Metadata = { title: "Daftar", description: "Daftar sebagai orang tua siswa atau gabung sebagai guru mitra LesKu." };

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Daftar" title="Bergabung dengan LesKu" description="Pilih peran yang sesuai. Pendaftaran orang tua dan guru dilakukan di halaman terpisah." />
      <Section><RoleChooser mode="daftar" /></Section>
    </>
  );
}
