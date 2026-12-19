"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { exec, must, num, str, UserError, wibToIso, type Result } from "@/lib/action";

const P = "PARENT" as const;
const uuid = z.string().uuid();

const studentSchema = z.object({
  full_name: z.string().trim().min(2, "Nama anak wajib diisi"),
  birth_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  level_id: z.number().int().positive("Pilih jenjang"),
  grade: z.number().int().min(1, "Kelas 1–12").max(12, "Kelas 1–12"),
  school_name: z.string().trim().optional(),
  special_needs: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  study_address: z.string().trim().min(5, "Alamat belajar wajib diisi"),
  city: z.string().trim().min(2, "Kota wajib diisi"),
  district: z.string().trim().optional(),
});
function parseStudent(fd: FormData) {
  const p = studentSchema.safeParse({
    full_name: str(fd, "full_name"), birth_date: str(fd, "birth_date") || null, level_id: num(fd, "level_id") ?? 0, grade: num(fd, "grade") ?? 0,
    school_name: str(fd, "school_name"), special_needs: str(fd, "special_needs"), notes: str(fd, "notes"),
    study_address: str(fd, "study_address"), city: str(fd, "city"), district: str(fd, "district"),
  });
  if (!p.success) throw new UserError(p.error.issues[0].message);
  const d = p.data;
  return { ...d, school_name: d.school_name || null, special_needs: d.special_needs || null, notes: d.notes || null, district: d.district || null };
}

export async function createStudent(_: Result | undefined, fd: FormData): Promise<Result> {
  let id: string | null = null;
  const r = await exec(P, async (s) => {
    const row = parseStudent(fd);
    // pastikan baris parents ada (akun lama / pengguna hasil perubahan peran)
    must(await s.supabase.from("parents").upsert({ id: s.user.id }, { onConflict: "id", ignoreDuplicates: true }));
    const { data } = must(await s.supabase.from("students").insert({ ...row, parent_id: s.user.id }).select("id").single());
    id = data!.id;
    return "Data anak ditambahkan.";
  });
  if (r.ok && id) redirect("/dashboard/orang-tua/anak");
  return r;
}

export async function updateStudent(id: string, _: Result | undefined, fd: FormData) {
  return exec(P, async (s) => { uuid.parse(id); must(await s.supabase.from("students").update(parseStudent(fd)).eq("id", id).eq("parent_id", s.user.id)); return "Data anak disimpan."; });
}
export async function setStudentActive(id: string, active: boolean) {
  return exec(P, async (s) => { uuid.parse(id); must(await s.supabase.from("students").update({ is_active: active }).eq("id", id).eq("parent_id", s.user.id)); return active ? "Data anak diaktifkan." : "Data anak dinonaktifkan."; });
}

export async function createRequest(_: Result | undefined, fd: FormData): Promise<Result> {
  let ok = false;
  const r = await exec(P, async (s) => {
    const days = fd.getAll("days").map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n <= 6);
    const p = z.object({
      student_id: z.string().uuid("Pilih anak"), subject_id: z.number().int().positive("Pilih mata pelajaran"),
      sessions_per_week: z.number().int().min(1).max(7), duration_minutes: z.number().int().min(30).max(240),
      method: z.enum(["HOME_VISIT", "ONLINE", "HYBRID"]), package: z.enum(["SINGLE", "WEEKLY", "MONTHLY"]),
      preferred_start: z.string().regex(/^\d{2}:\d{2}$/, "Jam mulai wajib diisi"), preferred_end: z.string().regex(/^\d{2}:\d{2}$/, "Jam selesai wajib diisi"),
      budget_max: z.number().int().min(0).nullable(), goal: z.string().trim().max(600).optional(),
    }).safeParse({
      student_id: str(fd, "student_id"), subject_id: num(fd, "subject_id") ?? 0, sessions_per_week: num(fd, "sessions_per_week") ?? 1, duration_minutes: num(fd, "duration_minutes") ?? 90,
      method: str(fd, "method"), package: str(fd, "package"), preferred_start: str(fd, "preferred_start"), preferred_end: str(fd, "preferred_end"), budget_max: num(fd, "budget_max"), goal: str(fd, "goal"),
    });
    if (!p.success) throw new UserError(p.error.issues[0].message);
    if (!days.length) throw new UserError("Pilih minimal satu hari yang diinginkan.");
    if (p.data.preferred_end <= p.data.preferred_start) throw new UserError("Jam selesai harus setelah jam mulai.");
    const { data: st } = must(await s.supabase.from("students").select("id, city, study_address, is_active").eq("id", p.data.student_id).eq("parent_id", s.user.id).maybeSingle());
    if (!st || !st.is_active) throw new UserError("Data anak tidak ditemukan atau tidak aktif.");
    const hint = str(fd, "guru_hint");
    const goal = [hint ? `Guru yang diminati: ${hint}` : "", p.data.goal ?? ""].filter(Boolean).join("\n") || null;
    must(await s.supabase.from("lesson_requests").insert({ ...p.data, goal, parent_id: s.user.id, preferred_days: days, city: st.city, study_address: st.study_address }));
    ok = true;
    return "Permintaan terkirim. Admin akan mencarikan guru yang cocok.";
  });
  if (r.ok && ok) redirect("/dashboard/orang-tua/permintaan");
  return r;
}

export async function requestChange(scheduleId: string, _: Result | undefined, fd: FormData) {
  return exec(P, async (s) => {
    uuid.parse(scheduleId);
    must(await s.supabase.rpc("request_schedule_change", { p_schedule: scheduleId, p_start: wibToIso(str(fd, "start")), p_end: wibToIso(str(fd, "end")), p_reason: str(fd, "reason") }));
    return "Pengajuan dikirim ke admin.";
  });
}

export async function payInvoice(paymentId: string) {
  return exec(P, async (s) => { uuid.parse(paymentId); must(await s.supabase.rpc("simulate_payment", { p_payment: paymentId })); return "Pembayaran SIMULASI berhasil dicatat (bukan transaksi sungguhan)."; });
}

export async function addReview(scheduleId: string, teacherId: string, _: Result | undefined, fd: FormData) {
  return exec(P, async (s) => {
    uuid.parse(scheduleId); uuid.parse(teacherId);
    const rating = num(fd, "rating");
    if (!rating || rating < 1 || rating > 5) throw new UserError("Pilih rating 1–5.");
    must(await s.supabase.from("reviews").insert({ schedule_id: scheduleId, teacher_id: teacherId, parent_id: s.user.id, rating, comment: str(fd, "comment") || null }));
    return "Terima kasih, ulasan tersimpan.";
  });
}
