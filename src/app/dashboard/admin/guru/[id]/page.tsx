import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Ban, FileText, Search, XCircle } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatusBadge } from "@/components/dashboard/ui";
import { ActionForm, ActionButton } from "@/components/dashboard/forms";
import { Disclosure, KV } from "@/components/dashboard/bits";
import { Field, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { decideTeacher, setTeacherStatus } from "@/features/admin/actions";
import { dayName, methodText } from "@/lib/labels";
import { rupiah } from "@/lib/utils";

export const metadata = { title: "Detail Guru" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireRole("ADMIN");
  const { data: t } = await supabase.from("teachers").select("*, profiles(full_name, email, phone, is_active), teacher_educations(*), teacher_experiences(*), teacher_subjects(subjects(name), education_levels(code)), teacher_availabilities(*), teacher_service_areas(*)").eq("id", id).maybeSingle();
  if (!t) notFound();
  const docs = await Promise.all((t.document_paths ?? []).map(async (p: string) => {
    const { data } = await supabase.storage.from("teacher-documents").createSignedUrl(p, 600);
    return { name: p.split("/").pop() ?? p, url: data?.signedUrl ?? null };
  }));
  const st = t.status as string;
  const canApprove = ["PENDING", "UNDER_REVIEW", "REJECTED"].includes(st);
  return (
    <>
      <Link href="/dashboard/admin/verifikasi-guru" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" />Kembali</Link>
      <PageHeader title={t.profiles?.full_name || "Guru"} description={t.headline ?? undefined} actions={<StatusBadge status={st} />} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-6">
          <Panel title="Biodata"><dl className="grid gap-5 p-5 sm:grid-cols-2">
            <KV label="Email">{t.profiles?.email}</KV><KV label="Telepon">{t.profiles?.phone}</KV>
            <KV label="Wilayah">{[t.district, t.city, t.province].filter(Boolean).join(", ")}</KV><KV label="Jangkauan">{t.service_radius_km} km</KV>
            <KV label="Tarif">{t.hourly_rate ? `${rupiah(t.hourly_rate)} / jam` : ""}</KV><KV label="Metode">{methodText[t.teaching_method]}</KV>
            <KV label="Pengalaman">{t.years_experience} tahun</KV><KV label="Akun">{t.profiles?.is_active ? "Aktif" : "Nonaktif"}</KV>
            <div className="sm:col-span-2"><KV label="Tentang">{t.bio}</KV></div>
          </dl></Panel>
          <Panel title="Pendidikan & pengalaman"><div className="grid gap-5 p-5 sm:grid-cols-2">
            <ul className="grid gap-3 text-sm">{t.teacher_educations?.length ? t.teacher_educations.map((e: any) => <li key={e.id}><b>{e.degree} {e.major}</b><br /><span className="text-muted-foreground">{e.institution} · {e.start_year}–{e.end_year}</span></li>) : <li className="text-muted-foreground">Belum diisi.</li>}</ul>
            <ul className="grid gap-3 text-sm">{t.teacher_experiences?.length ? t.teacher_experiences.map((e: any) => <li key={e.id}><b>{e.position}</b><br /><span className="text-muted-foreground">{e.organization} · {e.start_year}–{e.end_year ?? "sekarang"}</span></li>) : <li className="text-muted-foreground">Belum diisi.</li>}</ul>
          </div></Panel>
          <Panel title="Mapel, jenjang, dan ketersediaan"><div className="grid gap-4 p-5">
            <div className="flex flex-wrap gap-2">{t.teacher_subjects?.length ? t.teacher_subjects.map((x: any, i: number) => <Badge key={i} tone="primary">{x.subjects?.name} · {x.education_levels?.code}</Badge>) : <span className="text-sm text-muted-foreground">Belum memilih mapel.</span>}</div>
            <div className="flex flex-wrap gap-2">{t.teacher_availabilities?.length ? t.teacher_availabilities.map((a: any) => <Badge key={a.id}>{dayName[a.day_of_week]} {a.start_time.slice(0, 5)}–{a.end_time.slice(0, 5)}</Badge>) : <span className="text-sm text-muted-foreground">Belum mengatur ketersediaan.</span>}</div>
          </div></Panel>
          <Panel title="Dokumen pendukung" description="Tautan berlaku 10 menit"><ul className="grid gap-2 p-5">{docs.length ? docs.map((d, i) => <li key={i}><a href={d.url ?? "#"} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:bg-muted"><FileText className="h-4 w-4 text-primary" />{d.name}</a></li>) : <li className="text-sm text-muted-foreground">Belum ada dokumen diunggah.</li>}</ul></Panel>
        </div>
        <aside className="grid content-start gap-4">
          <Panel title="Keputusan">
            <div className="grid gap-3 p-5">
              {t.rejection_reason && <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-400"><b>Alasan penolakan sebelumnya:</b> {t.rejection_reason}</p>}
              {canApprove && <ActionButton action={setTeacherStatus.bind(null, id, "APPROVED")} variant="primary" confirmText="Setujui guru ini? Guru akan tampil di pencarian publik.">{<><BadgeCheck className="h-4 w-4" />Setujui</>}</ActionButton>}
              {st === "PENDING" && <ActionButton action={setTeacherStatus.bind(null, id, "UNDER_REVIEW")} variant="outline"><Search className="h-4 w-4" />Tandai sedang ditinjau</ActionButton>}
              {st === "SUSPENDED" && <ActionButton action={setTeacherStatus.bind(null, id, "APPROVED")} variant="soft">Aktifkan kembali</ActionButton>}
              {canApprove && (
                <Disclosure summary="Tolak dengan alasan" icon={<XCircle className="h-4 w-4 text-red-600" />}>
                  <ActionForm action={decideTeacher.bind(null, id, "REJECTED")} submit="Tolak pendaftaran" variant="outline"><Field label="Alasan penolakan (wajib)"><Textarea name="reason" required minLength={5} placeholder="Contoh: dokumen ijazah tidak terbaca" /></Field></ActionForm>
                </Disclosure>
              )}
              {st === "APPROVED" && (
                <Disclosure summary="Tangguhkan akun" icon={<Ban className="h-4 w-4 text-amber-600" />}>
                  <ActionForm action={decideTeacher.bind(null, id, "SUSPENDED")} submit="Tangguhkan" variant="outline"><Field label="Alasan (opsional)"><Textarea name="reason" /></Field></ActionForm>
                </Disclosure>
              )}
            </div>
          </Panel>
        </aside>
      </div>
    </>
  );
}
