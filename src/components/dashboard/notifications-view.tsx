import Link from "next/link";
import { BellOff, CalendarDays, CheckCheck, CreditCard, GraduationCap, Info, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { cn } from "@/lib/utils";
import { timeAgo } from "@/lib/format";
import { markAllRead, markRead } from "@/features/common/actions";
import { getSession } from "@/lib/auth";

function iconFor(type: string) {
  if (type.startsWith("payment")) return CreditCard;
  if (type.startsWith("schedule") || type.startsWith("lesson")) return CalendarDays;
  if (type.startsWith("teacher")) return ShieldCheck;
  if (type.startsWith("learning")) return GraduationCap;
  if (type.startsWith("assignment") || type.startsWith("request")) return Sparkles;
  return Info;
}

export async function NotificationsView() {
  const s = (await getSession())!;
  const { data } = await s.supabase.from("notifications").select("*").eq("user_id", s.user.id).order("created_at", { ascending: false }).limit(100);
  const unread = (data ?? []).filter((n) => !n.is_read).length;
  return (
    <>
      <PageHeader title="Notifikasi" description={unread ? `${unread} belum dibaca` : "Semua notifikasi sudah dibaca"} icon={BellOff}
        actions={unread > 0 ? <form action={markAllRead}><Button variant="outline" size="sm" type="submit"><CheckCheck className="h-4 w-4" /> Tandai semua dibaca</Button></form> : undefined} />
      {!data?.length ? (
        <EmptyState icon={BellOff} title="Belum ada notifikasi" description="Pemberitahuan tentang jadwal, tagihan, dan penugasan akan muncul di sini." />
      ) : (
        <Panel>
          <ul className="divide-y divide-border">
            {data.map((n) => {
              const I = iconFor(n.type);
              return (
                <li key={n.id} className={cn("flex items-start gap-4 px-5 py-4", !n.is_read && "bg-soft/60")}>
                  <div className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", n.is_read ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground")}><I className="h-5 w-5" /></div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{n.title}</p>
                    {n.body && <p className="mt-0.5 text-sm text-muted-foreground">{n.body}</p>}
                    <p className="mt-1 text-xs text-muted-foreground">{timeAgo(n.created_at)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    {n.link && <Link href={n.link} className="text-sm font-semibold text-primary hover:underline">Buka</Link>}
                    {!n.is_read && <form action={markRead.bind(null, n.id)}><button className="text-xs font-semibold text-muted-foreground hover:text-primary" type="submit">Tandai dibaca</button></form>}
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}
    </>
  );
}
