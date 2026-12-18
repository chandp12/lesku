import type { Metadata } from "next";
import {
  ArrowRight, BadgeCheck, CalendarCheck2, ChartLine, ClipboardList, CreditCard, GraduationCap, HeartHandshake,
  MapPinned, Quote, ShieldCheck, Sparkles, UserPlus, UsersRound, Wand2, Clock, Moon, Smartphone, Star,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { ClassroomScene, HeroIllustration } from "@/components/ui/illustrations";
import { Section, SectionHeading } from "@/components/marketing/section";
import { TeacherCard } from "@/components/marketing/teacher-card";
import { Faq } from "@/components/marketing/faq";
import { Reveal, CountUp } from "@/components/ui/reveal";
import { AdminMock, ParentMock, TeacherMock } from "@/components/marketing/app-mock";
import { articles } from "@/lib/articles";
import Link from "next/link";
import { demoTeachers, levelInfo, subjectList, testimonials, type Level } from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "Temukan Guru Privat Terbaik untuk Masa Depan Anak",
  description: "LesKu membantu orang tua menemukan guru privat profesional untuk SD, SMP, SMA, dan SMK dengan pencocokan otomatis dan jadwal tanpa bentrok.",
};

const features = [
  { icon: BadgeCheck, title: "Guru terverifikasi", text: "Setiap guru melewati pemeriksaan dokumen, pendidikan, dan pengalaman oleh tim admin LesKu." },
  { icon: Wand2, title: "Pencocokan otomatis", text: "Skor kecocokan menilai mapel, jenjang, lokasi, jadwal, tarif, dan pengalaman guru." },
  { icon: CalendarCheck2, title: "Jadwal tanpa bentrok", text: "Sistem mencegah guru atau siswa memiliki dua jadwal pada waktu yang sama." },
  { icon: UsersRound, title: "Satu akun, banyak anak", text: "Kelola beberapa anak dengan kebutuhan, guru, dan jadwal yang terpisah." },
  { icon: ChartLine, title: "Laporan perkembangan", text: "Materi, kehadiran, tugas, dan evaluasi dicatat guru setelah setiap pertemuan." },
  { icon: ShieldCheck, title: "Privasi terjaga", text: "Alamat lengkap tidak dibuka ke publik dan data anak hanya untuk pihak berwenang." },
];

