import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.revolutionisgod.es";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/entrada", "/reserva", "/api"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
