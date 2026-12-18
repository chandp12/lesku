import type { Metadata } from "next";
import { BadgeCheck, CalendarCheck2, Check, ChartLine, Lock, MapPinned, Minus, ShieldCheck, Sparkles, UsersRound, Wallet, Wand2 } from "lucide-react";
import { PageHero, Section, SectionHeading } from "@/components/marketing/section";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { MatchMock, ParentMock } from "@/components/marketing/app-mock";
import { ClassroomScene } from "@/components/ui/illustrations";

export const metadata: Metadata = { title: "Keunggulan", description: "Kenapa orang tua dan guru memilih LesKu: verifikasi, pencocokan otomatis, jadwal tanpa bentrok, pembayaran transparan, dan privasi terjaga." };

const blocks = [
  { icon: BadgeCheck, title: "Guru terverifikasi, bukan sekadar terdaftar", text: "Setiap calon guru mengirim profil, riwayat pendidikan, pengalaman, dan dokumen. Admin LesKu memeriksa dan memberi status sebelum guru dapat dipilih.", points: ["Status jelas: Pending, Ditinjau, Disetujui, Ditolak, Ditangguhkan", "Guru yang belum disetujui tidak pernah tampil", "Ulasan hanya dari les yang benar-benar selesai"] },
  { icon: Wand2, title: "Pencocokan otomatis berbasis skor", text: "Sistem menilai kecocokan guru dengan kebutuhan anak, lalu merekomendasikan yang terbaik kepada admin untuk disetujui.", points: ["Mapel, jenjang, lokasi, jadwal, tarif, dan pengalaman", "Bobot penilaian dapat diatur admin", "Guru yang tidak memenuhi syarat otomatis disaring"] },
  { icon: CalendarCheck2, title: "Jadwal otomatis tanpa bentrok", text: "Slot jadwal disusun dari ketersediaan guru dan jadwal anak. Pengecekan bentrok dilakukan di level database sehingga aman walau banyak permintaan bersamaan.", points: ["Satu kali, mingguan, atau bulanan", "Perubahan jadwal lewat pengajuan dan persetujuan", "Notifikasi otomatis ke orang tua dan guru"] },
  { icon: UsersRound, title: "Satu akun untuk beberapa anak", text: "Setiap anak punya profil, kebutuhan, guru, jadwal, dan laporan sendiri-sendiri dalam satu dashboard keluarga.", points: ["Jenjang dan kelas berbeda dalam satu akun", "Data anak terpisah dan terlindungi", "Tagihan dan riwayat per anak"] },
];

const compare = [
  ["Verifikasi guru oleh pihak platform", true, false],
  ["Rekomendasi guru berbasis skor", true, false],
  ["Jadwal bebas bentrok otomatis", true, false],
  ["Laporan perkembangan tiap pertemuan", true, false],
  ["Tagihan dan riwayat transaksi tercatat", true, false],
  ["Satu akun untuk banyak anak", true, false],
] as const;

export default function AdvantagesPage() {
  return (
    <>
      <PageHero eyebrow="Keunggulan" title="Dibuat agar les privat lebih tenang dan terukur" description="LesKu mengurus seluruh proses di belakang layar, supaya orang tua fokus pada anak dan guru fokus mengajar." />

      <Section>
        <div className="grid gap-20">
          {blocks.map((b, i) => (
            <div key={b.title} className="grid items-center gap-10 lg:grid-cols-2">
              <Reveal from={i % 2 ? "right" : "left"} className={i % 2 ? "lg:order-2" : ""}>
                <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-soft text-primary"><b.icon className="h-7 w-7" /></div>
                <h2 className="text-balance text-3xl font-extrabold tracking-tight">{b.title}</h2>
                <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{b.text}</p>
                <ul className="mt-5 grid gap-3">{b.points.map((p) => <li key={p} className="flex items-start gap-3 font-medium"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-600"><Check className="h-3.5 w-3.5" /></span>{p}</li>)}</ul>
              </Reveal>
              <Reveal from={i % 2 ? "left" : "right"} delay={120}>
                {i === 1 ? <MatchMock /> : i === 3 ? <ParentMock /> : <ClassroomScene />}
              </Reveal>
            </div>
          ))}
        </div>
      </Section>

      <div className="border-y border-border bg-muted/50">
        <Section>
          <SectionHeading eyebrow="Perbandingan" title="LesKu dibanding mencari guru secara manual" />
          <Reveal>
            <Card className="mx-auto max-w-3xl overflow-hidden">
              <div className="grid grid-cols-[1fr_88px_88px] border-b border-border bg-muted/60 px-5 py-3 text-xs font-bold uppercase tracking-wide text-muted-foreground sm:grid-cols-[1fr_120px_120px]"><span>Fitur</span><span className="text-center text-primary">LesKu</span><span className="text-center">Manual</span></div>
              {compare.map(([t, a, b]) => (
                <div key={t} className="grid grid-cols-[1fr_88px_88px] items-center border-b border-border px-5 py-4 text-sm last:border-0 sm:grid-cols-[1fr_120px_120px]">
                  <span className="font-semibold">{t}</span>
                  <span className="grid place-items-center">{a ? <Check className="h-5 w-5 text-emerald-600" /> : <Minus className="h-5 w-5 text-muted-foreground" />}</span>
                  <span className="grid place-items-center">{b ? <Check className="h-5 w-5 text-emerald-600" /> : <Minus className="h-5 w-5 text-muted-foreground" />}</span>
                </div>
              ))}
            </Card>
          </Reveal>
        </Section>
      </div>

      <Section>
        <SectionHeading eyebrow="Lebih banyak alasan" title="Semua yang Anda perlukan dalam satu platform" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[[MapPinned, "Cari dekat lokasi", "Filter provinsi, kota, kecamatan, dan jarak perkiraan."], [Wallet, "Pembayaran transparan", "Tagihan rinci, status jelas, riwayat tersimpan."], [ChartLine, "Laporan perkembangan", "Materi, kehadiran, tugas, dan evaluasi per pertemuan."], [Lock, "Privasi terjaga", "Alamat lengkap dirahasiakan, akses dibatasi per peran."], [ShieldCheck, "Keamanan berlapis", "Otorisasi server dan Row Level Security di database."], [Sparkles, "Antarmuka modern", "Responsif di HP, tablet, laptop, dengan mode terang dan gelap."]].map(([I, t, d], i) => {
            const C = I as typeof Lock;
            return <Reveal key={t as string} delay={i * 70}><Card className="h-full p-6 transition-all hover:-translate-y-1 hover:shadow-pop"><div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-orange-500/15 text-accent"><C className="h-6 w-6" /></div><h3 className="font-bold">{t as string}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d as string}</p></Card></Reveal>;
          })}
        </div>
        <div className="mt-12 flex flex-wrap justify-center gap-3"><ButtonLink href="/daftar/orang-tua" size="lg" variant="accent">Daftar sebagai Orang Tua</ButtonLink><ButtonLink href="/daftar/guru" size="lg" variant="outline">Gabung sebagai Guru</ButtonLink></div>
      </Section>
    </>
  );
}
