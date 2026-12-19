import { CreditCard, FlaskConical } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatusBadge, Table } from "@/components/dashboard/ui";
import { ActionButton } from "@/components/dashboard/forms";
import { Empty } from "@/components/dashboard/bits";
import { payInvoice } from "@/features/parent/actions";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { rupiah } from "@/lib/utils";

export const metadata = { title: "Pembayaran" };

export default async function Page() {
  const { supabase } = await requireRole("PARENT");
  const [{ data }, { data: set }] = await Promise.all([
    supabase.from("payments").select("id, invoice_no, amount, status, is_simulation, paid_at, due_at, created_at, lesson_packages(total_sessions, subjects(name), students(full_name))").order("created_at", { ascending: false }),
    supabase.from("admin_settings").select("value").eq("key", "payment_mode").maybeSingle(),
  ]);
  const demo = String(set?.value ?? "demo") === "demo";
  return (
    <>
      <PageHeader title="Pembayaran" description="Tagihan paket les dan riwayat pembayaran." icon={CreditCard} />
      {demo && <p className="mb-5 flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm"><FlaskConical className="mt-0.5 h-4 w-4 shrink-0" /><span><b>Mode demonstrasi.</b> Tombol “Bayar (simulasi)” hanya mencatat status lunas di aplikasi. Tidak ada uang yang dipindahkan dan tidak ada transaksi sungguhan.</span></p>}
      <Panel>
        <Table head={["Faktur", "Anak / paket", "Jumlah", "Status", "Tanggal", ""]} empty={!data?.length ? <Empty>Belum ada tagihan. Tagihan muncul setelah admin menetapkan guru dan jadwal.</Empty> : undefined}>
          {(data ?? []).map((p: any) => (
            <tr key={p.id}><td className="font-mono text-xs font-semibold">{p.invoice_no}</td>
              <td>{p.lesson_packages?.students?.full_name}<span className="block text-xs text-muted-foreground">{p.lesson_packages?.subjects?.name} · {p.lesson_packages?.total_sessions} pertemuan</span></td>
              <td className="font-semibold">{rupiah(p.amount)}</td>
              <td><StatusBadge status={p.status} />{p.is_simulation && p.status === "PAID" && <span className="mt-1 block text-[11px] font-bold text-amber-600">SIMULASI</span>}</td>
              <td className="whitespace-nowrap text-xs text-muted-foreground">{p.paid_at ? `Dibayar ${fmtDateTime(p.paid_at)}` : `Dibuat ${fmtDate(p.created_at)}`}</td>
              <td>{demo && ["UNPAID", "PENDING", "FAILED"].includes(p.status) && <ActionButton action={payInvoice.bind(null, p.id)} variant="primary" confirmText="Catat pembayaran SIMULASI? Tidak ada uang yang dipindahkan.">Bayar (simulasi)</ActionButton>}</td></tr>))}
        </Table>
      </Panel>
    </>
  );
}
