"use client";

import React from "react";
import { TopNav } from "@/components/navigation/top-nav";
import { RightFloatingPanel } from "@/components/navigation/right-floating-panel";
import type { ChangelogItem, ChangelogBannerConfig } from "@/lib/floating-panel-data";

interface HubLayoutClientProps {
  children: React.ReactNode;
  initialChangelog?: ChangelogItem[];
  initialBanner?: ChangelogBannerConfig;
}

export function HubLayoutClient({
  children,
  initialChangelog,
  initialBanner,
}: HubLayoutClientProps) {
  return (
    <div className="crease-shell min-h-screen bg-[#F2EFE6] text-[#242320] relative flex flex-col">
      {/* Single Curved Crease Top Navigation across desktop, tablet, and mobile */}
      <TopNav />

      {/* Main sheet */}
      <main className="relative flex flex-1 flex-col w-full">
        {/* One sweeping arc frames every route. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden"
        >
          <svg
            className="h-full w-full"
            viewBox="0 0 1200 520"
            preserveAspectRatio="none"
          >
            <path
              d="M -60 430 C 240 140 720 40 1260 170"
              className="crease-arc"
              strokeOpacity="0.16"
            />
            <path
              d="M -40 500 C 320 300 760 200 1240 300"
              className="crease-arc"
              strokeOpacity="0.08"
            />
          </svg>
        </div>

        <div className="relative z-10 w-full flex-1 flex justify-center pt-10 sm:pt-12 lg:pt-14 pb-16 px-5 sm:px-8 lg:px-12">
          <div className="w-full max-w-6xl flex flex-col xl:flex-row gap-14 xl:gap-16 items-start justify-center">
            {/* Primary reading column */}
            <div className="w-full min-w-0 flex-1 max-w-3xl">
              {children}
            </div>

            {/* Ridge log: right rail on desktop, registered band below on tablet/mobile */}
            <aside
              id="ridge-log"
              aria-label="Ridge log"
              className="w-full xl:w-[272px] shrink-0 xl:sticky xl:top-24 border-t xl:border-t-0 border-[#6A6A6A]/40 pt-8 xl:pt-0"
            >
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#6A6A6A]/35 pb-2 xl:hidden">
                <span className="crease-caps text-[9px] text-[#5C574C]">
                  Plate R-01
                </span>
                <span className="crease-note text-[12px] text-[#5C574C]">
                  Ridge log — registered band
                </span>
              </div>
              <RightFloatingPanel
                initialItems={initialChangelog}
                initialBanner={initialBanner}
              />
            </aside>
          </div>
        </div>

        {/* Colophon footer with relocated identity (no duplicate navigation links) */}
        <footer className="relative z-10 w-full mt-auto bg-transparent text-[#5C574C] border-t border-[#6A6A6A]/40">
          <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="font-editorial text-base text-[#242320] font-normal">
                JeptahzRepo
              </span>
              <span className="text-[#A8A8A8]" aria-hidden="true">
                /
              </span>
              <span className="font-mono text-[11px] text-[#5C574C]">
                @websiteBlog
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="crease-note text-[11px] text-[#5C574C]">
                Kaisei Opti · Newsreader · Geist
              </span>
              <span className="crease-caps text-[9px] text-[#5C574C]">
                Plate 00
              </span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
