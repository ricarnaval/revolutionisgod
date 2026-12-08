import type { MetadataRoute } from "next";
import { getPublicEvents } from "@/lib/events";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.revolutionisgod.es";
  const events = await getPublicEvents();

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/eventos`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/contacto`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/quienes-somos`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/privacidad`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/aviso-legal`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/cookies`, changeFrequency: "yearly", priority: 0.2 },
  ];

  const eventPages: MetadataRoute.Sitemap = events
    .filter((e) => e.status !== "cancelado")
    .map((e) => ({
      url: `${base}/eventos/${e.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));

  return [...staticPages, ...eventPages];
}
