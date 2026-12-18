import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/layout/auth-shell";
import { LoginForm } from "@/components/layout/auth-forms";
import { RoleChip } from "@/components/layout/role-chip";
import { loginParent } from "@/features/auth/actions";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Masuk Orang Tua", robots: { index: false } };
const infos: Record<string, string> = {
  "password-diubah": "Kata sandi berhasil diubah. Silakan masuk.",
  "tautan-tidak-valid": "Tautan tidak valid atau sudah kedaluwarsa.",
  "akun-nonaktif": "Akun tidak aktif atau profil tidak ditemukan.",
  "belum-dikonfigurasi": "Database belum terhubung. Dashboard aktif setelah Supabase dikonfigurasi.",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; info?: string }> }) {
  const { next, info } = await searchParams;
  return (
    <AuthShell chip={<RoleChip role="PARENT" />} title="Masuk sebagai Orang Tua" subtitle="Kelola jadwal, tagihan, dan perkembangan belajar anak Anda." footer={<>Belum punya akun? <Link href="/daftar/orang-tua" className="font-bold text-primary hover:underline">Daftar orang tua</Link><br />Anda guru? <Link href="/masuk/guru" className="font-bold text-primary hover:underline">Masuk sebagai guru</Link></>}>
      {info && infos[info] && <p className="mb-4 rounded-xl bg-soft px-3.5 py-3 text-sm font-medium text-primary">{infos[info]}</p>}
      {!isSupabaseConfigured && <p className="mb-4 rounded-xl border border-dashed border-accent/50 bg-orange-500/10 px-3.5 py-3 text-sm font-medium">Database belum terhubung pada lingkungan ini, sehingga login belum dapat digunakan.</p>}
      <LoginForm action={loginParent} next={next} />
    </AuthShell>
  );
}
