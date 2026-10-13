import type { MetadataRoute } from "next";
import { CATEGORIAS, PRODUCTS, SITE_URL, catSlug } from "@/lib/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const agora = new Date();
  return [
    { url: SITE_URL, lastModified: agora, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/produtos`, lastModified: agora, changeFrequency: "weekly", priority: 0.9 },
    ...CATEGORIAS.map((c) => ({ url: `${SITE_URL}/produtos?cat=${catSlug(c)}`, lastModified: agora, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...PRODUCTS.map((p) => ({ url: `${SITE_URL}/produtos/${p.slug}`, lastModified: agora, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
