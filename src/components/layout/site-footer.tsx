import Link from "next/link";
import { Camera, Mail, MapPin, MessageCircle, Phone, Video } from "lucide-react";
import { Logo } from "@/components/ui/logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-8">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            LesKu menghubungkan orang tua dengan guru privat profesional terverifikasi, lengkap dengan pencocokan otomatis, penjadwalan tanpa bentrok, dan laporan perkembangan belajar.
          </p>
          <div className="mt-5 flex gap-2">
            {[Camera, Video, MessageCircle].map((I, i) => (
              <span key={i} className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground"><I className="h-[18px] w-[18px]" /></span>
            ))}
          </div>
        </div>
        <FooterCol title="Platform" items={[["Tentang Kami", "/tentang"], ["Keunggulan", "/keunggulan"], ["Tampilan Aplikasi", "/tampilan"], ["Layanan", "/layanan"], ["Cara Kerja", "/cara-kerja"], ["Artikel", "/artikel"], ["Kontak", "/kontak"]]} />
        <FooterCol title="Bergabung" items={[["Daftar Orang Tua", "/daftar/orang-tua"], ["Gabung Jadi Guru", "/daftar/guru"], ["Masuk Orang Tua", "/masuk/orang-tua"], ["Masuk Guru", "/masuk/guru"], ["Cari Guru", "/guru"], ["FAQ", "/faq"]]} />
        <div>
          <h4 className="text-sm font-bold">Hubungi Kami</h4>
          <ul className="mt-4 grid gap-3 text-sm text-muted-foreground">
            <li className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />halo@lesku.example</li>
            <li className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />+62 21 0000 0000</li>
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />Tangerang Selatan, Banten</li>
          </ul>
          <p className="mt-3 text-xs text-muted-foreground/80">Kontak di atas adalah contoh untuk demonstrasi.</p>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} LesKu. Prototype startup EdTech.</p>
          <p>Seluruh angka statistik pada situs ini adalah data simulasi untuk demonstrasi.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div>
      <h4 className="text-sm font-bold">{title}</h4>
      <ul className="mt-4 grid gap-2.5 text-sm">
        {items.map(([label, href]) => (
          <li key={href}><Link href={href} className="text-muted-foreground transition-colors hover:text-primary">{label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
