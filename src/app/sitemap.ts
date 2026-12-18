import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";
import { articles } from "@/lib/articles";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/tentang", "/keunggulan", "/tampilan", "/layanan", "/cara-kerja", "/guru", "/artikel", "/faq", "/kontak", "/masuk", "/daftar"];
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...articles.map((a) => ({ url: `${siteUrl}/artikel/${a.slug}`, lastModified: new Date(a.date), priority: 0.6 })),
  ];
}
