"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import type { ActionState } from "@/features/auth/actions";

type Action = (s: ActionState, fd: FormData) => Promise<ActionState>;

function Notice({ state }: { state: ActionState }) {
  if (!state) return null;
  if (state.error) return <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-500/10 px-3.5 py-3 text-sm font-medium text-red-700 dark:text-red-400"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{state.error}</p>;
  return <p role="status" className="flex items-start gap-2 rounded-xl bg-emerald-500/10 px-3.5 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-400"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{state.success}</p>;
}

function PasswordInput({ name = "password", autoComplete }: { name?: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input name={name} type={show ? "text" : "password"} required autoComplete={autoComplete} className="pr-11" placeholder="••••••••" />
      <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted">
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return <Button type="submit" size="lg" disabled={pending} className="w-full">{pending && <Loader2 className="h-4 w-4 animate-spin" />}{children}</Button>;
}

export function LoginForm({ action, next, hideForgot }: { action: Action; next?: string; hideForgot?: boolean }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="grid gap-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <Notice state={state} />
      <Field label="Email"><Input name="email" type="email" required autoComplete="email" placeholder="nama@email.com" /></Field>
      <Field label="Kata sandi"><PasswordInput autoComplete="current-password" /></Field>
      {!hideForgot && <div className="text-right text-sm"><Link href="/lupa-password" className="font-semibold text-primary hover:underline">Lupa kata sandi?</Link></div>}
      <Submit pending={pending}>Masuk</Submit>
    </form>
  );
}

export function RegisterForm({ action, teacher }: { action: Action; teacher?: boolean }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="grid gap-4">
      <Notice state={state} />
      <Field label="Nama lengkap"><Input name="full_name" required autoComplete="name" placeholder={teacher ? "Nama sesuai KTP" : "Nama orang tua/wali"} /></Field>
      <Field label="Email"><Input name="email" type="email" required autoComplete="email" placeholder="nama@email.com" /></Field>
      <Field label="Nomor HP / WhatsApp"><Input name="phone" type="tel" required autoComplete="tel" placeholder="081234567890" /></Field>
      <Field label="Kata sandi" hint="Minimal 8 karakter, kombinasi huruf dan angka."><PasswordInput autoComplete="new-password" /></Field>
      <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
        <input type="checkbox" name="terms" className="mt-0.5 h-4 w-4 rounded border-border accent-[var(--primary)]" />
        <span>Saya menyetujui syarat dan ketentuan serta kebijakan privasi LesKu.</span>
      </label>
      <Submit pending={pending}>{teacher ? "Daftar sebagai Guru Mitra" : "Buat akun orang tua"}</Submit>
    </form>
  );
}

export function EmailOnlyForm({ action }: { action: Action }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="grid gap-4">
      <Notice state={state} />
      <Field label="Email terdaftar"><Input name="email" type="email" required placeholder="nama@email.com" /></Field>
      <Submit pending={pending}>Kirim tautan reset</Submit>
    </form>
  );
}

export function ResetForm({ action }: { action: Action }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="grid gap-4">
      <Notice state={state} />
      <Field label="Kata sandi baru" hint="Minimal 8 karakter, kombinasi huruf dan angka."><PasswordInput autoComplete="new-password" /></Field>
      <Submit pending={pending}>Simpan kata sandi</Submit>
    </form>
  );
}
