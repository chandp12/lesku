import Link from "next/link";
import { FileCheck2, ShieldCheck } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/ui";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/dashboard/ui";
import { fmtDate } from "@/lib/format";

export const metadata = { title: "Verifikasi Guru" };

export default async function Page() {
  const { supabase } = await requireRole("ADMIN");
  const { data } = await supabase.from("teachers").select("id, status, headline, city, years_experience, document_paths, created_at, profiles(full_name, email), teacher_subjects(subject_id)").in("status", ["PENDING", "UNDER_REVIEW"]).order("created_at");
  return (
    <>
      <PageHeader title="Verifikasi Guru" description="Periksa profil dan dokumen calon guru, lalu setujui atau tolak dengan alasan." icon={ShieldCheck} />
      {!data?.length ? <EmptyState icon={FileCheck2} title="Antrean verifikasi kosong" description="Pendaftaran guru baru akan muncul di sini." /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((t: any) => (
            <Card key={t.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-3"><div><p className="font-bold">{t.profiles?.full_name || "—"}</p><p className="text-xs text-muted-foreground">{t.profiles?.email}</p></div><StatusBadge status={t.status} /></div>
              <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{t.headline || "Profil belum dilengkapi."}</p>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-muted/60 p-2"><dd className="text-base font-extrabold">{t.document_paths?.length ?? 0}</dd><dt className="text-muted-foreground">Dokumen</dt></div>
                <div className="rounded-lg bg-muted/60 p-2"><dd className="text-base font-extrabold">{t.teacher_subjects?.length ?? 0}</dd><dt className="text-muted-foreground">Mapel</dt></div>
                <div className="rounded-lg bg-muted/60 p-2"><dd className="text-base font-extrabold">{t.years_experience}</dd><dt className="text-muted-foreground">Tahun</dt></div>
              </dl>
              <p className="mt-3 text-xs text-muted-foreground">Mendaftar {fmtDate(t.created_at)}</p>
              <div className="mt-4 flex-1" />
              <ButtonLink href={`/dashboard/admin/guru/${t.id}`} className="w-full">Periksa & putuskan</ButtonLink>
            </Card>
          ))}
        </div>
      )}
      <p className="mt-6 text-sm text-muted-foreground">Guru yang sudah diputuskan dapat dilihat di <Link href="/dashboard/admin/guru" className="font-semibold text-primary">Data Guru</Link>.</p>
    </>
  );
}
