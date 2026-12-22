import type { MetadataRoute } from "next";
import { getPublicEntries } from "@/db/data-provider";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://jeptahzrepo.vercel.app";

  const entries = await getPublicEntries();

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/home",
    "/home/docs",
    "/home/courses",
    "/home/ideas",
    "/home/resources",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" || route === "/home" ? 1.0 : 0.8,
  }));

  const entryRoutes: MetadataRoute.Sitemap = entries.map((entry) => {
    const parentPath =
      entry.type === "course" || entry.topic_slug === "courses"
        ? "/home/courses"
        : "/home/docs";

    return {
      url: `${siteUrl}${parentPath}/${entry.slug}`,
      lastModified: new Date(entry.created_at || Date.now()),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    };
  });

  return [...staticRoutes, ...entryRoutes];
}
