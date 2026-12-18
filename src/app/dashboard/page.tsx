import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { roleHome } from "@/lib/roles";

export default async function DashboardIndex() {
  const s = await getSession();
  redirect(s ? roleHome[s.profile.role] : "/masuk");
}
