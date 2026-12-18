"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { submitContact } from "@/features/contact/actions";

export function ContactForm() {
  const [pending, setPending] = useState(false);
  async function action(fd: FormData) {
    setPending(true);
    const res = await submitContact(fd);
    setPending(false);
    if (res.ok) { toast.success(res.message); (document.getElementById("contact-form") as HTMLFormElement)?.reset(); }
    else toast.error(res.message);
  }
  return (
    <form id="contact-form" action={action} className="mt-5 grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama"><Input name="name" required minLength={2} placeholder="Nama lengkap" /></Field>
        <Field label="Email"><Input name="email" type="email" required placeholder="nama@email.com" /></Field>
      </div>
      <Field label="Subjek"><Input name="subject" required minLength={3} placeholder="Tentang apa pesan Anda?" /></Field>
      <Field label="Pesan"><Textarea name="message" required minLength={10} placeholder="Tulis pesan Anda…" /></Field>
      <Button type="submit" disabled={pending} size="lg"><Send className="h-4 w-4" />{pending ? "Mengirim…" : "Kirim pesan"}</Button>
    </form>
  );
}
