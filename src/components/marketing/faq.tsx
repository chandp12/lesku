import { ChevronDown } from "lucide-react";
import { faqs } from "@/lib/demo-data";

export function Faq({ limit }: { limit?: number }) {
  const items = limit ? faqs.slice(0, limit) : faqs;
  return (
    <div className="grid gap-3">
      {items.map((f) => (
        <details key={f.q} className="group rounded-2xl border border-border bg-card px-5 py-4 shadow-card open:border-primary/40">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-bold">
            {f.q}
            <ChevronDown className="h-5 w-5 shrink-0 text-primary transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
