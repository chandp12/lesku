"use server";
import { z } from "zod";
import { exec, must, num, str, UserError, wibToIso, type Result } from "@/lib/action";

const T = "TEACHER" as const;
const uuid = z.string().uuid();
const MAX = 5 * 1024 * 1024;

const profileSchema = z.object({
  headline: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(1200).optional(),
  hourly_rate: z.number().int().min(10000, "Tarif minimal Rp10.000").max(1000000, "Tarif maksimal Rp1.000.000"),
  teaching_method: z.enum(["HOME_VISIT", "ONLINE", "HYBRID"]),
  years_experience: z.number().int().min(0).max(60),
  service_radius_km: z.number().int().min(1).max(100),
  province: z.string().trim().min(2, "Provinsi wajib diisi"),
  city: z.string().trim().min(2, "Kota wajib diisi"),
  district: z.string().trim().optional(),
});

export async function saveTeacherProfile(_: Result | undefined, fd: FormData) {
  return exec(T, async (s) => {
    const p = profileSchema.safeParse({
      headline: str(fd, "headline"), bio: str(fd, "bio"), hourly_rate: num(fd, "hourly_rate"), teaching_method: str(fd, "teaching_method"),
      years_experience: num(fd, "years_experience") ?? 0, service_radius_km: num(fd, "service_radius_km") ?? 10,
      province: str(fd, "province"), city: str(fd, "city"), district: str(fd, "district"),
    });
    if (!p.success) throw new UserError(p.error.issues[0].message);
    must(await s.supabase.from("teachers").update({ ...p.data, district: p.data.district || null }).eq("id", s.user.id));
    return "Profil mengajar disimpan.";
  });
}

function checkFile(f: FormDataEntryValue | null, kinds: string[]) {
  if (!(f instanceof File) || f.size === 0) throw new UserError("Pilih berkas terlebih dahulu.");
  if (f.size > MAX) throw new UserError("Ukuran berkas maksimal 5 MB.");
  if (!kinds.includes(f.type)) throw new UserError("Format berkas tidak didukung.");
  return f;
}
const ext = (t: string) => ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" } as Record<string, string>)[t] ?? "bin";

export async function uploadAvatar(_: Result | undefined, fd: FormData) {
  return exec(T, async (s) => {
    const f = checkFile(fd.get("file"), ["image/jpeg", "image/png", "image/webp"]);
    const path = `${s.user.id}/avatar-${Date.now()}.${ext(f.type)}`;
    const up = await s.supabase.storage.from("avatars").upload(path, f, { contentType: f.type, upsert: true });
    if (up.error) throw new UserError("Gagal mengunggah foto.");
    const { data } = s.supabase.storage.from("avatars").getPublicUrl(path);
    must(await s.supabase.from("profiles").update({ avatar_url: data.publicUrl }).eq("id", s.user.id));
    return "Foto profil diperbarui.";
  });
}

export async function uploadDocument(_: Result | undefined, fd: FormData) {
  return exec(T, async (s) => {
    const f = checkFile(fd.get("file"), ["application/pdf", "image/jpeg", "image/png"]);
    const path = `${s.user.id}/${Date.now()}.${ext(f.type)}`;
    const up = await s.supabase.storage.from("teacher-documents").upload(path, f, { contentType: f.type });
    if (up.error) throw new UserError("Gagal mengunggah dokumen.");
    const { data: t } = must(await s.supabase.from("teachers").select("document_paths").eq("id", s.user.id).single());
    must(await s.supabase.from("teachers").update({ document_paths: [...(t?.document_paths ?? []), path] }).eq("id", s.user.id));
    return "Dokumen terunggah. Admin akan memeriksanya.";
  });
}

