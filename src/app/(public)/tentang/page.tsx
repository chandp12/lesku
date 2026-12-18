import type { Metadata } from "next";
import { Compass, Eye, Heart, Lightbulb, Scale, Target, UsersRound } from "lucide-react";
import { PageHero, Section, SectionHeading } from "@/components/marketing/section";
import { Card } from "@/components/ui/card";
import { ClassroomScene } from "@/components/ui/illustrations";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Tentang Kami", description: "Kenali visi, misi, dan komitmen pendidikan LesKu sebagai sistem manajemen layanan guru privat." };

const missions = [
  "Menghadirkan guru privat yang terverifikasi dan relevan dengan kebutuhan setiap anak.",
  "Mengelola pendaftaran, pencocokan, penjadwalan, dan pembayaran dalam satu platform yang transparan.",
  "Memberi orang tua visibilitas atas proses dan perkembangan belajar anak.",
  "Memberdayakan guru mitra dengan jadwal, honor, dan administrasi yang tertata.",
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="Tentang kami" title="Kami membangun jembatan antara orang tua dan guru terbaik" description="LesKu bukan sekadar situs pencarian guru privat. LesKu adalah sistem manajemen layanan pendidikan end-to-end." />
      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Profil LesKu</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">LesKu mempertemukan orang tua siswa dengan guru privat profesional yang telah terdaftar dan diverifikasi sebagai mitra. Kami melayani jenjang SD/MI, SMP/MTs, SMA/MA, dan SMK.</p>
            <p className="mt-4 leading-relaxed text-muted-foreground">Di balik layar, LesKu mengelola pendaftaran siswa dan guru mitra, pencocokan guru, penjadwalan otomatis tanpa bentrok, pembayaran, serta pemantauan proses pembelajaran, sehingga orang tua tenang dan guru dapat fokus mengajar.</p>
          </div>
          <ClassroomScene />
        </div>
      </Section>
      <div className="border-y border-border bg-muted/50">
        <Section>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-8"><div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-soft text-primary"><Eye className="h-6 w-6" /></div><h3 className="text-xl font-bold">Visi</h3><p className="mt-3 leading-relaxed text-muted-foreground">Menjadi platform layanan guru privat terpercaya di Indonesia yang membuat pendampingan belajar berkualitas mudah diakses setiap keluarga.</p></Card>
            <Card className="p-8"><div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-orange-500/15 text-accent"><Compass className="h-6 w-6" /></div><h3 className="text-xl font-bold">Misi</h3>
              <ul className="mt-3 grid gap-2.5 text-sm leading-relaxed text-muted-foreground">{missions.map((m) => <li key={m} className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{m}</li>)}</ul></Card>
          </div>
        </Section>
      </div>
      <Section>
        <SectionHeading eyebrow="Tujuan & komitmen" title="Nilai yang kami pegang" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[[Target, "Tepat sasaran", "Guru dicocokkan berdasarkan data, bukan tebakan."], [Scale, "Transparan", "Tarif, jadwal, dan tagihan terlihat jelas."], [Heart, "Peduli anak", "Pendekatan ramah dan sesuai karakter anak."], [Lightbulb, "Berkembang", "Laporan belajar membantu perbaikan berkelanjutan."]].map(([I, t, d]) => {
            const C = I as typeof Target;
            return <Card key={t as string} className="p-6"><div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-soft text-primary"><C className="h-6 w-6" /></div><h3 className="font-bold">{t as string}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d as string}</p></Card>;
          })}
        </div>
        <Card className="mt-8 flex flex-col items-start gap-5 p-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-soft text-primary"><UsersRound className="h-6 w-6" /></div><div><h3 className="text-lg font-bold">Komitmen pendidikan</h3><p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">Kami berkomitmen menjaga kualitas guru, keamanan data anak, dan kejujuran informasi, termasuk menandai dengan jelas bagian prototype yang masih berupa simulasi.</p></div></div>
          <ButtonLink href="/kontak" variant="outline">Hubungi kami</ButtonLink>
        </Card>
      </Section>
    </>
  );
}
