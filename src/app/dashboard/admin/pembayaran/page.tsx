import { CreditCard } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatCard, StatusBadge, Table } from "@/components/dashboard/ui";
import { ActionForm } from "@/components/dashboard/forms";
import { Empty, Tabs } from "@/components/dashboard/bits";
import { Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { setPaymentStatus } from "@/features/admin/actions";
import { fmtDate } from "@/lib/format";
import { rupiah } from "@/lib/utils";

export const metadata = { title: "Pembayaran" };
const st = ["UNPAID", "PENDING", "PAID", "FAILED", "EXPIRED", "REFUNDED"];
const nm: Record<string, string> = { UNPAID: "Belum dibayar", PENDING: "Pending", PAID: "Lunas", FAILED: "Gagal", EXPIRED: "Kedaluwarsa", REFUNDED: "Dikembalikan" };

export default async function Page({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  const { supabase } = await requireRole("ADMIN");
  const { data } = await supabase.from("payments").select("*, lesson_packages(total_sessions, students(full_name), subjects(name), teachers(profiles(full_name)))").order("created_at", { ascending: false }).limit(300);
  const ids = [...new Set((data ?? []).map((p: any) => p.parent_id))];
  const { data: ps } = ids.length ? await supabase.from("profiles").select("id, full_name").in("id", ids) : { data: [] };
  const pn = new Map((ps ?? []).map((p: any) => [p.id, p.full_name]));
  const all = data ?? []; const list = s ? all.filter((p: any) => p.status === s) : all;
  const sum = (f: (p: any) => boolean) => all.filter(f).reduce((a: number, p: any) => a + p.amount, 0);
  return (
    <>
      <PageHeader title="Pembayaran" description="Kelola tagihan dan transaksi. Pembayaran bertanda SIMULASI bukan transaksi uang sungguhan." icon={CreditCard} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Lunas" value={rupiah(sum((p) => p.status === "PAID"))} icon={CreditCard} tone="success" />
        <StatCard label="Menunggu" value={rupiah(sum((p) => ["UNPAID", "PENDING"].includes(p.status)))} icon={CreditCard} tone="warning" />
        <StatCard label="Total transaksi" value={all.length} icon={CreditCard} />
      </div>
      <Tabs items={[{ href: "?", label: "Semua", active: !s, count: all.length }, ...st.map((x) => ({ href: `?s=${x}`, label: nm[x], active: s === x, count: all.filter((p: any) => p.status === x).length }))]} />
      <Panel>
        <Table head={["Faktur", "Orang tua", "Anak / Mapel", "Guru", "Total", "Jatuh tempo", "Status", "Ubah status"]} empty={!list.length ? <Empty>Belum ada tagihan.</Empty> : undefined}>
          {list.map((p: any) => (
            <tr key={p.id}>
              <td><p className="font-mono text-xs font-semibold">{p.invoice_no}</p>{p.is_simulation && <Badge tone="accent" className="mt-1">SIMULASI</Badge>}</td>
              <td>{pn.get(p.parent_id) ?? "—"}</td>
              <td><p className="font-semibold">{p.lesson_packages?.students?.full_name}</p><p className="text-xs text-muted-foreground">{p.lesson_packages?.subjects?.name} · {p.lesson_packages?.total_sessions}x</p></td>
              <td>{p.lesson_packages?.teachers?.profiles?.full_name}</td>
              <td className="whitespace-nowrap font-bold">{rupiah(p.amount)}</td>
              <td className="whitespace-nowrap text-muted-foreground">{p.due_at ? fmtDate(p.due_at) : "—"}</td>
              <td><StatusBadge status={p.status} />{p.paid_at && <p className="mt-1 text-xs text-muted-foreground">{fmtDate(p.paid_at)}</p>}</td>
              <td className="min-w-[200px]"><ActionForm action={setPaymentStatus.bind(null, p.id)} submit="Simpan" variant="outline" className="flex gap-2 [&>div]:shrink-0"><Select name="status" defaultValue={p.status} aria-label="Status" className="h-9">{st.map((x) => <option key={x} value={x}>{nm[x]}</option>)}</Select></ActionForm></td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  );
}
