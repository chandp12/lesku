import { ArrowRight, GraduationCap, UsersRound } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";

export function RoleChooser({ mode }: { mode: "masuk" | "daftar" }) {
  const verb = mode === "masuk" ? "Masuk" : "Daftar";
  const cards = [
    { href: `/${mode}/orang-tua`, icon: UsersRound, title: `${verb} sebagai Orang Tua`, text: mode === "masuk" ? "Kelola anak, jadwal, tagihan, dan laporan perkembangan." : "Daftarkan satu atau lebih anak dan temukan guru yang cocok.", tone: "bg-soft text-primary", ring: "hover:border-primary/50" },
    { href: `/${mode}/guru`, icon: GraduationCap, title: `${verb} sebagai Guru Mitra`, text: mode === "masuk" ? "Lihat jadwal mengajar, siswa, riwayat belajar, dan honor." : "Bergabung sebagai mitra, lengkapi profil, dan tunggu verifikasi admin.", tone: "bg-orange-500/15 text-accent", ring: "hover:border-accent/50" },
  ];
  return (
    <div className="mx-auto grid max-w-3xl gap-5 sm:grid-cols-2">
      {cards.map((c, i) => (
        <Reveal key={c.href} delay={i * 100} from="zoom">
          <Link href={c.href} className={`group flex h-full flex-col rounded-3xl border border-border bg-card p-8 shadow-card transition-all hover:-translate-y-1.5 hover:shadow-pop ${c.ring}`}>
            <div className={`mb-5 grid h-16 w-16 place-items-center rounded-2xl transition-transform group-hover:scale-110 group-hover:-rotate-6 ${c.tone}`}><c.icon className="h-8 w-8" /></div>
            <h2 className="text-xl font-extrabold">{c.title}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{c.text}</p>
            <span className="mt-6 inline-flex items-center gap-2 font-bold text-primary">Lanjutkan <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
