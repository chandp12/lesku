import { Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <Logo className="mb-8" />
        <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-3xl bg-soft text-primary"><Compass className="h-10 w-10" /></div>
        <h1 className="text-4xl font-extrabold">Halaman tidak ditemukan</h1>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">Alamat yang Anda tuju tidak ada atau sudah dipindahkan.</p>
        <div className="mt-7 flex justify-center gap-3"><ButtonLink href="/">Ke beranda</ButtonLink><ButtonLink href="/guru" variant="outline">Cari guru</ButtonLink></div>
      </div>
    </main>
  );
}
