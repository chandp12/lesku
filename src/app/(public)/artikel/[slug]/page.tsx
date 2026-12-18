import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, Tag } from "lucide-react";
import { Section } from "@/components/marketing/section";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { articles, getArticle } from "@/lib/articles";
import { fmtDate } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return articles.map((a) => ({ slug: a.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getArticle((await params).slug);
  return a ? { title: a.title, description: a.excerpt, openGraph: { type: "article", title: a.title, description: a.excerpt } } : {};
}

export default async function ArticlePage({ params }: Props) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const others = articles.filter((x) => x.slug !== a.slug).slice(0, 3);
  return (
    <>
      <div className="relative overflow-hidden border-b border-border" style={{ background: `linear-gradient(135deg, hsl(${a.hue} 85% 94%), hsl(${a.hue} 70% 86%))` }}>
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
          <Link href="/artikel" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:underline"><ArrowLeft className="h-4 w-4" /> Semua artikel</Link>
          <span className="flex w-fit items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-slate-800"><Tag className="h-3 w-3" />{a.category}</span>
          <h1 className="mt-4 text-balance text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">{a.title}</h1>
          <p className="mt-4 flex items-center gap-4 text-sm text-slate-700"><span>{fmtDate(a.date)}</span><span className="flex items-center gap-1"><Clock className="h-4 w-4" />{a.readMin} menit baca</span></p>
        </div>
      </div>
      <Section className="max-w-3xl">
        <article className="grid gap-5 text-[17px] leading-8">
          <p className="text-lg font-medium text-muted-foreground">{a.excerpt}</p>
          {a.body.map((b, i) => (
            <div key={i}>
              {b.h && <h2 className="mb-3 mt-4 text-2xl font-extrabold tracking-tight">{b.h}</h2>}
              {b.p && <p className="text-foreground/85">{b.p}</p>}
              {b.list && <ul className="mt-2 grid gap-2.5">{b.list.map((l) => <li key={l} className="flex gap-3 text-foreground/85"><CheckCircle2 className="mt-1.5 h-5 w-5 shrink-0 text-primary" />{l}</li>)}</ul>}
            </div>
          ))}
        </article>
        <Card className="mt-12 flex flex-col items-start gap-4 p-7 sm:flex-row sm:items-center sm:justify-between">
          <div><h3 className="text-lg font-bold">Butuh pendamping belajar untuk anak?</h3><p className="text-sm text-muted-foreground">Ajukan kebutuhan les dan LesKu bantu cocokkan gurunya.</p></div>
          <ButtonLink href="/daftar/orang-tua" variant="accent">Daftarkan Anak</ButtonLink>
        </Card>
        <h2 className="mb-5 mt-14 text-xl font-extrabold">Artikel lainnya</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {others.map((o) => (
            <Link key={o.slug} href={`/artikel/${o.slug}`} className="group rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-1 hover:shadow-pop">
              <div className="mb-3 grid h-12 w-12 place-items-center rounded-xl bg-soft text-primary"><Icon name={o.icon} className="h-6 w-6" /></div>
              <p className="text-sm font-bold leading-snug group-hover:text-primary">{o.title}</p>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
