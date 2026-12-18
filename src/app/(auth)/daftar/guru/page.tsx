import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/layout/auth-shell";
import { RegisterForm } from "@/components/layout/auth-forms";
import { RoleChip } from "@/components/layout/role-chip";
import { registerTeacher } from "@/features/auth/actions";

export const metadata: Metadata = { title: "Daftar Guru Mitra", robots: { index: false } };

export default function RegisterTeacherPage() {
  return (
    <AuthShell chip={<RoleChip role="TEACHER" />} title="Gabung sebagai guru mitra" subtitle="Daftar, lengkapi profil, lalu tunggu verifikasi admin LesKu." footer={<>Sudah punya akun? <Link href="/masuk/guru" className="font-bold text-primary hover:underline">Masuk</Link><br />Orang tua? <Link href="/daftar/orang-tua" className="font-bold text-primary hover:underline">Daftar di sini</Link></>}>
      <RegisterForm action={registerTeacher} teacher />
    </AuthShell>
  );
}
