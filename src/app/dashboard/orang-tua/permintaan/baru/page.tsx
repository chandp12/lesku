import { PlusCircle } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { ActionForm } from "@/components/dashboard/forms";
import { Grid2 } from "@/components/dashboard/bits";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { createRequest } from "@/features/parent/actions";
import { dayName } from "@/lib/labels";

export const metadata = { title: "Permintaan Les Baru" };

export default async function Page({ searchParams }: { searchParams: Promise<{ guru?: string }> }) {
  const hint = ((await searchParams).guru ?? "").slice(0, 80);
  const { supabase, user } = await requireRole("PARENT");
  const [{ data: kids }, { data: subs }] = await Promise.all([
    supabase.from("students").select("id, full_name, grade, education_levels(code)").eq("parent_id", user.id).eq("is_active", true).order("full_name"),
    supabase.from("subjects").select("id, name").eq("is_active", true).order("name"),
  ]);
  if (!kids?.length) return <EmptyState icon={PlusCircle} title="Tambahkan data anak dulu" description="Permintaan les dibuat untuk anak tertentu." action={<ButtonLink href="/dashboard/orang-tua/anak/baru">Tambah anak</ButtonLink>} />;
  return (
    <>
      <PageHeader title="Permintaan Les Baru" description="Isi kebutuhan belajar. Sistem akan merekomendasikan guru, lalu admin menetapkan guru dan jadwal tanpa bentrok." icon={PlusCircle} />
      <Panel><div className="p-5">
        <ActionForm action={createRequest} submit="Kirim permintaan">
          <input type="hidden" name="guru_hint" value={hint} />
          {hint && <p className="rounded-xl bg-soft p-3 text-sm">Guru yang diminati: <b>{hint}</b>. Ini hanya preferensi; penugasan tetap melalui pencocokan.</p>}
          <Grid2>
            <Field label="Anak"><Select name="student_id" required defaultValue="">{<option value="" disabled>Pilih anak</option>}{kids.map((k: any) => <option key={k.id} value={k.id}>{k.full_name} ({k.education_levels?.code} kelas {k.grade})</option>)}</Select></Field>
            <Field label="Mata pelajaran"><Select name="subject_id" required defaultValue=""><option value="" disabled>Pilih mapel</option>{(subs ?? []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
            <Field label="Paket"><Select name="package" defaultValue="MONTHLY"><option value="SINGLE">Satu pertemuan</option><option value="WEEKLY">Mingguan (1 minggu)</option><option value="MONTHLY">Bulanan (4 minggu)</option></Select></Field>
            <Field label="Metode"><Select name="method" defaultValue="HOME_VISIT"><option value="HOME_VISIT">Tatap muka</option><option value="ONLINE">Online</option><option value="HYBRID">Tatap muka & online</option></Select></Field>
            <Field label="Pertemuan per minggu"><Input name="sessions_per_week" type="number" min={1} max={7} defaultValue={2} required /></Field>
            <Field label="Durasi (menit)"><Input name="duration_minutes" type="number" min={30} max={240} step={15} defaultValue={90} required /></Field>
            <Field label="Jam mulai paling awal (WIB)"><Input name="preferred_start" type="time" defaultValue="15:00" required /></Field>
            <Field label="Jam selesai paling akhir (WIB)"><Input name="preferred_end" type="time" defaultValue="19:00" required /></Field>
          </Grid2>
          <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">Hari yang diinginkan</legend>
            <div className="flex flex-wrap gap-2">{[1, 2, 3, 4, 5, 6, 0].map((d) => <label key={d} className="flex cursor-pointer items-center gap-2 rounded-full border border-border px-3 py-1.5 text-sm has-[:checked]:border-primary has-[:checked]:bg-soft"><input type="checkbox" name="days" value={d} className="accent-[var(--primary)]" />{dayName[d]}</label>)}</div></fieldset>
          <Field label="Anggaran maksimal per jam (Rp, opsional)"><Input name="budget_max" type="number" min={0} step={5000} /></Field>
          <Field label="Tujuan belajar / catatan"><Textarea name="goal" rows={3} maxLength={600} placeholder="Contoh: persiapan ujian, perlu penguatan pecahan" /></Field>
        </ActionForm>
      </div></Panel>
    </>
  );
}
