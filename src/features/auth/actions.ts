"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, siteUrl } from "@/lib/env";
import { forgotSchema, loginSchema, registerSchema, resetSchema } from "@/schemas/auth";
import { roleHome, type Role } from "@/lib/roles";

export type ActionState = { error?: string; success?: string } | undefined;

const NOT_CONFIGURED = "Supabase belum dikonfigurasi. Isi variabel lingkungan di .env.local (lihat README).";

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return host ? `${proto}://${host}` : siteUrl;
}

async function loginFor(expected: Role, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED };
  const parsed = loginSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  const generic = expected === "ADMIN" ? "Email atau kata sandi salah, atau akun ini bukan admin." : "Email atau kata sandi salah.";
  if (error || !data.user) {
    return { error: error?.message === "Email not confirmed" ? "Email belum diverifikasi. Cek kotak masuk Anda." : generic };
  }
  const { data: profile } = await supabase.from("profiles").select("role,is_active").eq("id", data.user.id).single();
  if (!profile?.is_active) {
    await supabase.auth.signOut();
    return { error: "Akun Anda dinonaktifkan. Hubungi admin LesKu." };
  }
  // Pintu masuk dipisah per peran: akun dengan peran lain ditolak di halaman ini.
  if (profile.role !== expected) {
    await supabase.auth.signOut();
    if (expected === "ADMIN") return { error: generic };
    const where = profile.role === "TEACHER" ? "Masuk Guru" : profile.role === "PARENT" ? "Masuk Orang Tua" : "halaman admin";
    return { error: `Akun ini terdaftar dengan peran lain. Silakan gunakan halaman ${where}.` };
  }
  const next = String(fd.get("next") ?? "");
  const home = roleHome[expected];
  redirect(next.startsWith(home) ? next : home);
}

export async function loginParent(_: ActionState, fd: FormData) { return loginFor("PARENT", fd); }
export async function loginTeacher(_: ActionState, fd: FormData) { return loginFor("TEACHER", fd); }
export async function loginAdmin(_: ActionState, fd: FormData) { return loginFor("ADMIN", fd); }

async function register(role: "PARENT" | "TEACHER", fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED };
  const parsed = registerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (fd.get("terms") !== "on") return { error: "Anda harus menyetujui syarat dan ketentuan." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${await origin()}/auth/callback`,
      // Role hanya PARENT/TEACHER; trigger database mengabaikan nilai lain (ADMIN tidak bisa didaftarkan sendiri).
      data: { full_name: parsed.data.full_name, phone: parsed.data.phone, role },
    },
  });
  if (error) {
    const code = (error as { code?: string }).code;
    const map: Record<string, string> = {
      email_address_invalid: "Alamat email ditolak. Gunakan alamat email asli yang aktif (bukan email contoh/uji).",
      user_already_exists: "Email sudah terdaftar. Silakan masuk.",
      weak_password: "Kata sandi terlalu lemah. Gunakan minimal 8 karakter dengan huruf dan angka.",
      over_email_send_rate_limit: "Terlalu banyak email verifikasi dikirim. Tunggu beberapa menit lalu coba lagi.",
      over_request_rate_limit: "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.",
      signup_disabled: "Pendaftaran sedang dinonaktifkan.",
      email_provider_disabled: "Pendaftaran dengan email sedang dinonaktifkan.",
    };
    console.error("[signup-error]", code, error.message);
    if (code && map[code]) return { error: map[code] };
    return { error: error.message.includes("registered") ? "Email sudah terdaftar." : "Pendaftaran gagal. Coba lagi." };
  }
  redirect("/verifikasi-email");
}

export async function registerParent(_: ActionState, fd: FormData) { return register("PARENT", fd); }
export async function registerTeacher(_: ActionState, fd: FormData) { return register("TEACHER", fd); }

export async function forgotPassword(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED };
  const parsed = forgotSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, { redirectTo: `${await origin()}/auth/callback?next=/reset-password` });
  // Respons selalu sama agar tidak membocorkan email mana yang terdaftar.
  return { success: "Jika email terdaftar, tautan reset kata sandi sudah dikirim." };
}

export async function resetPassword(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED };
  const parsed = resetSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "Tautan reset kedaluwarsa. Minta tautan baru." };
  redirect("/masuk?info=password-diubah");
}

export async function logout() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
