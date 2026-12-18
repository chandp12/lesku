import type { Metadata } from "next";
import { AuthShell } from "@/components/layout/auth-shell";
import { ResetForm } from "@/components/layout/auth-forms";
import { resetPassword } from "@/features/auth/actions";

export const metadata: Metadata = { title: "Reset Kata Sandi", robots: { index: false } };

export default function ResetPage() {
  return (
    <AuthShell title="Buat kata sandi baru" subtitle="Pilih kata sandi yang kuat dan belum pernah Anda gunakan.">
      <ResetForm action={resetPassword} />
    </AuthShell>
  );
}