export async function removeDocument(path: string) {
  return exec(T, async (s) => {
    if (!path.startsWith(`${s.user.id}/`)) throw new UserError("Akses ditolak.");
    const { data: t } = must(await s.supabase.from("teachers").select("document_paths").eq("id", s.user.id).single());
    must(await s.supabase.from("teachers").update({ document_paths: (t?.document_paths ?? []).filter((x: string) => x !== path) }).eq("id", s.user.id));
    await s.supabase.storage.from("teacher-documents").remove([path]);
    return "Dokumen dihapus.";
  });
}

const year = z.number().int().min(1960).max(2100).nullable();

export async function addEducation(_: Result | undefined, fd: FormData) {
  return exec(T, async (s) => {
    const p = z.object({ institution: z.string().trim().min(2, "Institusi wajib diisi"), degree: z.string().trim().min(1, "Jenjang/gelar wajib diisi"), major: z.string().trim().optional(), start_year: year, end_year: year })
      .safeParse({ institution: str(fd, "institution"), degree: str(fd, "degree"), major: str(fd, "major"), start_year: num(fd, "start_year"), end_year: num(fd, "end_year") });
    if (!p.success) throw new UserError(p.error.issues[0].message);
    must(await s.supabase.from("teacher_educations").insert({ ...p.data, teacher_id: s.user.id }));
    return "Pendidikan ditambahkan.";
  });
}
export async function deleteEducation(id: string) {
  return exec(T, async (s) => { uuid.parse(id); must(await s.supabase.from("teacher_educations").delete().eq("id", id).eq("teacher_id", s.user.id)); return "Pendidikan dihapus."; });
}
export async function addExperience(_: Result | undefined, fd: FormData) {
  return exec(T, async (s) => {
    const p = z.object({ organization: z.string().trim().min(2, "Lembaga wajib diisi"), position: z.string().trim().min(2, "Posisi wajib diisi"), description: z.string().trim().optional(), start_year: year, end_year: year })
      .safeParse({ organization: str(fd, "organization"), position: str(fd, "position"), description: str(fd, "description"), start_year: num(fd, "start_year"), end_year: num(fd, "end_year") });
    if (!p.success) throw new UserError(p.error.issues[0].message);
    must(await s.supabase.from("teacher_experiences").insert({ ...p.data, teacher_id: s.user.id }));
    return "Pengalaman ditambahkan.";
  });
}
export async function deleteExperience(id: string) {
  return exec(T, async (s) => { uuid.parse(id); must(await s.supabase.from("teacher_experiences").delete().eq("id", id).eq("teacher_id", s.user.id)); return "Pengalaman dihapus."; });
}

/** Matriks mapel × jenjang: checkbox bernama "sl" bernilai "subjectId:levelId"; diganti berdasarkan selisih. */
export async function saveTeacherSubjects(_: Result | undefined, fd: FormData) {
  return exec(T, async (s) => {
    const want = new Set(fd.getAll("sl").map(String).filter((v) => /^\d+:\d+$/.test(v)));
    const { data } = must(await s.supabase.from("teacher_subjects").select("subject_id, level_id").eq("teacher_id", s.user.id));
    const have = new Set((data ?? []).map((r) => `${r.subject_id}:${r.level_id}`));
    const add = [...want].filter((k) => !have.has(k)).map((k) => { const [a, b] = k.split(":").map(Number); return { teacher_id: s.user.id, subject_id: a, level_id: b }; });
    const del = [...have].filter((k) => !want.has(k));
    if (add.length) must(await s.supabase.from("teacher_subjects").insert(add));
    for (const k of del) { const [a, b] = k.split(":").map(Number); must(await s.supabase.from("teacher_subjects").delete().eq("teacher_id", s.user.id).eq("subject_id", a).eq("level_id", b)); }
    return `Mata pelajaran disimpan (${want.size} kombinasi).`;
  });
}

