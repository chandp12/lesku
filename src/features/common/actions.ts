"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSession } from "@/lib/auth";

export type Result = { ok: boolean; message: string };

export async function markRead(id: string) {
  const s = await getSession();
  if (!s) return;
  await s.supabase.from("notifications").update({ is_read: true }).eq("id", id).eq("user_id", s.user.id);
  revalidatePath("/dashboard", "layout");
}

export async function markAllRead() {
  const s = await getSession();
  if (!s) return;
  await s.supabase.from("notifications").update({ is_read: true }).eq("user_id", s.user.id).eq("is_read", false);
  revalidatePath("/dashboard", "layout");
}

const profileSchema = z.object({
  full_name: z.string().trim().min(3, "Nama minimal 3 karakter"),
  phone: z.string().trim().regex(/^(\+62|62|0)8[0-9]{7,12}$/, "Nomor HP tidak valid"),
});

export async function updateProfile(_: Result | undefined, fd: FormData): Promise<Result> {
  const s = await getSession();
  if (!s) return { ok: false, message: "Sesi berakhir. Silakan masuk lagi." };
  const parsed = profileSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { error } = await s.supabase.from("profiles").update(parsed.data).eq("id", s.user.id);
  if (error) return { ok: false, message: "Gagal menyimpan profil." };
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Profil berhasil disimpan." };
}

export async function changePassword(_: Result | undefined, fd: FormData): Promise<Result> {
  const s = await getSession();
  if (!s) return { ok: false, message: "Sesi berakhir." };
  const pw = z.string().min(8, "Minimal 8 karakter").regex(/[A-Za-z]/, "Harus ada huruf").regex(/\d/, "Harus ada angka").safeParse(fd.get("password"));
  if (!pw.success) return { ok: false, message: pw.error.issues[0].message };
  const { error } = await s.supabase.auth.updateUser({ password: pw.data });
  return error ? { ok: false, message: "Gagal mengubah kata sandi." } : { ok: true, message: "Kata sandi berhasil diubah." };
}

export async function createComplaint(_: Result | undefined, fd: FormData): Promise<Result> {
  const s = await getSession();
  if (!s) return { ok: false, message: "Sesi berakhir." };
  const parsed = z.object({ subject: z.string().trim().min(4, "Subjek terlalu pendek"), message: z.string().trim().min(10, "Pesan minimal 10 karakter") }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { error } = await s.supabase.from("complaints").insert({ user_id: s.user.id, ...parsed.data });
  if (error) return { ok: false, message: "Gagal mengirim pesan." };
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Pesan terkirim ke admin LesKu." };
}
