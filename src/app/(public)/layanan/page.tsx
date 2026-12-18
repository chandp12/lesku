import type { Metadata } from "next";
import { Check } from "lucide-react";
import { PageHero, Section } from "@/components/marketing/section";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { ButtonLink } from "@/components/ui/button";
import { levelInfo, subjectList, type Level } from "@/lib/demo-data";

export const metadata: Metadata = { title: "Layanan", description: "Layanan les privat LesKu untuk SD, SMP, SMA, dan SMK, tatap muka maupun online." };

const detail: Record<Level, string[]> = {
  SD: ["Calistung dan matematika dasar", "Pendampingan PR harian", "IPA dan Bahasa Inggris dasar", "Pembiasaan belajar yang menyenangkan"],
  SMP: ["Matematika dan IPA terpadu", "Persiapan ujian sekolah", "Bahasa Inggris dan Bahasa Indonesia", "Strategi belajar mandiri"],
  SMA: ["Fisika, Kimia, Biologi, Matematika", "Persiapan UTBK dan ujian sekolah", "Ekonomi dan bahasa", "Pembahasan soal bertingkat"],
  SMK: ["Materi normatif dan adaptif", "Informatika, RPL, dan TKJ", "Akuntansi dan administrasi", "Pendampingan proyek dan praktik"],
};

export default function ServicesPage() {
  return (
    <>
      <PageHero eyebrow="Layanan" title="Les privat untuk setiap jenjang dan kebutuhan" description="Pilih jenjang, mata pelajaran, dan metode belajar. Admin LesKu membantu mencocokkan guru dan menyusun jadwal." />
      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          {(Object.keys(levelInfo) as Level[]).map((k) => (
            <Card key={k} className="p-7">
              <div className="flex items-center gap-4">
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-soft text-primary"><Icon name={levelInfo[k].icon} className="h-7 w-7" /></div>
                <div><h2 className="text-xl font-extrabold">{levelInfo[k].name}</h2><p className="text-sm font-semibold text-primary">{levelInfo[k].grades}</p></div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{levelInfo[k].blurb}</p>
              <ul className="mt-4 grid gap-2">{detail[k].map((d) => <li key={d} className="flex items-start gap-2.5 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{d}</li>)}</ul>
            </Card>
          ))}
        </div>
      </Section>
      <div className="border-y border-border bg-muted/50">
        <Section>
          <h2 className="mb-8 text-center text-3xl font-extrabold tracking-tight">Mata pelajaran tersedia</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">{subjectList.map((s) => (
            <Card key={s.name} className="p-5 text-center"><div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-soft text-primary"><Icon name={s.icon} className="h-6 w-6" /></div><p className="text-sm font-bold">{s.name}</p></Card>
          ))}</div>
        </Section>
      </div>
      <Section>
        <h2 className="mb-8 text-center text-3xl font-extrabold tracking-tight">Pilihan paket & metode</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {[["Satu kali pertemuan", "Cocok untuk mencoba atau persiapan ujian mendadak.", "Sekali bayar"], ["Paket mingguan", "Pertemuan rutin tiap minggu dengan jadwal tetap.", "Per minggu"], ["Paket bulanan", "Paling hemat untuk pendampingan berkelanjutan.", "Per bulan"]].map(([t, d, b]) => (
            <Card key={t} className="p-6"><p className="text-xs font-bold uppercase tracking-wider text-accent">{b}</p><h3 className="mt-2 text-lg font-bold">{t}</h3><p className="mt-2 text-sm text-muted-foreground">{d}</p></Card>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">Metode: tatap muka di rumah, online, atau gabungan. Tarif mengikuti tarif guru yang ditugaskan.</p>
        <div className="mt-8 text-center"><ButtonLink href="/daftar/orang-tua" size="lg" variant="accent">Mulai sekarang</ButtonLink></div>
      </Section>
    </>
  );
}
