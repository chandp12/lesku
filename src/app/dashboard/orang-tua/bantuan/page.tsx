import { HelpCircle, LifeBuoy } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatusBadge } from "@/components/dashboard/ui";
import { ActionForm } from "@/components/dashboard/forms";
import { Disclosure, Empty } from "@/components/dashboard/bits";
import { Field, Input, Textarea } from "@/components/ui/input";
import { createComplaint } from "@/features/common/actions";
import { fmtDate } from "@/lib/format";

export const metadata = { title: "Bantuan" };
const faq: [string, string][] = [
  ["Bagaimana cara memesan les?", "Tambahkan data anak, lalu buka Permintaan Les > Permintaan baru. Admin mencocokkan guru dan menetapkan jadwal."],
  ["Bagaimana membatalkan permintaan atau jadwal?", "Kirim pesan lewat formulir di halaman ini dengan nomor/anak yang dimaksud. Admin yang memprosesnya."],
  ["Apakah pembayaran di sini sungguhan?", "Selama mode demonstrasi, tombol bayar hanya mencatat simulasi. Anda akan melihat label SIMULASI."],
  ["Bagaimana mengubah jadwal?", "Buka Jadwal Les, pilih pertemuan, lalu ajukan waktu baru. Admin akan menyetujui atau menolak."],
];

export default async function Page() {
  const { supabase, user } = await requireRole("PARENT");
  const { data } = await supabase.from("complaints").select("id, subject, message, status, admin_reply, created_at").eq("user_id", user.id).order("created_at", { ascending: false });
  return (
    <>
      <PageHeader title="Bantuan" description="Pertanyaan umum dan hubungi admin LesKu." icon={HelpCircle} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Pertanyaan umum"><div className="grid gap-3 p-5">{faq.map(([q, a]) => <Disclosure key={q} summary={<span className="font-semibold">{q}</span>}><p className="text-sm text-muted-foreground">{a}</p></Disclosure>)}</div></Panel>
        <Panel title="Kirim pesan ke admin"><div className="p-5">
          <ActionForm action={createComplaint} submit="Kirim pesan" resetOnSuccess><Field label="Subjek"><Input name="subject" required /></Field><Field label="Pesan"><Textarea name="message" rows={4} required /></Field></ActionForm>
          <span className="hidden"><LifeBuoy /></span>
        </div></Panel>
      </div>
      <Panel title="Pesan saya" className="mt-6">
        {!data?.length ? <Empty>Belum ada pesan.</Empty> : <div className="divide-y divide-border">{data.map((c) => (
          <div key={c.id} className="p-5"><div className="flex items-center justify-between gap-2"><p className="font-semibold">{c.subject}</p><StatusBadge status={c.status} /></div>
            <p className="text-xs text-muted-foreground">{fmtDate(c.created_at)}</p><p className="mt-2 text-sm">{c.message}</p>
            {c.admin_reply && <p className="mt-3 rounded-lg bg-soft p-3 text-sm"><b>Balasan admin:</b> {c.admin_reply}</p>}</div>))}</div>}
      </Panel>
    </>
  );
}
