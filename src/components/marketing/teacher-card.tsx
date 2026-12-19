import Link from "next/link";
import { MapPin, Star, Clock, BadgeCheck } from "lucide-react";
import { AvatarArt } from "@/components/ui/illustrations";
import { Badge } from "@/components/ui/badge";
import { methodLabel, type DemoTeacher } from "@/lib/demo-data";
import { rupiah } from "@/lib/utils";

export function TeacherCard({ t }: { t: DemoTeacher }) {
  return (
    <Link href={`/guru/${t.id}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all hover:-translate-y-1 hover:shadow-pop">
      <div className="relative aspect-[5/3] overflow-hidden">
        {t.avatarUrl ? <img src={t.avatarUrl} alt={`Foto ${t.name}`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <AvatarArt name={t.name} hue={t.hue} className="transition-transform duration-500 group-hover:scale-105" />}
        <div className="absolute left-3 top-3"><Badge tone={t.available ? "success" : "warning"}>{t.available ? "Tersedia" : "Penuh"}</Badge></div>
        <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-card/95 px-2.5 py-1 text-xs font-bold shadow-card">
          <BadgeCheck className="h-3.5 w-3.5 text-primary" /> Terverifikasi
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-bold leading-snug">{t.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{t.headline}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {t.subjects.slice(0, 3).map((s) => <Badge key={s} tone="primary">{s}</Badge>)}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {t.levels.map((l) => <Badge key={l}>{l}</Badge>)}
        </div>
        <dl className="mt-4 grid gap-1.5 text-sm text-muted-foreground">
          <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />{t.district}, {t.city}</div>
          <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" />{methodLabel[t.method]} · {t.yearsExperience} th pengalaman</div>
        </dl>
        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            <p className="text-xs text-muted-foreground">Tarif / jam</p>
            <p className="text-lg font-extrabold text-primary">{rupiah(t.rate)}</p>
          </div>
          {t.rating ? (
            <div className="flex items-center gap-1 text-sm font-bold"><Star className="h-4 w-4 fill-accent text-accent" />{t.rating.toFixed(1)}<span className="font-medium text-muted-foreground">({t.reviewCount})</span></div>
          ) : (
            <span className="text-xs text-muted-foreground">Belum ada ulasan</span>
          )}
        </div>
      </div>
    </Link>
  );
}
