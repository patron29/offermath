import type { MetadataRoute } from "next";

const CALC_SLUGS = ["max-offer", "flip-profit", "rental-cash-flow"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/calculators`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/toolkit`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
  ];
  for (const slug of CALC_SLUGS) {
    pages.push({ url: `${base}/calculators/${slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.8 });
  }
  return pages;
}
