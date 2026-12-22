import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ExternalLink } from "lucide-react";
import {
  getPublicApps,
  getPublicEntries,
  getPublicSiteSettings,
} from "@/db/data-provider";
import { entryDetailHref, formatDate } from "@/lib/utils";
import { CreaseCompare } from "@/components/apps/crease-compare";
import { FeaturedProjectDetails } from "@/components/apps/featured-project-details";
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
    <div className="w-full space-y-11 sm:space-y-12">
      {/* Welcome header — typography and copy preserved */}
      <header className="space-y-3 pt-1 pb-6 border-b border-[#6A6A6A]/40">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="crease-caps text-[9px] text-[#5C574C]">
            Sheet 01 — Overview
          </span>
          <span className="crease-note text-[12px] text-[#5C574C]">
            Read / Archive
          </span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#242320] leading-[1.08]">
          Welcome
        </h1>
        <p className="text-sm sm:text-base text-[#4B473E] max-w-xl font-normal leading-relaxed">
          {settings.intro_subtext ||
            "Notes, projects, courses, and ideas — all in one place."}
        </p>
      </header>

      {/* Primary plate: featured project */}
      {featuredApp && (
        <section className="relative space-y-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <svg
              className="absolute -left-20 -top-24 h-[540px] w-[132%] max-w-none"
              viewBox="0 0 900 540"
              preserveAspectRatio="none"
            >
              <path
                d="M -30 440 C 170 130 520 40 940 160"
                className="crease-arc"
                strokeOpacity="0.28"
              />
              <path
                d="M 10 500 C 250 240 570 140 930 240"
                className="crease-arc"
                strokeOpacity="0.14"
                strokeDasharray="2 6"
              />
            </svg>
          </div>

          <div className="relative flex items-baseline justify-between gap-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="crease-caps text-[9px] text-[#5C574C]">
                Plate 01
              </span>
              <span className="crease-note text-[12px] text-[#5C574C]">
                Featured plate
              </span>
            </div>
          </div>

          <article className="crease-plate crease-fold-corner relative overflow-hidden p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
              <span className="crease-capsule border border-[#6A6A6A]/50 px-2.5 py-1 text-[#242320]">
                {featuredApp.version}
              </span>
              <span className="crease-capsule border border-[#A8A8A8] px-2.5 py-1 text-[#5C574C]">
                {featuredApp.category}
              </span>
              <span className="ml-auto hidden sm:inline crease-note text-[11px] normal-case tracking-normal text-[#5C574C]">
                Registered plate
              </span>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-editorial text-3xl sm:text-[34px] font-normal text-[#242320] leading-tight">
                {featuredApp.title}
              </h2>
              <p className="text-sm text-[#4B473E] leading-relaxed max-w-2xl line-clamp-2">
                {featuredApp.tagline}
              </p>
            </div>

            {featuredApp.carousel_images[0]?.url && (
              <div className="relative h-[180px] sm:h-[225px] w-full overflow-hidden border border-[#6A6A6A]/35 bg-[#E7E2D4] p-2.5">
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  viewBox="0 0 800 260"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M -20 220 C 220 40 520 20 820 120"
                    className="crease-arc"
                    strokeOpacity="0.35"
                  />
                </svg>
                <Image
                  src={featuredApp.carousel_images[0].url}
                  alt={featuredApp.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 800px"
                  className="object-contain p-2.5"
                  priority
                />
                <span className="crease-capsule relative z-10 bg-[#F2EFE6]/90 border border-[#6A6A6A]/35 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#5C574C]">
                  Fig. 01
                </span>
              </div>
            )}

            {featuredApp.tech_stack.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[#5C574C]">
                {featuredApp.tech_stack.map((tech, idx) => (
                  <span key={tech} className="inline-flex items-center gap-3">
                    <span>{tech}</span>
                    {idx < featuredApp.tech_stack.length - 1 && (
                      <span className="text-[#A8A8A8]" aria-hidden="true">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </div>
            )}

            <CreaseCompare
              title={featuredApp.title}
              category={featuredApp.category}
              plate="01"
            />

            <div className="border-t border-[#6A6A6A]/30 pt-4 flex flex-wrap items-start gap-3">
              <FeaturedProjectDetails
                title={featuredApp.title}
                description={featuredApp.description || featuredApp.tagline}
                badge={featuredApp.badge}
                version={featuredApp.version}
                category={featuredApp.category}
                installInstructions={featuredApp.install_instructions}
                gdriveUrl={featuredApp.gdrive_url}
              />
              {featuredApp.repo_url && (
                <a
                  href={featuredApp.repo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="crease-capsule inline-flex items-center gap-2 h-10 px-5 border border-[#6A6A6A]/55 bg-transparent hover:border-[#1C1C1C] hover:bg-[#E7E2D4] text-[#242320] crease-caps text-[10px] transition-colors"
                >
                  <span>GitHub</span>
                  <ExternalLink className="w-3 h-3 opacity-75 stroke-[1.5]" aria-hidden="true" />
                </a>
              )}
            </div>
          </article>
        </section>
      )}

      {/* Recent entries — numbered figures on the sheet */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#6A6A6A]/40 pb-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="crease-caps text-[9px] text-[#5C574C]">
              Plate 02
            </span>
            <span className="crease-note text-[12px] text-[#5C574C]">
              Recent posts
            </span>
          </div>
          <Link
            href="/home/docs"
            className="font-sans text-xs text-[#5C574C] hover:text-[#242320] transition-colors inline-flex items-center gap-1.5"
          >
            <span>All Posts</span>
            <ArrowRight className="w-3 h-3 stroke-[1.5]" aria-hidden="true" />
          </Link>
        </div>

        <div className="divide-y divide-[#A8A8A8]/80">
          {recentEntries.map((entry, index) => (
            <article
              key={entry.id}
              className="py-7 grid grid-cols-[2.25rem_1fr] sm:grid-cols-[2.75rem_1fr] gap-4"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C574C] pt-1">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[#5C574C] uppercase tracking-[0.14em]">
                  <span>{entry.type}</span>
                  <time dateTime={entry.created_at}>
                    {formatDate(entry.created_at)}
                  </time>
                </div>

                <div className="space-y-1.5">
                  <Link
                    href={entryDetailHref(entry)}
                    className="group block"
                  >
                    <h3 className="font-editorial text-2xl font-normal text-[#242320] group-hover:underline underline-offset-4 decoration-[#6A6A6A]/60 leading-snug">
                      {entry.title}
                    </h3>
                  </Link>
                  {entry.summary && (
                    <p className="text-sm text-[#4B473E] font-normal leading-relaxed line-clamp-2 max-w-2xl">
                      {entry.summary}
                    </p>
                  )}
                </div>

                <div className="pt-1 flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[#5C574C]">
                    {entry.metadata?.read_time || ""}
                  </span>
                  <Link
                    href={entryDetailHref(entry)}
                    className="text-[#242320] hover:underline underline-offset-4 inline-flex items-center gap-1.5"
                  >
                    <span>Read</span>
                    <ArrowRight className="w-3 h-3 stroke-[1.5]" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="flex items-center gap-3 pt-2" aria-hidden="true">
        <span className="h-px flex-1 bg-[#A8A8A8]/70" />
        <span className="crease-note text-[11px] text-[#5C574C]">
          End of sheet 01
        </span>
        <span className="h-px w-10 bg-[#A8A8A8]/70" />
      </div>
    </div>
  );
}