export async function addServiceArea(_: Result | undefined, fd: FormData) {
  return exec(T, async (s) => {
    const p = z.object({ province: z.string().trim().min(2, "Provinsi wajib diisi"), city: z.string().trim().min(2, "Kota wajib diisi"), district: z.string().trim().optional() })
      .safeParse({ province: str(fd, "province"), city: str(fd, "city"), district: str(fd, "district") });
    if (!p.success) throw new UserError(p.error.issues[0].message);
    must(await s.supabase.from("teacher_service_areas").insert({ ...p.data, district: p.data.district || null, teacher_id: s.user.id }));
    return "Wilayah ditambahkan.";
  });
}
export async function deleteServiceArea(id: string) {
  return exec(T, async (s) => { uuid.parse(id); must(await s.supabase.from("teacher_service_areas").delete().eq("id", id).eq("teacher_id", s.user.id)); return "Wilayah dihapus."; });
}

export async function addAvailability(_: Result | undefined, fd: FormData) {
  return exec(T, async (s) => {
    const p = z.object({ day_of_week: z.number().int().min(0).max(6), start_time: z.string().regex(/^\d{2}:\d{2}$/), end_time: z.string().regex(/^\d{2}:\d{2}$/) })
      .safeParse({ day_of_week: num(fd, "day_of_week"), start_time: str(fd, "start_time"), end_time: str(fd, "end_time") });
    if (!p.success) throw new UserError("Hari dan jam wajib diisi.");
    if (p.data.end_time <= p.data.start_time) throw new UserError("Jam selesai harus setelah jam mulai.");
    must(await s.supabase.from("teacher_availabilities").insert({ ...p.data, teacher_id: s.user.id }));
    return "Jam tersedia ditambahkan.";
  });
}
export async function deleteAvailability(id: string) {
  return exec(T, async (s) => { uuid.parse(id); must(await s.supabase.from("teacher_availabilities").delete().eq("id", id).eq("teacher_id", s.user.id)); return "Jam tersedia dihapus."; });
}
export async function addUnavailable(_: Result | undefined, fd: FormData) {
  return exec(T, async (s) => {
    const date = str(fd, "date");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new UserError("Tanggal tidak valid.");
    must(await s.supabase.from("teacher_unavailable_dates").insert({ teacher_id: s.user.id, date, reason: str(fd, "reason") || null }));
    return "Tanggal libur ditambahkan.";
  });
}
export async function deleteUnavailable(id: string) {
  return exec(T, async (s) => { uuid.parse(id); must(await s.supabase.from("teacher_unavailable_dates").delete().eq("id", id).eq("teacher_id", s.user.id)); return "Tanggal libur dihapus."; });
}

/** Guru mengajukan perubahan jadwal; admin yang memutuskan. */
export async function requestChange(scheduleId: string, _: Result | undefined, fd: FormData) {
  return exec(T, async (s) => {
    uuid.parse(scheduleId);
    must(await s.supabase.rpc("request_schedule_change", { p_schedule: scheduleId, p_start: wibToIso(str(fd, "start")), p_end: wibToIso(str(fd, "end")), p_reason: str(fd, "reason") }));
    return "Pengajuan dikirim ke admin.";
  });
}

export async function recordLesson(scheduleId: string, _: Result | undefined, fd: FormData) {
  return exec(T, async (s) => {
    uuid.parse(scheduleId);
    const status = z.enum(["PRESENT", "ABSENT", "EXCUSED", "LATE"]).safeParse(str(fd, "attendance"));
    if (!status.success) throw new UserError("Pilih status kehadiran.");
    const score = num(fd, "score");
    if (score !== null && (score < 0 || score > 100)) throw new UserError("Nilai perkembangan 0–100.");
    must(await s.supabase.rpc("record_lesson", { p_schedule: scheduleId, p_topic: str(fd, "topic"), p_notes: str(fd, "notes") || null, p_homework: str(fd, "homework") || null, p_evaluation: str(fd, "evaluation") || null, p_score: score, p_attendance: status.data }));
    return "Catatan pembelajaran tersimpan; pertemuan ditandai selesai.";
  });
}
