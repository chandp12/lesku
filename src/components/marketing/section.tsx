import { cn } from "@/lib/utils";

export function Section({ className, id, children }: { className?: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={cn("mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8", className)}>
      {children}
    </section>
  );
}

export function SectionHeading({ eyebrow, title, description, center = true }: { eyebrow?: string; title: string; description?: string; center?: boolean }) {
  return (
    <div className={cn("mb-10 max-w-2xl sm:mb-12", center && "mx-auto text-center")}>
      {eyebrow && <span className="mb-3 inline-block rounded-full bg-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">{eyebrow}</span>}
      <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
      {description && <p className="mt-3 text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">{description}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden border-b border-border bg-soft/60">
      <div className="dot-grid absolute inset-0 opacity-50" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <span className="mb-3 inline-block rounded-full bg-card px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary shadow-card">{eyebrow}</span>
        <h1 className="max-w-3xl text-balance text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">{description}</p>
        {children && <div className="mt-8">{children}</div>}
      </div>
    </div>
  );
}
