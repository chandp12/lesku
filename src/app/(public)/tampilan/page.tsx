import type { Metadata } from "next";
import { Laptop, Moon, Palette, Smartphone, Sun, Tablet, Zap } from "lucide-react";
import { PageHero, Section, SectionHeading } from "@/components/marketing/section";
import { AdminMock, MatchMock, ParentMock, TeacherMock } from "@/components/marketing/app-mock";
import { Card } from "@/components/ui/card";
import { Reveal } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Tampilan Aplikasi", description: "Lihat gambaran dashboard LesKu untuk orang tua, guru mitra, dan admin. Responsif dengan mode terang dan gelap." };

const swatches = [["Biru LesKu", "#0a72e8"], ["Oranye aksen", "#ff7a1a"], ["Putih", "#ffffff"], ["Abu muda", "#f1f5f9"], ["Navy gelap", "#0b1220"]];

export default function ShowcasePage() {
  return (
    <>
      <PageHero eyebrow="Tampilan aplikasi" title="Dashboard yang rapi untuk tiga peran" description="Gambaran antarmuka di bawah dibuat dari komponen asli LesKu dengan data contoh (simulasi).">
        <div className="flex flex-wrap gap-2.5">{[[Laptop, "Laptop & PC"], [Tablet, "Tablet"], [Smartphone, "Ponsel"], [Sun, "Mode terang"], [Moon, "Mode gelap"]].map(([I, t]) => { const C = I as typeof Sun; return <span key={t as string} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-semibold shadow-card"><C className="h-4 w-4 text-primary" />{t as string}</span>; })}</div>
      </PageHero>
      <Section>
        <SectionHeading eyebrow="Orang tua" title="Sederhana dan ramah pengguna" description="Pantau jadwal, tagihan, dan perkembangan setiap anak dalam satu tempat." center={false} />
        <Reveal from="zoom"><ParentMock /></Reveal>
      </Section>
      <div className="border-y border-border bg-muted/50">
        <Section>
          <div className="grid items-start gap-10 lg:grid-cols-2">
            <Reveal from="left"><SectionHeading eyebrow="Guru mitra" title="Fokus mengajar, administrasi terbantu" description="Atur ketersediaan, lihat jadwal dan siswa, catat materi, dan pantau honor." center={false} /><TeacherMock /></Reveal>
            <Reveal from="right" delay={100}><SectionHeading eyebrow="Admin" title="Kendali penuh operasional" description="Verifikasi guru, kelola permintaan, setujui penugasan, dan pantau pembayaran." center={false} /><AdminMock /></Reveal>
          </div>
        </Section>
      </div>
      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal from="left"><SectionHeading eyebrow="Pencocokan guru" title="Rekomendasi berdasarkan skor" description="Admin melihat peringkat guru lengkap dengan alasan kecocokan, lalu menyetujui penugasan." center={false} /><MatchMock /></Reveal>
          <Reveal from="right" delay={100}>
            <Card className="p-7">
              <div className="mb-4 flex items-center gap-3"><Palette className="h-6 w-6 text-primary" /><h3 className="text-xl font-extrabold">Identitas visual</h3></div>
              <p className="text-sm text-muted-foreground">Warna mengikuti logo LesKu: biru sebagai primer, oranye sebagai aksen, dengan font Plus Jakarta Sans.</p>
              <div className="mt-5 grid grid-cols-5 gap-3">{swatches.map(([n, c]) => <div key={n} className="text-center"><div className="mb-2 h-14 rounded-xl border border-border" style={{ background: c }} /><p className="text-[11px] font-semibold leading-tight">{n}</p></div>)}</div>
              <ul className="mt-6 grid gap-3 text-sm">{[[Zap, "Animasi transisi halus dan skeleton loading"], [Smartphone, "Sidebar jadi drawer di ponsel"], [Moon, "Mode terang/gelap otomatis mengikuti perangkat"]].map(([I, t]) => { const C = I as typeof Zap; return <li key={t as string} className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-soft text-primary"><C className="h-4 w-4" /></span>{t as string}</li>; })}</ul>
            </Card>
          </Reveal>
        </div>
        <div className="mt-12 text-center"><ButtonLink href="/masuk" size="lg">Masuk Aplikasi</ButtonLink></div>
      </Section>
    </>
  );
}
