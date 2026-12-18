"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Memunculkan konten dengan animasi saat masuk viewport. */
export function Reveal({ children, delay = 0, from = "up", className, as: Tag = "div" }: {
  children: React.ReactNode; delay?: number; from?: "up" | "left" | "right" | "zoom"; className?: string; as?: "div" | "li" | "section";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const dir = { up: "", left: "reveal-left", right: "reveal-right", zoom: "reveal-zoom" }[from];
  return (
    <Tag ref={ref as never} style={{ "--d": `${delay}ms` } as React.CSSProperties} className={cn("reveal", dir, seen && "in", className)}>
      {children}
    </Tag>
  );
}

/** Angka berhitung naik saat terlihat. */
export function CountUp({ to, suffix = "", duration = 1400 }: { to: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min((t - t0) / duration, 1);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [to, duration]);
  return <span ref={ref}>{n}{suffix}</span>;
}
