import type { MetadataRoute } from "next";

import { tripData } from "@/data/trip";
import { getSiteUrl } from "@/utils/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return [
    {
      url: siteUrl,
      lastModified: new Date(`${tripData.actualEndDate}T00:00:00+07:00`),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
