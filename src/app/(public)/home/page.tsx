import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ExternalLink } from "lucide-react";
import {
  getPublicApps,
  getPublicEntries,
  getPublicSiteSettings,
} from "@/db/data-provider";
import { formatDate } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Archive Hub",
  description:
    "Curated technical documentation, computer science curriculum guides, production software showcases, and architectural devlogs.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HubOverviewPage() {
  const [apps, entries, settings] = await Promise.all([
    getPublicApps({ featuredOnly: true }),
    getPublicEntries(),
    getPublicSiteSettings(),
  ]);

  const featuredApp = apps[0];
  const recentEntries = entries.slice(0, 3);

  return (
    <div className="w-full space-y-16 sm:space-y-20">
      {/* Quiet Welcome Header with Plaster Ma */}
      <header className="space-y-4 pt-2 sm:pt-4 pb-10 border-b border-[#6E6658]/35">
        <h1 className="font-editorial text-5xl sm:text-6xl font-normal tracking-tight text-[#1A1A18] leading-[1.08]">
          Welcome
        </h1>
        <p className="text-sm sm:text-base text-[#4A443A] max-w-xl font-normal leading-relaxed">
          {settings.intro_subtext ||
            "Notes, projects, courses, and ideas — all in one place."}
        </p>
      </header>

      {/* Primary Branch: Featured Project */}
      {featuredApp && (
        <section className="space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <span className="tokonoma-caps text-[11px] text-[#5D5649]">
              Featured Project
            </span>
            <Link
              href="/home/apps"
              className="font-sans text-xs text-[#5D5649] hover:text-[#1A1A18] transition-colors inline-flex items-center gap-1.5"
            >
              <span>All Projects ({apps.length})</span>
              <ArrowRight className="w-3 h-3 stroke-[1.5]" />
            </Link>
          </div>

          <article className="border border-[#6E6658]/40 bg-[#DFD9CC] p-7 sm:p-10 space-y-6 transition-colors hover:border-[#6E6658]">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
              <span className="border border-[#6E6658]/45 px-2 py-0.5 text-[#1A1A18]">
                {featuredApp.version}
              </span>
              <span className="border border-[#B8B09F] px-2 py-0.5 text-[#5D5649]">
                {featuredApp.category}
              </span>
            </div>

            <div className="space-y-2.5">
              <Link href={`/home/apps/${featuredApp.slug}`} className="group block">
                <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[#1A1A18] group-hover:underline underline-offset-4 decoration-[#6E6658]/60 leading-tight">
                  {featuredApp.title}
                </h2>
              </Link>
              <p className="text-sm text-[#4A443A] leading-relaxed max-w-2xl">
                {featuredApp.tagline}
              </p>
            </div>

            {featuredApp.carousel_images[0]?.url && (
              <div className="relative aspect-video sm:aspect-21/9 max-h-[320px] w-full bg-[#D6CFC0] border border-[#6E6658]/30 overflow-hidden p-3 flex items-center justify-center">
                <Image
                  src={featuredApp.carousel_images[0].url}
                  alt={featuredApp.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 800px"
                  className="object-contain p-3"
                  priority
                />
              </div>
            )}

            {featuredApp.tech_stack.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[#5D5649]">
                {featuredApp.tech_stack.map((tech, idx) => (
                  <span key={tech} className="inline-flex items-center gap-3">
                    <span>{tech}</span>
                    {idx < featuredApp.tech_stack.length - 1 && (
                      <span className="text-[#B8B09F]" aria-hidden="true">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </div>
            )}

            <div className="border-t border-[#6E6658]/30 pt-6 flex flex-wrap items-center gap-3">
              <Link
                href={`/home/apps/${featuredApp.slug}`}
                className="inline-flex items-center gap-2.5 h-10 px-6 bg-[#2E6A8C] hover:bg-[#245773] border border-[#2E6A8C] text-[#E7E2D6] tokonoma-caps text-[11px] transition-colors"
              >
                <span>View Project</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" />
              </Link>
              {featuredApp.repo_url && (
                <a
                  href={featuredApp.repo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 h-10 px-5 border border-[#6E6658]/55 bg-transparent hover:border-[#1A1A18] hover:bg-[#D6CFC0] text-[#1A1A18] tokonoma-caps text-[11px] transition-colors"
                >
                  <span>GitHub</span>
                  <ExternalLink className="w-3 h-3 opacity-75 stroke-[1.5]" />
                </a>
              )}
            </div>
          </article>
        </section>
      )}

      {/* Recent Entries — quiet hairline index */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between border-b border-[#6E6658]/40 pb-3">
          <span className="tokonoma-caps text-[11px] text-[#5D5649]">
            Recent Posts
          </span>
          <Link
            href="/home/docs"
            className="font-sans text-xs text-[#5D5649] hover:text-[#1A1A18] transition-colors inline-flex items-center gap-1.5"
          >
            <span>All Posts</span>
            <ArrowRight className="w-3 h-3 stroke-[1.5]" />
          </Link>
        </div>

        <div className="divide-y divide-[#B8B09F]/80">
          {recentEntries.map((entry) => (
            <article key={entry.id} className="py-7 space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#5D5649] uppercase tracking-[0.14em]">
                <span>{entry.type}</span>
                <time dateTime={entry.created_at}>{formatDate(entry.created_at)}</time>
              </div>

              <div className="space-y-1.5">
                <Link
                  href={`/home/${entry.topic_slug || "docs"}/${entry.slug}`}
                  className="group block"
                >
                  <h3 className="font-editorial text-2xl font-normal text-[#1A1A18] group-hover:underline underline-offset-4 decoration-[#6E6658]/60 leading-snug">
                    {entry.title}
                  </h3>
                </Link>
                {entry.summary && (
                  <p className="text-sm text-[#4A443A] font-normal leading-relaxed line-clamp-2 max-w-2xl">
                    {entry.summary}
                  </p>
                )}
              </div>

              <div className="pt-1 flex items-center justify-between font-mono text-[11px]">
                <span className="text-[#5D5649]">
                  {entry.metadata?.read_time || ""}
                </span>
                <Link
                  href={`/home/${entry.topic_slug || "docs"}/${entry.slug}`}
                  className="text-[#1A1A18] hover:underline underline-offset-4 inline-flex items-center gap-1.5"
                >
                  <span>Read</span>
                  <ArrowRight className="w-3 h-3 stroke-[1.5]" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
