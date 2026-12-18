import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { roleHome, type Role } from "@/lib/roles";

export interface Profile { id: string; role: Role; full_name: string; email: string | null; phone: string | null; avatar_url: string | null; is_active: boolean }

export const getSession = cache(async () => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (!profile) return null;
  return { supabase, user, profile: profile as Profile };
});

/** Otorisasi sisi server: dipanggil di setiap layout dashboard dan server action. */
export async function requireRole(role: Role) {
  const s = await getSession();
  if (!s || !s.profile.is_active) redirect("/masuk");
  if (s.profile.role !== role) redirect(roleHome[s.profile.role]);
  return s;
}
