import { AlertCircle, Inbox } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatusBadge } from "@/components/dashboard/ui";
import { ActionForm } from "@/components/dashboard/forms";
import { Tabs } from "@/components/dashboard/bits";
import { Field, Select, Textarea } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { replyComplaint } from "@/features/admin/actions";
import { fmtDateTime } from "@/lib/format";

export const metadata = { title: "Pengaduan" };
const st = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]; const nm: Record<string, string> = { OPEN: "Terbuka", IN_PROGRESS: "Diproses", RESOLVED: "Selesai", CLOSED: "Ditutup" };

export default async function Page({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  const { supabase } = await requireRole("ADMIN");
  const { data } = await supabase.from("complaints").select("*").order("created_at", { ascending: false }).limit(200);
  const ids = [...new Set((data ?? []).map((c: any) => c.user_id))];
  const { data: ps } = ids.length ? await supabase.from("profiles").select("id, full_name, role, email").in("id", ids) : { data: [] };
  const pn = new Map((ps ?? []).map((p: any) => [p.id, p]));
  const all = data ?? []; const list = s ? all.filter((c: any) => c.status === s) : all;
  return (
    <>
      <PageHeader title="Pengaduan" description="Pesan bantuan dan pengaduan dari orang tua dan guru." icon={AlertCircle} />
      <Tabs items={[{ href: "?", label: "Semua", active: !s, count: all.length }, ...st.map((x) => ({ href: `?s=${x}`, label: nm[x], active: s === x, count: all.filter((c: any) => c.status === x).length }))]} />
      {!list.length ? <EmptyState icon={Inbox} title="Tidak ada pengaduan" description="Pesan dari fitur Bantuan akan muncul di sini." /> : (
        <div className="grid gap-4">
          {list.map((c: any) => { const u: any = pn.get(c.user_id); return (
            <Panel key={c.id}>
              <div className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold">{c.subject}</p><p className="text-xs text-muted-foreground">{u?.full_name} ({u?.role === "TEACHER" ? "guru" : "orang tua"}) · {u?.email} · {fmtDateTime(c.created_at)}</p></div><StatusBadge status={c.status} /></div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{c.message}</p>
                <div className="mt-4 border-t border-border pt-4">
                  <ActionForm action={replyComplaint.bind(null, c.id)} submit="Simpan & kirim balasan" className="grid gap-3 sm:grid-cols-[180px_1fr]">
                    <Field label="Status"><Select name="status" defaultValue={c.status}>{st.map((x) => <option key={x} value={x}>{nm[x]}</option>)}</Select></Field>
                    <Field label="Balasan untuk pengguna"><Textarea name="reply" defaultValue={c.admin_reply ?? ""} className="min-h-20" /></Field>
                  </ActionForm>
                </div>
              </div>
            </Panel>); })}
        </div>
      )}
    </>
  );
}
