import { KeyRound, UserRound } from "lucide-react";
import { ActionForm } from "@/components/dashboard/forms";
import { Panel } from "@/components/dashboard/ui";
import { Field, Input } from "@/components/ui/input";
import { changePassword, updateProfile } from "@/features/common/actions";

/** Form profil dasar + ganti kata sandi, dipakai di Pengaturan ketiga peran. */
export function ProfileForms({ name, phone, email }: { name: string; phone: string; email: string }) {
  return (
    <>
      <Panel title="Akun saya"><div className="p-5">
        <ActionForm action={updateProfile} submit="Simpan profil">
          <Field label="Email" hint="Email tidak dapat diubah dari sini"><Input value={email} disabled readOnly /></Field>
          <Field label="Nama lengkap"><Input name="full_name" defaultValue={name} required minLength={3} /></Field>
          <Field label="Nomor HP / WhatsApp"><Input name="phone" type="tel" defaultValue={phone} required /></Field>
        </ActionForm>
        <span className="hidden"><UserRound /></span>
      </div></Panel>
      <Panel title="Ganti kata sandi"><div className="p-5">
        <ActionForm action={changePassword} submit="Ubah kata sandi" variant="outline" resetOnSuccess>
          <Field label="Kata sandi baru" hint="Minimal 8 karakter, kombinasi huruf dan angka"><Input name="password" type="password" required autoComplete="new-password" /></Field>
        </ActionForm>
        <span className="hidden"><KeyRound /></span>
      </div></Panel>
    </>
  );
}
