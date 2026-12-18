import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { siteUrl } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "LesKu — Guru Privat Profesional untuk SD, SMP, SMA & SMK", template: "%s | LesKu" },
  description:
    "LesKu mempertemukan orang tua dengan guru privat profesional terverifikasi. Pencocokan guru otomatis, penjadwalan tanpa bentrok, dan laporan perkembangan belajar anak.",
  applicationName: "LesKu",
  icons: { icon: "/icon.png", apple: "/apple-touch-icon.png" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "LesKu",
    title: "LesKu — Temukan Guru Privat Terbaik untuk Masa Depan Anak",
    description: "Guru privat profesional, terverifikasi, dan cocok untuk kebutuhan belajar anak Anda.",
    images: [{ url: "/logo.png", width: 1266, height: 512, alt: "LesKu" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning >
      <body className="min-h-dvh antialiased">
        <ThemeProvider>
          {children}
          <Toaster richColors closeButton position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
