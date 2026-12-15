import type { MetadataRoute } from "next";
import { paths } from "@/lib/lang";
import { siteUrl } from "@/lib/siteUrl";

/** Every page in both languages, each one pointing to the other (hreflang). */
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.entries(paths).flatMap(([page, path]) =>
    [path.en, path.fr].map((p) => ({
      url: `${siteUrl}${p}`,
      changeFrequency: page === "home" ? ("monthly" as const) : ("yearly" as const),
      priority: page === "home" ? 1 : 0.2,
      alternates: { languages: { en: `${siteUrl}${path.en}`, fr: `${siteUrl}${path.fr}` } },
    })),
  );
}
