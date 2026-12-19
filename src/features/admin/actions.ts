"use server";
import { z } from "zod";
import { audit, exec, must, num, str, UserError, wibToIso, type Result } from "@/lib/action";
import { loadMatch } from "@/services/match-loader";

const A = "ADMIN" as const;
const uuid = z.string().uuid();

async function decide(s: Parameters<Parameters<typeof exec>[1]>[0], teacherId: string, status: string, reason: string | null) {
  uuid.parse(teacherId);
  must(await s.supabase.rpc("decide_teacher", { p_teacher: teacherId, p_status: status, p_reason: reason }));
}

/** Tanpa alasan: setujui / tandai ditinjau / aktifkan kembali. */
export async function setTeacherStatus(teacherId: string, status: "UNDER_REVIEW" | "APPROVED") {
  return exec(A, async (s) => { await decide(s, teacherId, status, null); return status === "APPROVED" ? "Guru disetujui dan kini tampil di pencarian." : "Status diubah ke Ditinjau."; });
}

/** Dengan alasan: tolak (wajib) / tangguhkan (opsional). */
export async function decideTeacher(teacherId: string, status: "REJECTED" | "SUSPENDED", _: Result | undefined, fd: FormData) {
  return exec(A, async (s) => { await decide(s, teacherId, status, str(fd, "reason") || null); return status === "REJECTED" ? "Pendaftaran ditolak." : "Akun guru ditangguhkan."; });
}

export async function setUserActive(userId: string, active: boolean) {
  return exec(A, async (s) => {
    uuid.parse(userId);
    if (userId === s.user.id) throw new UserError("Tidak dapat menonaktifkan akun sendiri.");
    must(await s.supabase.from("profiles").update({ is_active: active }).eq("id", userId));
    await audit(s, active ? "user.activated" : "user.deactivated", "profiles", userId);
    return active ? "Akun diaktifkan." : "Akun dinonaktifkan.";
  });
}

export async function saveSubject(_: Result | undefined, fd: FormData) {
  return exec(A, async (s) => {
    const p = z.object({ code: z.string().trim().min(2).max(8).toUpperCase(), name: z.string().trim().min(3), description: z.string().trim().optional() }).safeParse({ code: str(fd, "code"), name: str(fd, "name"), description: str(fd, "description") });
    if (!p.success) throw new UserError("Kode (2–8 huruf) dan nama (min. 3 huruf) wajib diisi.");
    must(await s.supabase.from("subjects").insert({ ...p.data, icon: "book-open" }));
    await audit(s, "subject.created", "subjects", p.data.code);
    return "Mata pelajaran ditambahkan.";
  });
}

export async function toggleSubject(id: number, active: boolean) {
  return exec(A, async (s) => { must(await s.supabase.from("subjects").update({ is_active: active }).eq("id", id)); return active ? "Mata pelajaran diaktifkan." : "Mata pelajaran dinonaktifkan."; });
}

export async function renameLevel(id: number, _: Result | undefined, fd: FormData) {
  return exec(A, async (s) => {
    const name = str(fd, "name");
    if (name.length < 2) throw new UserError("Nama jenjang terlalu pendek.");
    must(await s.supabase.from("education_levels").update({ name }).eq("id", id));
    return "Nama jenjang disimpan.";
  });
}

export async function cancelRequest(id: string, _: Result | undefined, fd: FormData) {
  return exec(A, async (s) => { must(await s.supabase.rpc("cancel_request", { p_request: id, p_reason: str(fd, "reason") })); return "Permintaan dibatalkan dan orang tua diberi tahu."; });
}

export async function assignAndSchedule(_: Result | undefined, fd: FormData) {
  return exec(A, async (s) => {
    const requestId = str(fd, "request_id"), teacherId = str(fd, "teacher_id");
    uuid.parse(requestId); uuid.parse(teacherId);
    const rate = num(fd, "rate");
    if (rate === null || !Number.isInteger(rate) || rate < 0) throw new UserError("Tarif per jam tidak valid.");
    const slots = fd.getAll("slot").map(String).filter(Boolean).map((v) => { const [start, end] = v.split("|"); return { start, end }; });
    const ms = str(fd, "manual_start"), me = str(fd, "manual_end");
    if (ms && me) slots.push({ start: wibToIso(ms), end: wibToIso(me) });
    if (slots.length === 0) throw new UserError("Pilih minimal satu slot jadwal.");
    // Simpan skor pencocokan sebagai jejak keputusan.
    const m = await loadMatch(s.supabase, requestId);
    if (m && m.ranked.length) {
      await s.supabase.from("teacher_matches").upsert(m.ranked.map((x) => ({ request_id: requestId, teacher_id: x.teacherId, score: x.score, breakdown: x.breakdown, distance_km: x.distanceKm })), { onConflict: "request_id,teacher_id" });
    }
    must(await s.supabase.rpc("assign_and_schedule", { p_request: requestId, p_teacher: teacherId, p_rate: rate, p_slots: slots }));
    return `Penugasan disetujui: ${slots.length} pertemuan dijadwalkan, tagihan dibuat, orang tua dan guru diberi tahu.`;
  });
}

