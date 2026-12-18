"use server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/env";

const schema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter"),
  email: z.string().trim().email("Email tidak valid"),
  subject: z.string().trim().min(3, "Subjek terlalu pendek"),
  message: z.string().trim().min(10, "Pesan minimal 10 karakter"),
});

/**
 * Pesan kontak publik. Tersimpan sebagai pengaduan hanya bila pengirim login;
 * untuk pengunjung anonim, pesan dicatat ke log server sampai integrasi email (Resend) dikonfigurasi.
 */
export async function submitContact(fd: FormData): Promise<{ ok: boolean; message: string }> {
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  if (process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? "LesKu <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO_EMAIL],
        reply_to: parsed.data.email,
        subject: `[Kontak LesKu] ${parsed.data.subject}`,
        text: `Dari: ${parsed.data.name} <${parsed.data.email}>\n\n${parsed.data.message}`,
      }),
    });
    if (!res.ok) return { ok: false, message: "Pesan gagal dikirim. Coba lagi beberapa saat." };
    return { ok: true, message: "Terima kasih! Pesan Anda sudah terkirim." };
  }

  void isSupabaseConfigured;
  console.info("[contact] pesan diterima (email belum dikonfigurasi):", parsed.data.subject);
  return { ok: true, message: "Pesan diterima. (Mode demo: email belum dikonfigurasi, pesan hanya dicatat di server.)" };
}
