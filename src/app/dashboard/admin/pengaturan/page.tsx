import { History, KeyRound, Settings, SlidersHorizontal, UserCog } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, Table } from "@/components/dashboard/ui";
import { ActionForm } from "@/components/dashboard/forms";
import { Empty } from "@/components/dashboard/bits";
import { ProfileForms } from "@/components/dashboard/profile-forms";
import { Field, Input, Select } from "@/components/ui/input";
import { changeRole, saveSettings } from "@/features/admin/actions";
import { loadWeights } from "@/services/match-loader";
import { fmtDateTime } from "@/lib/format";

export const metadata = { title: "Pengaturan" };
const labels: [string, string][] = [["subject", "Kesesuaian mata pelajaran"], ["level", "Kesesuaian jenjang"], ["location", "Kesesuaian lokasi"], ["availability", "Ketersediaan jadwal"], ["rate", "Kesesuaian tarif"], ["experience", "Pengalaman mengajar"]];

export default async function Page() {
  const { supabase, profile } = await requireRole("ADMIN");
  const [w, { data: set }, { data: logs }] = await Promise.all([
    loadWeights(supabase),
    supabase.from("admin_settings").select("key, value"),
    supabase.from("audit_logs").select("id, action, entity, entity_id, created_at, profiles:actor_id(full_name)").order("created_at", { ascending: false }).limit(40),
  ]);
  const get = (k: string, d: string) => String((set ?? []).find((x: any) => x.key === k)?.value ?? d);
  return (
    <>
      <PageHeader title="Pengaturan" description="Aturan pencocokan, komisi, mode pembayaran, hak akses, dan jejak audit." icon={Settings} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Bobot pencocokan guru" description="Total harus 100"><div className="p-5">
          <ActionForm action={saveSettings} submit="Simpan pengaturan" className="grid gap-4">
            <div className="grid gap-3 sm:grid-cols-2">{labels.map(([k, l]) => <Field key={k} label={l}><Input name={`w_${k}`} type="number" min={0} max={100} defaultValue={w[k as keyof typeof w]} required /></Field>)}</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Komisi LesKu (%)" hint="Dipotong dari tarif untuk menghitung honor guru"><Input name="fee" type="number" min={0} max={60} defaultValue={get("platform_fee_percent", "20")} required /></Field>
              <Field label="Mode pembayaran" hint="Midtrans memerlukan kunci API dan webhook"><Select name="payment_mode" defaultValue={get("payment_mode", "demo")}><option value="demo">Demonstrasi (simulasi)</option><option value="midtrans">Midtrans Sandbox</option></Select></Field>
            </div>
          </ActionForm>
          <span className="hidden"><SlidersHorizontal /></span>
        </div></Panel>
        <div className="grid content-start gap-6">
          <Panel title="Hak akses admin" description="Jadikan pengguna yang sudah terdaftar sebagai admin, atau cabut kembali."><div className="p-5">
            <ActionForm action={changeRole} submit="Terapkan" variant="outline" resetOnSuccess>
              <Field label="Email pengguna"><Input name="email" type="email" required placeholder="nama@email.com" /></Field>
              <Field label="Peran baru"><Select name="role" defaultValue="ADMIN"><option value="ADMIN">Admin</option><option value="PARENT">Orang tua (cabut admin)</option></Select></Field>
            </ActionForm>
            <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground"><UserCog className="mt-0.5 h-4 w-4 shrink-0" />Anda tidak dapat mengubah peran akun sendiri. Akun guru tidak dapat dijadikan admin.</p>
          </div></Panel>
          <ProfileForms name={profile.full_name} phone={profile.phone ?? ""} email={profile.email ?? ""} />
        </div>
      </div>
      <Panel title="Jejak audit" description="40 aktivitas penting terakhir" className="mt-6">
        <Table head={["Waktu", "Pelaku", "Aksi", "Entitas"]} empty={!logs?.length ? <Empty>Belum ada aktivitas tercatat.</Empty> : undefined}>
          {(logs ?? []).map((l: any) => <tr key={l.id}><td className="whitespace-nowrap text-muted-foreground">{fmtDateTime(l.created_at)}</td><td>{l.profiles?.full_name ?? "Sistem"}</td><td className="font-mono text-xs font-semibold">{l.action}</td><td className="text-xs">{l.entity} <span className="text-muted-foreground">{String(l.entity_id ?? "").slice(0, 8)}</span></td></tr>)}
        </Table>
        <span className="hidden"><History /><KeyRound /></span>
      </Panel>
    </>
  );
}
