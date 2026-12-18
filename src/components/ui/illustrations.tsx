// Ilustrasi SVG orisinal LesKu (tanpa aset pihak ketiga). Warna mengikuti token tema.
import { cn } from "@/lib/utils";

export function HeroIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 460" role="img" aria-label="Ilustrasi guru privat mendampingi siswa belajar" className={cn("h-auto w-full", className)}>
      <defs>
        <linearGradient id="hg-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#dbeafe" /><stop offset="1" stopColor="#eff6ff" /></linearGradient>
        <linearGradient id="hg-sky-d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#14284d" /><stop offset="1" stopColor="#0f1a30" /></linearGradient>
      </defs>
      <rect x="20" y="30" width="520" height="400" rx="44" className="fill-[url(#hg-sky)] dark:fill-[url(#hg-sky-d)]" />
      <circle cx="470" cy="90" r="34" fill="#ff7a1a" opacity=".9" />
      <circle cx="90" cy="360" r="60" fill="#0a72e8" opacity=".08" />
      {/* papan tulis */}
      <rect x="70" y="70" width="250" height="150" rx="16" fill="#0b3a7a" />
      <rect x="80" y="80" width="230" height="130" rx="10" fill="#0e4a99" />
      <path d="M100 110h90M100 135h130M100 160h70" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".9" />
      <path d="M240 105l16 16-16 16" stroke="#ffb066" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <text x="205" y="195" fontSize="30" fontWeight="800" fill="#ffb066">x² + 2x</text>
      {/* meja */}
      <rect x="60" y="330" width="440" height="16" rx="8" fill="#0a72e8" />
      <rect x="100" y="346" width="12" height="70" rx="6" fill="#0a5bc0" />
      <rect x="448" y="346" width="12" height="70" rx="6" fill="#0a5bc0" />
      {/* guru */}
      <g>
        <rect x="330" y="215" width="86" height="120" rx="34" fill="#0a72e8" />
        <rect x="352" y="170" width="42" height="56" rx="20" fill="#f5c9a6" />
        <path d="M346 186c2-30 52-34 56 0-14-12-42-12-56 0z" fill="#2b1b12" />
        <circle cx="363" cy="196" r="3" fill="#2b1b12" /><circle cx="383" cy="196" r="3" fill="#2b1b12" />
        <path d="M366 210c6 6 12 6 18 0" stroke="#2b1b12" strokeWidth="3" strokeLinecap="round" fill="none" />
        <rect x="312" y="250" width="58" height="16" rx="8" fill="#0a72e8" transform="rotate(-24 312 250)" />
      </g>
      {/* siswa */}
      <g>
        <rect x="150" y="258" width="76" height="82" rx="30" fill="#ff7a1a" />
        <rect x="168" y="214" width="40" height="52" rx="19" fill="#e9b88f" />
        <path d="M164 230c0-26 48-26 48 0-12-8-36-8-48 0z" fill="#1d1410" />
        <circle cx="181" cy="240" r="3" fill="#1d1410" /><circle cx="198" cy="240" r="3" fill="#1d1410" />
        <path d="M183 252c5 4 10 4 15 0" stroke="#1d1410" strokeWidth="3" strokeLinecap="round" fill="none" />
      </g>
      {/* buku & laptop */}
      <path d="M228 330l32-12 32 12v-14l-32-12-32 12z" fill="#fff" stroke="#0a72e8" strokeWidth="3" />
      <rect x="410" y="296" width="70" height="34" rx="6" fill="#102a54" />
      <rect x="418" y="302" width="54" height="22" rx="3" fill="#3b93ff" />
      {/* topi wisuda mengambang */}
      <g className="animate-float" style={{ transformOrigin: "460px 170px" }}>
        <path d="M410 150l60-24 60 24-60 24z" fill="#0a72e8" />
        <path d="M430 162v22c0 10 80 10 80 0v-22l-40 16z" fill="#0a5bc0" />
        <path d="M530 150v34" stroke="#ff7a1a" strokeWidth="4" strokeLinecap="round" />
        <circle cx="530" cy="188" r="5" fill="#ff7a1a" />
      </g>
      {/* bintang dekoratif */}
      <path d="M500 250l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" fill="#ff7a1a" opacity=".85" />
      <path d="M50 190l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#0a72e8" opacity=".6" />
    </svg>
  );
}

export function AvatarArt({ name, hue, className }: { name: string; hue: number; className?: string }) {
  const ini = name.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]).join("");
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={`Foto ilustrasi ${name}`} className={cn("h-full w-full", className)}>
      <rect width="120" height="120" fill={`hsl(${hue} 80% 92%)`} className="dark:opacity-90" />
      <circle cx="60" cy="48" r="22" fill={`hsl(${hue} 60% 55%)`} />
      <path d="M16 120c0-26 20-42 44-42s44 16 44 42z" fill={`hsl(${hue} 65% 45%)`} />
      <text x="60" y="56" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff">{ini}</text>
    </svg>
  );
}

export function ClassroomScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 320" role="img" aria-label="Ilustrasi suasana belajar" className={cn("h-auto w-full", className)}>
      <rect width="480" height="320" rx="28" className="fill-soft" />
      <rect x="40" y="40" width="160" height="110" rx="12" fill="#0e4a99" />
      <path d="M60 70h80M60 92h110M60 114h60" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".9" />
      <circle cx="400" cy="70" r="26" fill="#ff7a1a" opacity=".9" />
      <rect x="240" y="60" width="150" height="90" rx="12" className="fill-card" stroke="#0a72e8" strokeWidth="3" />
      <path d="M256 128l30-30 24 20 40-44 24 30" stroke="#0a72e8" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="30" y="240" width="420" height="14" rx="7" fill="#0a72e8" />
      <circle cx="120" cy="206" r="22" fill="#e9b88f" /><rect x="94" y="226" width="52" height="40" rx="16" fill="#ff7a1a" />
      <circle cx="240" cy="198" r="24" fill="#f5c9a6" /><rect x="212" y="220" width="56" height="46" rx="18" fill="#0a72e8" />
      <circle cx="360" cy="206" r="22" fill="#d9a77c" /><rect x="334" y="226" width="52" height="40" rx="16" fill="#3b93ff" />
    </svg>
  );
}
