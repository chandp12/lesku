import type { Metadata } from "next";
import { BellRing, CalendarCheck2, ClipboardList, CreditCard, FileCheck2, GraduationCap, LineChart, UserPlus, Wand2, ShieldCheck } from "lucide-react";
import { PageHero, Section } from "@/components/marketing/section";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Cara Kerja", description: "Alur penggunaan LesKu dari pendaftaran, pencocokan guru, penjadwalan, pembayaran, hingga pembelajaran berlangsung." };

const parent = [
  { icon: UserPlus, t: "Buat akun & daftarkan anak", d: "Isi profil orang tua, lalu tambahkan satu atau lebih anak lengkap dengan jenjang, kelas, dan kebutuhan belajar." },
  { icon: ClipboardList, t: "Ajukan permintaan les", d: "Pilih anak, mata pelajaran, tujuan, frekuensi, durasi, metode, lokasi, dan preferensi waktu." },
  { icon: Wand2, t: "Sistem mencocokkan guru", d: "Skor kecocokan dihitung dari mapel, jenjang, lokasi, ketersediaan, tarif, dan pengalaman." },
  { icon: FileCheck2, t: "Admin menyetujui penugasan", d: "Admin memeriksa rekomendasi, menetapkan guru, tarif, dan jadwal yang tidak bentrok." },
  { icon: CreditCard, t: "Bayar tagihan", d: "Tagihan terbit otomatis. Di versi demonstrasi pembayaran adalah simulasi dengan label jelas." },
  { icon: LineChart, t: "Belajar & pantau", d: "Setelah tiap pertemuan, guru mencatat materi dan evaluasi yang muncul di laporan perkembangan." },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero eyebrow="Cara kerja" title="Dari pendaftaran sampai belajar, semuanya terkelola" description="Berikut alur lengkap LesKu bagi orang tua dan guru mitra." />
      <Section>
        <h2 className="mb-8 text-2xl font-extrabold tracking-tight sm:text-3xl">Untuk orang tua</h2>
        <ol className="relative grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {parent.map((s, i) => (
            <li key={s.t}><Card className="relative h-full p-6">
              <span className="absolute right-5 top-4 text-5xl font-black text-primary/10">{i + 1}</span>
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-soft text-primary"><s.icon className="h-6 w-6" /></div>
              <h3 className="font-bold">{s.t}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
            </Card></li>
          ))}
        </ol>
      </Section>
      <div className="border-y border-border bg-muted/50">
        <Section>
          <h2 className="mb-8 text-2xl font-extrabold tracking-tight sm:text-3xl">Untuk guru mitra</h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[[UserPlus, "Daftar sebagai mitra", "Lengkapi profil, pendidikan, pengalaman, mapel, tarif, dan wilayah."], [ShieldCheck, "Verifikasi admin", "Dokumen diperiksa. Status: Pending, Under Review, Approved, Rejected, atau Suspended."], [CalendarCheck2, "Atur ketersediaan", "Tentukan hari dan jam mengajar. Sistem mencegah jadwal bentrok."], [GraduationCap, "Mengajar & mencatat", "Terima penugasan, ajar sesuai jadwal, catat materi, kehadiran, dan evaluasi."]].map(([I, t, d]) => {
              const C = I as typeof UserPlus;
              return <Card key={t as string} className="p-6"><div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-orange-500/15 text-accent"><C className="h-6 w-6" /></div><h3 className="font-bold">{t as string}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d as string}</p></Card>;
            })}
          </div>
        </Section>
      </div>
      <Section>
        <Card className="flex flex-col items-start gap-5 p-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4"><BellRing className="mt-1 h-6 w-6 shrink-0 text-primary" /><div><h3 className="text-lg font-bold">Notifikasi di setiap langkah</h3><p className="mt-1 text-sm text-muted-foreground">Pendaftaran, persetujuan, jadwal baru, perubahan jadwal, pengingat les, tagihan, dan pembayaran dikabarkan lewat pusat notifikasi.</p></div></div>
          <ButtonLink href="/daftar/orang-tua" variant="accent">Mulai daftar</ButtonLink>
        </Card>
      </Section>
    </>
  );
}
