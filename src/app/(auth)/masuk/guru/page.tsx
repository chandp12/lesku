import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/layout/auth-shell";
import { LoginForm } from "@/components/layout/auth-forms";
import { RoleChip } from "@/components/layout/role-chip";
import { loginTeacher } from "@/features/auth/actions";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Masuk Guru", robots: { index: false } };
const infos: Record<string, string> = {
  "password-diubah": "Kata sandi berhasil diubah. Silakan masuk.",
  "tautan-tidak-valid": "Tautan tidak valid atau sudah kedaluwarsa.",
  "akun-nonaktif": "Akun tidak aktif atau profil tidak ditemukan.",
  "belum-dikonfigurasi": "Database belum terhubung. Dashboard aktif setelah Supabase dikonfigurasi.",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; info?: string }> }) {
  const { next, info } = await searchParams;
  return (
    <AuthShell chip={<RoleChip role="TEACHER" />} title="Masuk sebagai Guru Mitra" subtitle="Lihat jadwal mengajar, siswa, dan honor Anda." footer={<>Belum menjadi mitra? <Link href="/daftar/guru" className="font-bold text-primary hover:underline">Daftar guru</Link><br />Anda orang tua? <Link href="/masuk/orang-tua" className="font-bold text-primary hover:underline">Masuk sebagai orang tua</Link></>}>
      {info && infos[info] && <p className="mb-4 rounded-xl bg-soft px-3.5 py-3 text-sm font-medium text-primary">{infos[info]}</p>}
      {!isSupabaseConfigured && <p className="mb-4 rounded-xl border border-dashed border-accent/50 bg-orange-500/10 px-3.5 py-3 text-sm font-medium">Database belum terhubung pada lingkungan ini, sehingga login belum dapat digunakan.</p>}
      <LoginForm action={loginTeacher} next={next} />
    </AuthShell>
  );
}
