"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const tip = { borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)", fontSize: 12 };

export function TrendChart({ data, color = "#0a72e8", label = "Jumlah" }: { data: { name: string; value: number }[]; color?: string; label?: string }) {
  return (
    <div className="h-64 w-full" role="img" aria-label={`Grafik ${label}`}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ left: -16, right: 8, top: 8 }}>
          <defs><linearGradient id={`g-${color.slice(1)}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.35} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient></defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
          <YAxis tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} stroke="var(--muted-foreground)" />
          <Tooltip contentStyle={tip} formatter={(v) => [v as number, label]} />
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2.5} fill={`url(#g-${color.slice(1)})`} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarsChart({ data, color = "#ff7a1a", label = "Jumlah", money }: { data: { name: string; value: number }[]; color?: string; label?: string; money?: boolean }) {
  return (
    <div className="h-64 w-full" role="img" aria-label={`Grafik ${label}`}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ left: -8, right: 8, top: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
          <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" tickFormatter={(v) => (money ? `${Math.round(v / 1000)}rb` : v)} />
          <Tooltip contentStyle={tip} cursor={{ fill: "var(--muted)" }} formatter={(v) => [money ? `Rp${Number(v).toLocaleString("id-ID")}` : (v as number), label]} />
          <Bar dataKey="value" fill={color} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
