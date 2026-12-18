import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { PageHero, Section } from "@/components/marketing/section";
import { Card } from "@/components/ui/card";
import { ContactForm } from "@/components/marketing/contact-form";

export const metadata: Metadata = { title: "Kontak", description: "Hubungi tim LesKu untuk pertanyaan layanan atau kemitraan guru." };

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Kontak" title="Ada yang ingin ditanyakan?" description="Kirim pesan kepada kami dan tim LesKu akan membalas secepatnya." />
      <Section>
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div className="grid content-start gap-4">
            {[[Mail, "Email", "halo@lesku.example"], [Phone, "Telepon / WhatsApp", "+62 21 0000 0000"], [MapPin, "Alamat", "Tangerang Selatan, Banten"], [Clock, "Jam layanan", "Senin–Sabtu, 08.00–17.00 WIB"]].map(([I, t, d]) => {
              const C = I as typeof Mail;
              return <Card key={t as string} className="flex items-center gap-4 p-5"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-soft text-primary"><C className="h-6 w-6" /></div><div><p className="text-sm text-muted-foreground">{t as string}</p><p className="font-bold">{d as string}</p></div></Card>;
            })}
            <p className="text-xs text-muted-foreground">Informasi kontak adalah contoh untuk demonstrasi prototype.</p>
          </div>
          <Card className="p-6 sm:p-8"><h2 className="text-xl font-bold">Kirim pesan</h2><ContactForm /></Card>
        </div>
      </Section>
    </>
  );
}
