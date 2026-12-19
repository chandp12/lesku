import { History } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { Empty } from "@/components/dashboard/bits";
import { fmtDateTime } from "@/lib/format";

export const metadata = { title: "Riwayat Pembelajaran" };

export default async function Page() {
  const { supabase } = await requireRole("PARENT");
  const { data } = await supabase.from("learning_records").select("id, topic, notes, homework, evaluation, progress_score, schedules(starts_at, subjects(name), teachers(profiles(full_name))), students(full_name)").order("created_at", { ascending: false }).limit(100);
  return (
    <>
      <PageHeader title="Riwayat Pembelajaran" description="Catatan guru setelah setiap pertemuan." icon={History} />
      {!data?.length ? <Panel><Empty>Belum ada catatan. Catatan muncul setelah guru menyelesaikan pertemuan.</Empty></Panel> : (
        <div className="grid gap-4">{data.map((r: any) => (
          <Panel key={r.id}><div className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{r.students?.full_name} · {r.schedules?.subjects?.name}</h3>{r.progress_score !== null && <span className="rounded-full bg-soft px-3 py-1 text-sm font-bold text-primary">Nilai {r.progress_score}</span>}</div>
            <p className="text-xs text-muted-foreground">{r.schedules?.starts_at && fmtDateTime(r.schedules.starts_at)} · Guru {r.schedules?.teachers?.profiles?.full_name}</p>
            <p className="mt-3 text-sm"><b>Materi:</b> {r.topic}</p>
            {r.notes && <p className="mt-1 text-sm"><b>Catatan:</b> {r.notes}</p>}
            {r.homework && <p className="mt-1 text-sm"><b>PR:</b> {r.homework}</p>}
            {r.evaluation && <p className="mt-1 text-sm"><b>Evaluasi:</b> {r.evaluation}</p>}
          </div></Panel>))}</div>)}
    </>
  );
}
