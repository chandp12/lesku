import { z } from "zod";

const password = z.string().min(8, "Kata sandi minimal 8 karakter").regex(/[A-Za-z]/, "Harus mengandung huruf").regex(/\d/, "Harus mengandung angka");

export const loginSchema = z.object({
  email: z.string().trim().email("Email tidak valid"),
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

export const registerSchema = z.object({
  full_name: z.string().trim().min(3, "Nama lengkap minimal 3 karakter"),
  email: z.string().trim().email("Email tidak valid"),
  phone: z.string().trim().regex(/^(\+62|62|0)8[0-9]{7,12}$/, "Nomor HP tidak valid (contoh 081234567890)"),
  password,
});

export const forgotSchema = z.object({ email: z.string().trim().email("Email tidak valid") });
export const resetSchema = z.object({ password });
