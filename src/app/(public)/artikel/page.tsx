import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Tag } from "lucide-react";
import { PageHero, Section } from "@/components/marketing/section";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Reveal } from "@/components/ui/reveal";
import { articles } from "@/lib/articles";
import { fmtDate } from "@/lib/format";

export const metadata: Metadata = { title: "Artikel", description: "Tips belajar, panduan orang tua, dan persiapan ujian dari tim LesKu." };

export default function ArticlesPage() {
  const [hero, ...rest] = articles;
  return (
    <>
      <PageHero eyebrow="Artikel" title="Wawasan untuk orang tua dan pelajar" description="Panduan praktis seputar memilih guru, strategi belajar, dan persiapan ujian." />
      <Section>
        <Reveal>
          <Link href={`/artikel/${hero.slug}`} className="group grid overflow-hidden rounded-3xl border border-border bg-card shadow-card transition-shadow hover:shadow-pop md:grid-cols-2">
            <div className="grid min-h-60 place-items-center" style={{ background: `linear-gradient(135deg, hsl(${hero.hue} 85% 92%), hsl(${hero.hue} 70% 80%))` }}>
              <Icon name={hero.icon} className="h-24 w-24 text-white/90 transition-transform duration-500 group-hover:scale-110" />
            </div>
            <div className="p-8 sm:p-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1 text-xs font-bold text-primary"><Tag className="h-3 w-3" />{hero.category}</span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">{hero.title}</h2>
              <p className="mt-3 text-muted-foreground">{hero.excerpt}</p>
              <p className="mt-5 flex items-center gap-4 text-xs text-muted-foreground"><span>{fmtDate(hero.date)}</span><span className="flex items-center gap-1"><Clock className="h-3 w-3" />{hero.readMin} menit baca</span></p>
              <span className="mt-6 inline-flex items-center gap-2 font-bold text-primary">Baca selengkapnya <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </div>
          </Link>
        </Reveal>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((a, i) => (
            <Reveal key={a.slug} delay={i * 80}>
              <Link href={`/artikel/${a.slug}`} className="group block h-full">
                <Card className="h-full overflow-hidden transition-all group-hover:-translate-y-1 group-hover:shadow-pop">
                  <div className="grid h-40 place-items-center" style={{ background: `linear-gradient(135deg, hsl(${a.hue} 85% 92%), hsl(${a.hue} 70% 78%))` }}><Icon name={a.icon} className="h-14 w-14 text-white/90 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6" /></div>
                  <div className="p-6">
                    <span className="text-xs font-bold text-primary">{a.category}</span>
                    <h3 className="mt-2 text-lg font-bold leading-snug">{a.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{a.excerpt}</p>
                    <p className="mt-4 flex items-center gap-3 text-xs text-muted-foreground"><span>{fmtDate(a.date)}</span><span className="flex items-center gap-1"><Clock className="h-3 w-3" />{a.readMin} mnt</span></p>
                  </div>
                </Card>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
