import type { Metadata } from "next";
import { PageHero, Section } from "@/components/marketing/section";
import { Faq } from "@/components/marketing/faq";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "FAQ", description: "Pertanyaan yang sering diajukan seputar LesKu, guru privat, jadwal, pembayaran, dan keamanan data." };

export default function FaqPage() {
  return (
    <>
      <PageHero eyebrow="FAQ" title="Pertanyaan yang sering diajukan" description="Belum menemukan jawabannya? Tim kami siap membantu." />
      <Section><div className="mx-auto max-w-3xl"><Faq /><div className="mt-10 text-center"><ButtonLink href="/kontak" variant="outline">Tanya langsung ke kami</ButtonLink></div></div></Section>
    </>
  );
}
