import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, BookOpen, Briefcase, CalendarDays, GraduationCap, MapPin, ShieldCheck, Star } from "lucide-react";
import { AvatarArt } from "@/components/ui/illustrations";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Section } from "@/components/marketing/section";
import { getPublicTeacher } from "@/services/teachers";
import { methodLabel } from "@/lib/demo-data";
import { rupiah } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { teacher } = await getPublicTeacher(id);
  return teacher ? { title: teacher.name, description: teacher.headline } : { title: "Guru tidak ditemukan" };
}

export default async function TeacherDetail({ params }: Props) {
  const { id } = await params;
  const { teacher: t, source } = await getPublicTeacher(id);
  if (!t) notFound();
  const allDays = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

  return (
    <Section className="pt-8">
      <nav className="mb-6 text-sm text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/guru" className="hover:text-primary">Guru</Link> <span aria-hidden>/</span> <span className="font-semibold text-foreground">{t.name}</span>
      </nav>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-6">
          <Card className="overflow-hidden">
            <div className="flex flex-col gap-6 p-6 sm:flex-row sm:p-8">
              <div className="h-36 w-36 shrink-0 overflow-hidden rounded-3xl sm:h-40 sm:w-40">{t.avatarUrl ? <img src={t.avatarUrl} alt={`Foto ${t.name}`} className="h-full w-full object-cover" /> : <AvatarArt name={t.name} hue={t.hue} />}</div>
              <div>
                <div className="flex flex-wrap items-center gap-2"><Badge tone="primary"><BadgeCheck className="h-3.5 w-3.5" /> Terverifikasi LesKu</Badge><Badge tone={t.available ? "success" : "warning"}>{t.available ? "Tersedia" : "Jadwal penuh"}</Badge></div>
                <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{t.name}</h1>
                <p className="mt-1 text-muted-foreground">{t.headline}</p>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-primary" />{t.district}, {t.city}, {t.province}</span>
                  <span className="flex items-center gap-1.5"><Briefcase className="h-4 w-4 text-primary" />{t.yearsExperience} tahun pengalaman</span>
                  {t.rating && <span className="flex items-center gap-1.5 font-bold"><Star className="h-4 w-4 fill-accent text-accent" />{t.rating.toFixed(1)} <span className="font-normal text-muted-foreground">({t.reviewCount} ulasan)</span></span>}
                </div>
              </div>
            </div>
          </Card>

          <Card><CardHeader><CardTitle>Tentang guru</CardTitle></CardHeader><CardContent><p className="leading-relaxed text-muted-foreground">{t.bio}</p></CardContent></Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card><CardHeader><CardTitle className="flex items-center gap-2"><GraduationCap className="h-5 w-5 text-primary" />Pendidikan</CardTitle></CardHeader>
              <CardContent className="grid gap-4">{t.education.length ? t.education.map((e) => (
                <div key={e.degree} className="border-l-2 border-primary/30 pl-4"><p className="font-semibold">{e.degree}</p><p className="text-sm text-muted-foreground">{e.institution} · {e.years}</p></div>
              )) : <p className="text-sm text-muted-foreground">Belum diisi.</p>}</CardContent></Card>
            <Card><CardHeader><CardTitle className="flex items-center gap-2"><Briefcase className="h-5 w-5 text-primary" />Pengalaman</CardTitle></CardHeader>
              <CardContent className="grid gap-4">{t.experience.length ? t.experience.map((e) => (
                <div key={e.org + e.position} className="border-l-2 border-accent/40 pl-4"><p className="font-semibold">{e.position}</p><p className="text-sm text-muted-foreground">{e.org} · {e.years}</p></div>
              )) : <p className="text-sm text-muted-foreground">Belum diisi.</p>}</CardContent></Card>
          </div>

          <Card><CardHeader><CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary" />Mata pelajaran & jenjang</CardTitle></CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex flex-wrap gap-2">{t.subjects.map((s) => <Badge key={s} tone="primary">{s}</Badge>)}</div>
              <div className="flex flex-wrap gap-2">{t.levels.map((l) => <Badge key={l}>{l}</Badge>)}</div>
            </CardContent></Card>

          <Card><CardHeader><CardTitle>Ulasan terverifikasi</CardTitle></CardHeader>
            <CardContent>{t.reviewCount ? <p className="text-sm text-muted-foreground">{t.reviewCount} ulasan dari orang tua yang menyelesaikan les bersama guru ini.</p> : <p className="text-sm text-muted-foreground">Belum ada ulasan. Ulasan hanya dapat ditulis orang tua setelah les benar-benar selesai.</p>}</CardContent></Card>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="p-6">
            <p className="text-sm text-muted-foreground">Tarif per jam</p>
            <p className="text-3xl font-extrabold text-primary">{rupiah(t.rate)}</p>
            <p className="mt-1 text-xs text-muted-foreground">{methodLabel[t.method]}</p>
            <div className="my-5 border-t border-border pt-5">
              <p className="mb-3 flex items-center gap-2 text-sm font-bold"><CalendarDays className="h-4 w-4 text-primary" />Hari tersedia</p>
              <div className="grid grid-cols-7 gap-1.5">{allDays.map((d) => (
                <span key={d} className={`grid h-9 place-items-center rounded-lg text-xs font-bold ${t.days.includes(d) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{d}</span>
              ))}</div>
            </div>
            <ButtonLink href={`/dashboard/orang-tua/permintaan/baru?guru=${encodeURIComponent(t.name)}`} className="w-full" variant="accent" size="lg">Ajukan Les</ButtonLink>
            <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Penugasan resmi dan jadwal ditetapkan admin LesKu setelah pencocokan.</p>
            {source === "demo" && <p className="mt-3 rounded-lg bg-orange-500/10 p-2.5 text-xs font-medium">Profil ini adalah data demonstrasi (simulasi).</p>}
          </Card>
        </aside>
      </div>
    </Section>
  );
}
