import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/", priority = false }: { className?: string; href?: string; priority?: boolean }) {
  return (
    <Link href={href} aria-label="LesKu — beranda" className={cn("inline-flex items-center", className)}>
      <Image src="/logo.png" alt="LesKu" width={1266} height={512} priority={priority} className="h-9 w-auto sm:h-10" />
    </Link>
  );
}
