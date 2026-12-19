import { Settings } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/ui";
import { ProfileForms } from "@/components/dashboard/profile-forms";

export const metadata = { title: "Pengaturan" };

export default async function Page() {
  const { profile } = await requireRole("TEACHER");
  return (
    <>
      <PageHeader title="Pengaturan Akun" icon={Settings} />
      <div className="grid max-w-3xl gap-6"><ProfileForms name={profile.full_name} phone={profile.phone ?? ""} email={profile.email ?? ""} /></div>
    </>
  );
}
