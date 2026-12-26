import type { MetadataRoute } from "next";
import catalogData from "../../data/catalog.generated.json";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://muzak.gianspinali.com",
      lastModified: new Date(catalogData.generatedAt),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
