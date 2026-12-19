import { Sparkles } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/ui";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { fmtDate } from "@/lib/format";

export const metadata = { title: "Pencocokan Guru" };

export default async function Page() {
  const { supabase } = await requireRole("ADMIN");
  const { data } = await supabase.from("lesson_requests").select("id, created_at, goal, sessions_per_week, duration_minutes, students(full_name, grade, education_levels(code)), subjects(name)").in("status", ["NEW", "MATCHING"]).order("created_at");
  return (
    <>
      <PageHeader title="Pencocokan Guru" description="Pilih permintaan untuk melihat rekomendasi guru berdasarkan skor kecocokan, lalu setujui guru dan jadwal." icon={Sparkles} />
      {!data?.length ? <EmptyState icon={Sparkles} title="Tidak ada permintaan yang menunggu" description="Permintaan les baru dari orang tua akan muncul di sini." /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((r: any) => (
            <Card key={r.id} className="flex flex-col p-5">
              <p className="text-xs font-semibold text-muted-foreground">{fmtDate(r.created_at)}</p>
              <h3 className="mt-1 font-bold">{r.students?.full_name} · {r.subjects?.name}</h3>
              <p className="text-sm text-muted-foreground">{r.students?.education_levels?.code} kelas {r.students?.grade} · {r.sessions_per_week}x/minggu · {r.duration_minutes} menit</p>
              {r.goal && <p className="mt-2 line-clamp-2 text-sm">“{r.goal}”</p>}
              <div className="mt-4 flex-1" />
              <ButtonLink href={`/dashboard/admin/pencocokan/${r.id}`} className="w-full"><Sparkles className="h-4 w-4" />Lihat rekomendasi</ButtonLink>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
