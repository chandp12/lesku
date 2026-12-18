import { Hammer } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/dashboard/ui";
import { ButtonLink } from "@/components/ui/button";

export function ComingSoon({ title, home }: { title: string; home: string }) {
  return (
    <>
      <PageHeader title={title} />
      <EmptyState icon={Hammer} title="Fitur ini dibangun di tahap berikutnya" description="Struktur database, aturan keamanan, dan fungsi penjadwalan sudah siap. Antarmuka halaman ini akan ditambahkan pada tahap pengembangan dashboard." action={<ButtonLink href={home} variant="outline">Kembali ke ringkasan</ButtonLink>} />
    </>
  );
}