const steps = [
  { icon: UserPlus, title: "Daftar & tambah anak", text: "Buat akun orang tua, lalu isi profil setiap anak." },
  { icon: ClipboardList, title: "Ajukan kebutuhan les", text: "Pilih mapel, frekuensi, metode, lokasi, dan preferensi waktu." },
  { icon: HeartHandshake, title: "Dicocokkan & disetujui", text: "Sistem merekomendasikan guru, admin menetapkan penugasan dan jadwal." },
  { icon: CreditCard, title: "Bayar & mulai belajar", text: "Selesaikan tagihan, lalu pantau jadwal dan perkembangan anak." },
];

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <div className="relative overflow-hidden">
        <div className="dot-grid absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <div className="animate-blob absolute -right-24 -top-24 -z-10 h-96 w-96 rounded-full bg-primary/20 blur-3xl" aria-hidden />
        <div className="animate-blob absolute -left-24 top-40 -z-10 h-72 w-72 rounded-full bg-accent/20 blur-3xl [animation-delay:-6s]" aria-hidden />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-2 lg:gap-6 lg:px-8 lg:pb-24 lg:pt-16">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-bold text-primary shadow-card">
              <Sparkles className="h-3.5 w-3.5" /> Platform les privat SD sampai SMA/SMK
            </span>
            <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Temukan Guru Privat Terbaik untuk <span className="gradient-text">Masa Depan Anak.</span>
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
              LesKu membantu orang tua menemukan guru privat profesional yang tepat untuk mendampingi perjalanan belajar anak, mulai dari SD hingga SMA/SMK.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/daftar/orang-tua" size="lg" variant="accent">Daftarkan Anak Sekarang <ArrowRight className="h-4 w-4" /></ButtonLink>
              <ButtonLink href="/daftar/guru" size="lg" variant="outline"><GraduationCap className="h-4 w-4" /> Gabung Menjadi Guru</ButtonLink>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted-foreground">
              {["Guru terverifikasi", "Jadwal tanpa bentrok", "Laporan tiap pertemuan"].map((t) => (
                <li key={t} className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-primary" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="animate-fade-up [animation-delay:150ms]">
            <HeroIllustration />
          </div>
        </div>
      </div>

      {/* MARQUEE MAPEL */}
      <div className="border-y border-border bg-card py-5" aria-hidden>
        <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
          <div className="marquee gap-4">
            {[...subjectList, ...subjectList].map((m, i) => (
              <span key={i} className="mx-2 inline-flex shrink-0 items-center gap-2.5 rounded-full border border-border bg-muted/60 px-5 py-2.5 text-sm font-bold">
                <Icon name={m.icon} className="h-4 w-4 text-primary" />{m.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* STATISTIK SIMULASI */}
      <Section className="pb-0">
        <Reveal from="zoom">
          <Card className="grid grid-cols-2 gap-6 p-6 sm:p-8 lg:grid-cols-4">
            {[[8, "", "Guru contoh", UsersRound], [4, "", "Jenjang pendidikan", GraduationCap], [10, "", "Mata pelajaran", Sparkles], [7, "", "Kota contoh", MapPinned]].map(([n, suf, l, I]) => {
              const C = I as typeof UsersRound;
              return (
                <div key={l as string} className="text-center">
                  <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl bg-soft text-primary"><C className="h-5 w-5" /></div>
                  <p className="text-3xl font-extrabold text-primary sm:text-4xl"><CountUp to={n as number} suffix={suf as string} /></p>
                  <p className="mt-1 text-sm font-medium text-muted-foreground">{l as string}</p>
                </div>
              );
            })}
            <p className="col-span-2 text-center text-xs text-muted-foreground lg:col-span-4">Angka di atas adalah data simulasi untuk demonstrasi prototype, bukan data perusahaan sebenarnya.</p>
          </Card>
        </Reveal>
      </Section>

      {/* KEUNGGULAN */}
      <Section>
        <SectionHeading eyebrow="Keunggulan LesKu" title="Lebih dari sekadar mencari guru privat" description="LesKu mengelola seluruh perjalanan les: dari pendaftaran, pencocokan, penjadwalan, pembayaran, hingga laporan belajar." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 70}><Card className="group h-full p-6 transition-all hover:-translate-y-1 hover:shadow-pop">
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><f.icon className="h-6 w-6" /></div>
              <h3 className="text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            </Card></Reveal>
          ))}
        </div>
      </Section>

      {/* PREVIEW APLIKASI */}
      <div className="bg-soft/60">
        <Section>
          <SectionHeading eyebrow="Tampilan aplikasi" title="Dashboard modern untuk orang tua, guru, dan admin" description="Rapi, responsif, dan tersedia dalam mode terang maupun gelap. Data pada gambar adalah contoh simulasi." />
          <div className="grid items-start gap-6 lg:grid-cols-5">
            <Reveal from="left" className="lg:col-span-3"><ParentMock /></Reveal>
            <Reveal from="right" delay={120} className="lg:col-span-2"><TeacherMock /></Reveal>
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Reveal><AdminMock /></Reveal>
            <Reveal delay={120}>
              <Card className="flex h-full flex-col justify-center p-8">
                <h3 className="text-2xl font-extrabold tracking-tight">Nyaman di semua perangkat</h3>
                <p className="mt-2 text-muted-foreground">Navigasi menyesuaikan layar: sidebar di laptop, menu geser di ponsel, dan tabel yang bisa digulir.</p>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[[Smartphone, "Ponsel & tablet"], [Moon, "Mode gelap"], [Clock, "Skeleton loading"], [Sparkles, "Animasi halus"]].map(([I, t]) => { const C = I as typeof Moon; return <li key={t as string} className="flex items-center gap-3 rounded-xl bg-muted/60 px-4 py-3 text-sm font-semibold"><C className="h-5 w-5 text-primary" />{t as string}</li>; })}
                </ul>
                <div className="mt-6"><ButtonLink href="/tampilan" variant="outline">Lihat semua tampilan <ArrowRight className="h-4 w-4" /></ButtonLink></div>
              </Card>
            </Reveal>
          </div>
        </Section>
      </div>

      {/* JENJANG */}
      <div className="border-y border-border bg-muted/50">
        <Section>
          <SectionHeading eyebrow="Jenjang pendidikan" title="Pendampingan untuk setiap tahap belajar" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(Object.keys(levelInfo) as Level[]).map((k, i) => (
              <Card key={k} className="relative overflow-hidden p-6">
                <span className="absolute -right-3 -top-4 text-8xl font-black text-primary/5">{k}</span>
                <div className={`mb-4 grid h-12 w-12 place-items-center rounded-2xl ${i % 2 ? "bg-orange-500/15 text-accent" : "bg-soft text-primary"}`}><Icon name={levelInfo[k].icon} className="h-6 w-6" /></div>
                <h3 className="text-lg font-bold">{levelInfo[k].name}</h3>
                <p className="text-xs font-semibold text-primary">{levelInfo[k].grades}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{levelInfo[k].blurb}</p>
              </Card>
            ))}
          </div>
        </Section>
      </div>

      {/* MAPEL */}
      <Section>
        <SectionHeading eyebrow="Mata pelajaran" title="Pilih mapel yang anak butuhkan" description="Dari mapel dasar sampai materi produktif SMK, tersedia guru yang menguasainya." />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {subjectList.map((s) => (
            <Card key={s.name} className="p-5 text-center transition-all hover:-translate-y-1 hover:border-primary/40">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-soft text-primary"><Icon name={s.icon} className="h-6 w-6" /></div>
              <p className="text-sm font-bold leading-snug">{s.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{s.desc}</p>
            </Card>
          ))}
        </div>
      </Section>

      {/* CARA KERJA */}
      <div className="bg-soft/60">
        <Section>
          <SectionHeading eyebrow="Cara kerja" title="Empat langkah mudah menuju les yang tepat" />
          <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <Card className="h-full p-6">
                  <span className="absolute -top-3 left-6 grid h-8 w-8 place-items-center rounded-full bg-accent text-sm font-extrabold text-accent-foreground shadow-card">{i + 1}</span>
                  <div className="mb-4 mt-2 grid h-12 w-12 place-items-center rounded-2xl bg-soft text-primary"><s.icon className="h-6 w-6" /></div>
                  <h3 className="font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </Card>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center"><ButtonLink href="/cara-kerja" variant="outline">Lihat alur lengkap <ArrowRight className="h-4 w-4" /></ButtonLink></div>
        </Section>
      </div>

      {/* GURU PILIHAN */}
      <Section>
        <SectionHeading eyebrow="Guru pilihan" title="Kenali guru mitra LesKu" description="Profil di bawah adalah data demonstrasi dari beberapa kota di Indonesia." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {demoTeachers.slice(0, 4).map((t) => <TeacherCard key={t.id} t={t} />)}
        </div>
        <div className="mt-10 text-center"><ButtonLink href="/guru" size="lg">Lihat semua guru <ArrowRight className="h-4 w-4" /></ButtonLink></div>
      </Section>

      {/* LOKASI + PRIVASI */}
      <Section className="pt-0">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <ClassroomScene />
          <div>
            <span className="mb-3 inline-block rounded-full bg-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">Dekat dan aman</span>
            <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">Guru di sekitar lokasi belajar anak</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">Cari berdasarkan provinsi, kota, kecamatan, atau titik lokasi. Kami hanya menampilkan area layanan guru, bukan alamat rumahnya.</p>
            <ul className="mt-6 grid gap-3">
              {[[MapPinned, "Pencarian berdasarkan lokasi dan jarak perkiraan"], [ShieldCheck, "Alamat lengkap guru dan anak dirahasiakan"], [CalendarCheck2, "Hanya guru yang tersedia di jam yang Anda butuhkan"]].map(([I, t], i) => {
                const C = I as typeof MapPinned;
                return <li key={i} className="flex items-start gap-3"><span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-soft text-primary"><C className="h-4 w-4" /></span><span className="text-sm font-medium leading-relaxed">{t as string}</span></li>;
              })}
            </ul>
          </div>
        </div>
      </Section>

      {/* DUA PERAN */}
      <Section>
        <SectionHeading eyebrow="Pilih peran Anda" title="Satu platform, dua pintu masuk" description="Orang tua dan guru memiliki pendaftaran dan login yang terpisah." />
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal from="left"><Card className="h-full border-primary/20 p-8"><div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-soft text-primary"><UsersRound className="h-7 w-7" /></div><h3 className="text-2xl font-extrabold">Untuk Orang Tua</h3><ul className="mt-4 grid gap-2.5 text-sm">{["Daftarkan banyak anak dalam satu akun", "Lihat guru terverifikasi di sekitar Anda", "Pantau jadwal, tagihan, dan perkembangan"].map((t) => <li key={t} className="flex gap-2.5"><BadgeCheck className="h-5 w-5 shrink-0 text-primary" />{t}</li>)}</ul><div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="/daftar/orang-tua" variant="accent">Daftar Orang Tua</ButtonLink><ButtonLink href="/masuk/orang-tua" variant="outline">Masuk</ButtonLink></div></Card></Reveal>
          <Reveal from="right" delay={100}><Card className="h-full border-accent/30 p-8"><div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-orange-500/15 text-accent"><GraduationCap className="h-7 w-7" /></div><h3 className="text-2xl font-extrabold">Untuk Guru Mitra</h3><ul className="mt-4 grid gap-2.5 text-sm">{["Dapatkan siswa sesuai keahlian dan lokasi", "Atur ketersediaan, jadwal tertata otomatis", "Catat materi dan pantau honor"].map((t) => <li key={t} className="flex gap-2.5"><BadgeCheck className="h-5 w-5 shrink-0 text-accent" />{t}</li>)}</ul><div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="/daftar/guru">Gabung Jadi Guru</ButtonLink><ButtonLink href="/masuk/guru" variant="outline">Masuk</ButtonLink></div></Card></Reveal>
        </div>
      </Section>

      {/* ARTIKEL */}
      <div className="bg-soft/60">
        <Section>
          <SectionHeading eyebrow="Artikel" title="Tips belajar dan panduan orang tua" />
          <div className="grid gap-5 md:grid-cols-3">
            {articles.slice(0, 3).map((a, i) => (
              <Reveal key={a.slug} delay={i * 90}>
                <Link href={`/artikel/${a.slug}`} className="group block h-full">
                  <Card className="h-full overflow-hidden transition-all group-hover:-translate-y-1 group-hover:shadow-pop">
                    <div className="grid h-36 place-items-center" style={{ background: `linear-gradient(135deg, hsl(${a.hue} 85% 92%), hsl(${a.hue} 70% 78%))` }}><Icon name={a.icon} className="h-12 w-12 text-white/90 transition-transform duration-500 group-hover:scale-110" /></div>
                    <div className="p-6"><span className="text-xs font-bold text-primary">{a.category}</span><h3 className="mt-2 font-bold leading-snug">{a.title}</h3><p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{a.excerpt}</p></div>
                  </Card>
                </Link>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 text-center"><ButtonLink href="/artikel" variant="outline">Semua artikel <ArrowRight className="h-4 w-4" /></ButtonLink></div>
        </Section>
      </div>

      {/* TESTIMONI */}
      <div className="border-y border-border bg-muted/50">
        <Section>
          <SectionHeading eyebrow="Testimoni" title="Cerita orang tua" description="Contoh testimoni di bawah adalah ilustrasi untuk demonstrasi prototype dan bukan ulasan pengguna sungguhan." />
          <div className="grid gap-5 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 90}><Card className="flex h-full flex-col p-6">
                <div className="flex items-center justify-between"><Quote className="h-8 w-8 text-accent" /><span className="flex gap-0.5">{Array.from({ length: 5 }).map((_, k) => <Star key={k} className="h-4 w-4 fill-accent text-accent" />)}</span></div>
                <p className="mt-4 flex-1 text-sm leading-relaxed">{t.quote}</p>
                <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{t.name.split(" ")[1][0]}</span>
                  <div><p className="text-sm font-bold">{t.name}</p><p className="text-xs text-muted-foreground">{t.role}</p></div>
                </div>
              </Card></Reveal>
            ))}
          </div>
        </Section>
      </div>

      {/* FAQ */}
      <Section>
        <SectionHeading eyebrow="FAQ" title="Pertanyaan yang sering diajukan" />
        <div className="mx-auto max-w-3xl"><Faq limit={5} /></div>
        <div className="mt-8 text-center"><ButtonLink href="/faq" variant="ghost">Lihat semua pertanyaan <ArrowRight className="h-4 w-4" /></ButtonLink></div>
      </Section>

      {/* CTA */}
      <Section className="pt-0">
        <div className="relative overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground sm:p-14">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" aria-hidden />
          <div className="absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-accent/40" aria-hidden />
          <div className="relative max-w-2xl">
            <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">Siap membantu anak belajar lebih percaya diri?</h2>
            <p className="mt-3 text-lg text-white/85">Daftar gratis, ajukan kebutuhan les, dan biarkan LesKu menemukan guru yang paling cocok.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/daftar/orang-tua" size="lg" variant="accent">Daftarkan Anak Sekarang</ButtonLink>
              <ButtonLink href="/daftar/guru" size="lg" className="bg-white/15 text-white hover:bg-white/25 shadow-none">Gabung Menjadi Guru</ButtonLink>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
