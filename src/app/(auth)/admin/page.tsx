import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/layout/auth-shell";
import { LoginForm } from "@/components/layout/auth-forms";
import { RoleChip } from "@/components/layout/role-chip";
import { loginAdmin } from "@/features/auth/actions";
import { isSupabaseConfigured } from "@/lib/env";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Login Admin", robots: { index: false, follow: false } };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ info?: string }> }) {
  const { info } = await searchParams;
  if (isSupabaseConfigured) {
    const s = await getSession();
    if (s?.profile.role === "ADMIN") redirect("/dashboard/admin");
  }
  return (
    <AuthShell variant="admin" chip={<RoleChip role="ADMIN" />} title="Login Admin" subtitle="Area khusus pengelola LesKu. Setelah masuk Anda langsung diarahkan ke dashboard admin.">
      {info === "akun-nonaktif" && <p className="mb-4 rounded-xl bg-red-500/10 px-3.5 py-3 text-sm font-medium text-red-700 dark:text-red-400">Sesi tidak valid atau akun tidak aktif.</p>}
      {!isSupabaseConfigured && <p className="mb-4 rounded-xl border border-dashed border-accent/50 bg-orange-500/10 px-3.5 py-3 text-sm font-medium">Database belum terhubung pada lingkungan ini, sehingga login admin belum dapat digunakan.</p>}
      <LoginForm action={loginAdmin} hideForgot />
      <p className="mt-6 text-xs text-muted-foreground">Halaman ini tidak ditautkan dari situs publik. Akun admin dibuat oleh pemilik sistem, bukan lewat pendaftaran.</p>
    </AuthShell>
  );
}
