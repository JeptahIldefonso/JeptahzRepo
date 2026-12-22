import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges class names with Tailwind CSS resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a raw byte count into human-readable memory units (KB, MB, GB).
 */
export function formatBytes(bytes: number, decimals: number = 1): string {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

/**
 * Formats ISO date strings into editorial formatted dates (e.g., "Oct 21, 2026").
 */
export function formatDate(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "—";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/**
 * Resolves the public reading surface for an entry.
 * Ideas and resources render inline on their index pages (no separate detail
 * route); notes and fallback entries use /home/docs/[slug]; courses and
 * projects have their own detail routes.
 */
export function entryDetailHref(entry: {
  slug: string;
  topic_slug?: string | null;
}): string {
  switch (entry.topic_slug) {
    case "ideas":
      return `/home/ideas#entry-${entry.slug}`;
    case "resources":
      return `/home/resources#entry-${entry.slug}`;
    case "courses":
      return `/home/courses/${entry.slug}`;
    case "projects":
      return `/home/projects/${entry.slug}`;
    default:
      return `/home/docs/${entry.slug}`;
  }
}

/**
 * Generates URL-safe slugs from titles.
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
}
