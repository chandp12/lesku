import { FileText, Star } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatCard } from "@/components/dashboard/ui";
import { TrendChart } from "@/components/dashboard/charts";
import { ActionForm } from "@/components/dashboard/forms";
import { Empty, Grid2 } from "@/components/dashboard/bits";
import { Field, Select, Textarea } from "@/components/ui/input";
import { addReview } from "@/features/parent/actions";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { CalendarCheck2, TrendingUp, UserCheck } from "lucide-react";

export const metadata = { title: "Laporan Perkembangan" };

export default async function Page() {
  const { supabase } = await requireRole("PARENT");
  const [{ data: kids }, { data: recs }, { data: att }, { data: done }, { data: rev }] = await Promise.all([
    supabase.from("students").select("id, full_name").order("full_name"),
    supabase.from("learning_records").select("student_id, progress_score, created_at").not("progress_score", "is", null).order("created_at"),
    supabase.from("student_attendances").select("student_id, status"),
    supabase.from("schedules").select("id, starts_at, teacher_id, students(full_name), subjects(name), teachers(profiles(full_name))").eq("status", "COMPLETED").order("starts_at", { ascending: false }).limit(20),
    supabase.from("reviews").select("schedule_id"),
  ]);
  const reviewed = new Set((rev ?? []).map((r) => r.schedule_id));
  const toReview = (done ?? []).filter((s) => !reviewed.has(s.id));
  return (
    <>
      <PageHeader title="Laporan Perkembangan" description="Perkembangan nilai dan kehadiran tiap anak berdasarkan catatan guru." icon={FileText} />
      {!kids?.length ? <Panel><Empty>Belum ada data anak.</Empty></Panel> : (
        <div className="grid gap-6">{kids.map((k) => {
          const r = (recs ?? []).filter((x) => x.student_id === k.id);
          const a = (att ?? []).filter((x) => x.student_id === k.id);
          const present = a.filter((x) => x.status === "PRESENT" || x.status === "LATE").length;
          const avg = r.length ? Math.round(r.reduce((s, x) => s + (x.progress_score ?? 0), 0) / r.length) : null;
          return (
            <Panel key={k.id} title={k.full_name}>
              <div className="grid gap-4 p-5 sm:grid-cols-3">
                <StatCard label="Pertemuan tercatat" value={a.length} icon={CalendarCheck2} />
                <StatCard label="Kehadiran" value={a.length ? `${Math.round((present / a.length) * 100)}%` : "—"} icon={UserCheck} tone="success" />
                <StatCard label="Rata-rata nilai" value={avg ?? "—"} icon={TrendingUp} tone="accent" />
              </div>
              <div className="px-5 pb-5">{r.length < 2 ? <p className="text-sm text-muted-foreground">Grafik muncul setelah minimal 2 catatan bernilai.</p> :
                <TrendChart label="Nilai" data={r.map((x) => ({ name: fmtDate(x.created_at), value: x.progress_score ?? 0 }))} />}</div>
            </Panel>);
        })}</div>)}
      <Panel title="Beri ulasan guru" description="Ulasan hanya untuk pertemuan yang sudah selesai." className="mt-6">
        {!toReview.length ? <Empty>Tidak ada pertemuan selesai yang menunggu ulasan.</Empty> : <div className="grid gap-4 p-5">{toReview.map((s: any) => (
          <div key={s.id} className="rounded-xl border border-border p-4">
            <p className="font-semibold">{s.students?.full_name} · {s.subjects?.name}</p>
            <p className="mb-3 text-xs text-muted-foreground">{fmtDateTime(s.starts_at)} · {s.teachers?.profiles?.full_name}</p>
            <ActionForm action={addReview.bind(null, s.id, s.teacher_id)} submit="Kirim ulasan" variant="outline">
              <Grid2><Field label="Rating"><Select name="rating" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)} ({n})</option>)}</Select></Field><span /></Grid2>
              <Field label="Komentar (opsional)"><Textarea name="comment" rows={2} /></Field>
            </ActionForm>
            <span className="hidden"><Star /></span>
          </div>))}</div>}
      </Panel>
    </>
  );
}
