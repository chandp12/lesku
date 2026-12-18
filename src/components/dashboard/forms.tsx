"use client";
import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Result } from "@/features/common/actions";

type Action = (s: Result | undefined, fd: FormData) => Promise<Result>;

/** Form generik: menampilkan toast hasil server action, reset opsional bila sukses. */
export function ActionForm({ action, children, submit, className, resetOnSuccess = false, variant = "primary" }: {
  action: Action; children: React.ReactNode; submit: string; className?: string; resetOnSuccess?: boolean; variant?: "primary" | "accent" | "outline";
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(async (s: Result | undefined, fd: FormData) => action(s, fd), undefined);
  useEffect(() => {
    if (!state) return;
    if (state.ok) { toast.success(state.message); if (resetOnSuccess) formRef.current?.reset(); } else toast.error(state.message);
  }, [state, resetOnSuccess]);
  return (
    <form ref={formRef} action={formAction} className={className ?? "grid gap-4"}>
      {children}
      <div><Button type="submit" variant={variant} disabled={pending}>{pending && <Loader2 className="h-4 w-4 animate-spin" />}{submit}</Button></div>
    </form>
  );
}

/** Tombol aksi kecil (satu klik) dengan konfirmasi opsional. */
export function ActionButton({ action, label, variant = "outline", confirmText, size = "sm", children }: {
  action: () => Promise<Result | void>; label?: string; variant?: "primary" | "outline" | "danger" | "accent" | "soft" | "ghost"; confirmText?: string; size?: "sm" | "md"; children?: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(async () => (await action()) ?? undefined, undefined);
  useEffect(() => {
    if (!state) return;
    if (state.ok) toast.success(state.message); else toast.error(state.message);
  }, [state]);
  return (
    <form action={formAction} onSubmit={(e) => { if (confirmText && !window.confirm(confirmText)) e.preventDefault(); }}>
      <Button type="submit" size={size} variant={variant} disabled={pending}>{pending && <Loader2 className="h-4 w-4 animate-spin" />}{children ?? label}</Button>
    </form>
  );
}
