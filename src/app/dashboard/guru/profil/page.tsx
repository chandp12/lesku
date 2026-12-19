import { FileText, ImageUp, Trash2, UserRound } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatusBadge } from "@/components/dashboard/ui";
import { ActionButton, ActionForm } from "@/components/dashboard/forms";
import { Grid2 } from "@/components/dashboard/bits";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { removeDocument, saveTeacherProfile, uploadAvatar, uploadDocument } from "@/features/teacher/actions";

export const metadata = { title: "Profil Saya" };

export default async function Page() {
  const { supabase, user, profile } = await requireRole("TEACHER");
  const { data: t } = await supabase.from("teachers").select("*").eq("id", user.id).single();
  const docs: string[] = t?.document_paths ?? [];
  const signed = docs.length ? (await supabase.storage.from("teacher-documents").createSignedUrls(docs, 600)).data ?? [] : [];
  return (
    <>
      <PageHeader title="Profil Saya" description="Profil lengkap membantu sistem mencocokkan Anda dengan siswa yang tepat. Alamat rumah tidak ditampilkan ke publik." icon={UserRound} actions={<StatusBadge status={t?.status ?? "PENDING"} />} />
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <Panel title="Profil mengajar"><div className="p-5">
          <ActionForm action={saveTeacherProfile} submit="Simpan profil">
            <Field label="Judul singkat" hint="Contoh: Guru Matematika SMP berpengalaman 5 tahun"><Input name="headline" defaultValue={t?.headline ?? ""} maxLength={120} /></Field>
            <Field label="Tentang saya"><Textarea name="bio" defaultValue={t?.bio ?? ""} maxLength={1200} rows={5} /></Field>
            <Grid2>
              <Field label="Tarif per jam (Rp)"><Input name="hourly_rate" type="number" min={10000} step={5000} defaultValue={t?.hourly_rate || ""} required /></Field>
              <Field label="Metode mengajar"><Select name="teaching_method" defaultValue={t?.teaching_method ?? "HYBRID"}><option value="HOME_VISIT">Tatap muka</option><option value="ONLINE">Online</option><option value="HYBRID">Tatap muka & online</option></Select></Field>
              <Field label="Lama pengalaman (tahun)"><Input name="years_experience" type="number" min={0} defaultValue={t?.years_experience ?? 0} /></Field>
              <Field label="Radius layanan (km)"><Input name="service_radius_km" type="number" min={1} max={100} defaultValue={t?.service_radius_km ?? 10} /></Field>
              <Field label="Provinsi"><Input name="province" defaultValue={t?.province ?? ""} required /></Field>
              <Field label="Kota/Kabupaten"><Input name="city" defaultValue={t?.city ?? ""} required /></Field>
            </Grid2>
            <Field label="Kecamatan"><Input name="district" defaultValue={t?.district ?? ""} /></Field>
          </ActionForm>
        </div></Panel>
        <div className="grid content-start gap-6">
          <Panel title="Foto profil"><div className="p-5">
            <div className="mb-4 flex items-center gap-3">
              {profile.avatar_url ? <img src={profile.avatar_url} alt="" className="h-16 w-16 rounded-full object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-full bg-soft text-xl font-bold text-primary">{profile.full_name.slice(0, 1)}</span>}
              <p className="text-xs text-muted-foreground">JPG/PNG/WebP, maks. 5 MB.</p>
            </div>
            <ActionForm action={uploadAvatar} submit="Unggah foto" variant="outline" resetOnSuccess><Input name="file" type="file" accept="image/jpeg,image/png,image/webp" required /></ActionForm>
            <span className="hidden"><ImageUp /></span>
          </div></Panel>
          <Panel title="Dokumen verifikasi" description="Ijazah/transkrip/KTP untuk diperiksa admin. Bersifat privat."><div className="p-5">
            <ul className="mb-4 grid gap-2">
              {docs.length === 0 && <li className="text-sm text-muted-foreground">Belum ada dokumen.</li>}
              {docs.map((p, i) => (
                <li key={p} className="flex items-center gap-2 rounded-lg border border-border p-2 text-sm">
                  <FileText className="h-4 w-4 text-primary" />
                  {signed[i]?.signedUrl ? <a href={signed[i].signedUrl!} target="_blank" rel="noreferrer" className="flex-1 truncate font-medium hover:underline">Dokumen {i + 1}</a> : <span className="flex-1">Dokumen {i + 1}</span>}
                  <ActionButton action={removeDocument.bind(null, p)} variant="ghost" confirmText="Hapus dokumen ini?"><Trash2 className="h-4 w-4" /></ActionButton>
                </li>
              ))}
            </ul>
            <ActionForm action={uploadDocument} submit="Unggah dokumen" variant="outline" resetOnSuccess><Input name="file" type="file" accept="application/pdf,image/jpeg,image/png" required /></ActionForm>
          </div></Panel>
        </div>
      </div>
    </>
  );
}
