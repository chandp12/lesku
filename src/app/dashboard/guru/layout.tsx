import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/shell";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | LesKu" }, robots: { index: false, follow: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { supabase, user, profile } = await requireRole("TEACHER");
  const { count } = await supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("is_read", false);
  return <DashboardShell role="TEACHER" name={profile.full_name || "Pengguna"} email={profile.email} unread={count ?? 0}>{children}</DashboardShell>;
}
