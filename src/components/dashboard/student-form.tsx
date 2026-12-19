import { ActionForm } from "@/components/dashboard/forms";
import { Grid2 } from "@/components/dashboard/bits";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import type { Result } from "@/features/common/actions";

type Action = (s: Result | undefined, fd: FormData) => Promise<Result>;
export function StudentForm({ action, levels, v, submit }: { action: Action; levels: { id: number; code: string; name: string }[]; v?: any; submit: string }) {
  return (
    <ActionForm action={action} submit={submit}>
      <Grid2>
        <Field label="Nama lengkap anak"><Input name="full_name" defaultValue={v?.full_name} required /></Field>
        <Field label="Tanggal lahir"><Input name="birth_date" type="date" defaultValue={v?.birth_date ?? ""} /></Field>
        <Field label="Jenjang"><Select name="level_id" defaultValue={v?.level_id ?? ""} required><option value="" disabled>Pilih jenjang</option>{levels.map((l) => <option key={l.id} value={l.id}>{l.code} — {l.name}</option>)}</Select></Field>
        <Field label="Kelas (1–12)"><Input name="grade" type="number" min={1} max={12} defaultValue={v?.grade} required /></Field>
        <Field label="Nama sekolah"><Input name="school_name" defaultValue={v?.school_name ?? ""} /></Field>
        <Field label="Kota/Kabupaten"><Input name="city" defaultValue={v?.city ?? ""} required /></Field>
      </Grid2>
      <Field label="Kecamatan"><Input name="district" defaultValue={v?.district ?? ""} /></Field>
      <Field label="Alamat tempat belajar" hint="Hanya dibagikan ke guru yang ditugaskan, tidak pernah ditampilkan publik."><Textarea name="study_address" rows={2} defaultValue={v?.study_address ?? ""} required /></Field>
      <Field label="Kebutuhan khusus (opsional)"><Input name="special_needs" defaultValue={v?.special_needs ?? ""} /></Field>
      <Field label="Catatan untuk guru (opsional)"><Textarea name="notes" rows={2} defaultValue={v?.notes ?? ""} /></Field>
    </ActionForm>
  );
}
