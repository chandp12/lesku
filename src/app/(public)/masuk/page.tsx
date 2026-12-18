import type { Metadata } from "next";
import { LockKeyhole } from "lucide-react";
import { PageHero, Section } from "@/components/marketing/section";
import { RoleChooser } from "@/components/marketing/role-chooser";

export const metadata: Metadata = { title: "Masuk Aplikasi", description: "Pilih peran Anda untuk masuk ke aplikasi LesKu: orang tua siswa atau guru mitra." };

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Masuk aplikasi" title="Siapa yang ingin masuk hari ini?" description="Orang tua dan guru memiliki pintu masuk yang berbeda agar pengalaman dan hak akses sesuai peran." />
      <Section><RoleChooser mode="masuk" /><p className="mx-auto mt-8 flex max-w-xl items-center justify-center gap-2 text-center text-sm text-muted-foreground"><LockKeyhole className="h-4 w-4 shrink-0" />Pengelola LesKu masuk melalui halaman khusus yang tidak ditampilkan di sini.</p></Section>
    </>
  );
}