export async function cancelSchedule(id: string, _: Result | undefined, fd: FormData) {
  return exec(A, async (s) => { must(await s.supabase.rpc("cancel_schedule", { p_schedule: id, p_reason: str(fd, "reason") || null })); return "Jadwal dibatalkan."; });
}

export async function decideChange(id: string, approve: boolean, _: Result | undefined, fd: FormData) {
  return exec(A, async (s) => { must(await s.supabase.rpc("decide_schedule_change", { p_change: id, p_approve: approve, p_note: str(fd, "note") || null })); return approve ? "Perubahan jadwal disetujui." : "Perubahan jadwal ditolak."; });
}

export async function setPaymentStatus(id: string, _: Result | undefined, fd: FormData) {
  return exec(A, async (s) => {
    const st = z.enum(["UNPAID", "PENDING", "PAID", "FAILED", "EXPIRED", "REFUNDED"]).safeParse(str(fd, "status"));
    if (!st.success) throw new UserError("Status tidak valid.");
    must(await s.supabase.rpc("set_payment_status", { p_payment: id, p_status: st.data }));
    return "Status pembayaran diperbarui.";
  });
}

export async function replyComplaint(id: string, _: Result | undefined, fd: FormData) {
  return exec(A, async (s) => {
    const status = z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).safeParse(str(fd, "status"));
    if (!status.success) throw new UserError("Status tidak valid.");
    const reply = str(fd, "reply");
    const { data: c } = must(await s.supabase.from("complaints").update({ status: status.data, admin_reply: reply || null }).eq("id", id).select("user_id, subject").single());
    if (c && reply) await s.supabase.from("notifications").insert({ user_id: c.user_id, type: "complaint.reply", title: `Balasan untuk: ${c.subject}`, body: reply, link: "/dashboard" });
    await audit(s, "complaint.updated", "complaints", id, { status: status.data });
    return "Pengaduan diperbarui.";
  });
}

export async function saveSettings(_: Result | undefined, fd: FormData) {
  return exec(A, async (s) => {
    const keys = ["subject", "level", "location", "availability", "rate", "experience"] as const;
    const w: Record<string, number> = {};
    for (const k of keys) { const v = num(fd, `w_${k}`); if (v === null || v < 0 || v > 100) throw new UserError("Setiap bobot harus 0–100."); w[k] = v; }
    if (Object.values(w).reduce((a, b) => a + b, 0) !== 100) throw new UserError("Total bobot harus tepat 100.");
    const fee = num(fd, "fee");
    if (fee === null || fee < 0 || fee > 60) throw new UserError("Komisi harus 0–60 persen.");
    const mode = str(fd, "payment_mode");
    if (mode !== "demo" && mode !== "midtrans") throw new UserError("Mode pembayaran tidak valid.");
    must(await s.supabase.from("admin_settings").upsert([
      { key: "matching_weights", value: w, updated_at: new Date().toISOString() },
      { key: "platform_fee_percent", value: fee, updated_at: new Date().toISOString() },
      { key: "payment_mode", value: mode, updated_at: new Date().toISOString() },
    ]));
    await audit(s, "settings.updated", "admin_settings", "all", { w, fee, mode });
    return "Pengaturan disimpan.";
  });
}

export async function changeRole(_: Result | undefined, fd: FormData) {
  return exec(A, async (s) => {
    const email = str(fd, "email").toLowerCase();
    const role = z.enum(["ADMIN", "PARENT"]).safeParse(str(fd, "role"));
    if (!role.success || !email) throw new UserError("Email dan peran wajib diisi.");
    const { data: p } = await s.supabase.from("profiles").select("id, role").ilike("email", email).maybeSingle();
    if (!p) throw new UserError("Pengguna dengan email tersebut tidak ditemukan.");
    if (p.role === "TEACHER") throw new UserError("Akun guru tidak dapat diubah perannya. Gunakan akun terpisah untuk admin.");
    must(await s.supabase.rpc("set_user_role", { p_user: p.id, p_role: role.data }));
    if (role.data === "PARENT") await s.supabase.from("parents").upsert({ id: p.id });
    return `Peran diubah menjadi ${role.data}. Pengguna perlu masuk ulang.`;
  });
}
