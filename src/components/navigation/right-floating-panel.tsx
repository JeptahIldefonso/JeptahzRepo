"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { GitCommit, ArrowUpRight, X, ChevronDown } from "lucide-react";
import {
  INITIAL_CHANGELOG_DATA,
  INITIAL_CHANGELOG_BANNER,
  ChangelogItem,
  ChangelogBannerConfig,
} from "@/lib/floating-panel-data";

interface RightFloatingPanelProps {
  initialItems?: ChangelogItem[];
  initialBanner?: ChangelogBannerConfig;
}

function formatTimelineTimestamp(item: ChangelogItem): string {
  if (item.created_at) {
    try {
      const d = new Date(item.created_at);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          timeZone: "UTC",
        });
      }
    } catch {}
  }
  return item.timestamp || "Recent";
}

export function RightFloatingPanel({
  initialItems,
  initialBanner,
}: RightFloatingPanelProps) {
  const [items, setItems] = useState<ChangelogItem[]>(
    initialItems && initialItems.length > 0
      ? initialItems
      : INITIAL_CHANGELOG_DATA.items
  );
  const [banner, setBanner] = useState<ChangelogBannerConfig>(
    initialBanner || INITIAL_CHANGELOG_BANNER
  );
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [bannerImageFailed, setBannerImageFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // Normalize banner image source and handle fallback
  const resolvedBannerImage = bannerImageFailed
    ? "/banner.webp"
    : banner.image_url === "/uploads/1792751363403-illustrado_portrait.jpg"
    ? "/banner-portrait.jpg"
    : banner.image_url;

  // Sync with /api/changelog and /api/changelog-banner on mount
  useEffect(() => {
    let isMounted = true;

    async function fetchLatestData() {
      try {
        const [changelogRes, bannerRes] = await Promise.all([
          fetch("/api/changelog", { cache: "no-store" }),
          fetch("/api/changelog-banner", { cache: "no-store" }),
        ]);

        if (changelogRes.ok) {
          const json = await changelogRes.json();
          if (isMounted && json.data && Array.isArray(json.data)) {
            setItems(json.data);
          }
        }

        if (bannerRes.ok) {
          const json = await bannerRes.json();
          if (isMounted && json.data) {
            setBanner(json.data);
            try {
              const dismissKey = `dismissed_changelog_banner_${json.data.title || "default"}`;
              if (localStorage.getItem(dismissKey) === "true") {
                setBannerDismissed(true);
              }
            } catch {}
          }
        }
      } catch {
        // Fallback to initial seeds
      }
    }

    if (!initialItems || initialItems.length === 0 || !initialBanner) {
      fetchLatestData();
    }

    function handleUpdates() {
      fetchLatestData();
    }

    window.addEventListener("changelog_updated", handleUpdates);
    window.addEventListener("changelog_banner_updated", handleUpdates);
    window.addEventListener("storage", handleUpdates);

    return () => {
      isMounted = false;
      window.removeEventListener("changelog_updated", handleUpdates);
      window.removeEventListener("changelog_banner_updated", handleUpdates);
      window.removeEventListener("storage", handleUpdates);
    };
  }, []);

  function handleDismissBanner() {
    setBannerDismissed(true);
    try {
      const dismissKey = `dismissed_changelog_banner_${banner?.title || "default"}`;
      localStorage.setItem(dismissKey, "true");
    } catch {}
  }

  return (
    <div
      aria-label="Announcements and Ridge Log"
      className="w-full space-y-6 select-none"
    >
      {/* Notice plate */}
      {banner && banner.is_active && !bannerDismissed && (
        <div className="crease-plate crease-fold-corner relative overflow-hidden text-[#242320]">
          {resolvedBannerImage ? (
            <div className="relative w-full h-[132px] bg-[#E7E2D4] overflow-hidden border-b border-[#6A6A6A]/30">
              <Image
                src={resolvedBannerImage}
                alt="Archive Notice"
                fill
                sizes="272px"
                className="object-cover"
                onError={() => setBannerImageFailed(true)}
              />
              <button
                type="button"
                onClick={handleDismissBanner}
                className="crease-capsule absolute top-2 right-2 p-1 bg-[#1C1C1C]/90 text-[#F2EFE6] hover:bg-[#151515] transition-colors cursor-pointer z-10 border border-[#6A6A6A]/50"
                title="Dismiss banner"
                aria-label="Dismiss banner"
              >
                <X className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#6A6A6A]/25">
              <span className="crease-caps text-[9px] text-[#5C574C]">
                Featured notice
              </span>
              <button
                type="button"
                onClick={handleDismissBanner}
                className="p-0.5 text-[#5C574C] hover:text-[#242320] transition-colors cursor-pointer"
                title="Dismiss banner"
                aria-label="Dismiss banner"
              >
                <X className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="p-4 space-y-3">
            {banner.subtitle && (
              <p className="text-xs text-[#4B473E] font-sans leading-relaxed line-clamp-2">
                {banner.subtitle}
              </p>
            )}

            {banner.cta_text && (
              <Link
                href={
                  !banner.link_url ||
                  /^\/home\/(apps|projects|about|contact)(\/|$)/.test(banner.link_url)
                    ? "/home/docs"
                    : banner.link_url
                }
                className="crease-capsule flex w-full items-center justify-center border border-[#6A6A6A]/60 bg-transparent px-3 py-2 crease-caps text-[9px] text-[#242320] hover:border-[#1C1C1C] hover:bg-[#E7E2D4] transition-colors"
                target={banner.link_url?.startsWith("http") ? "_blank" : undefined}
                rel={banner.link_url?.startsWith("http") ? "noopener noreferrer" : undefined}
              >
                <span>{banner.cta_text}</span>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Ridge Log */}
      <div className="border-t border-[#6A6A6A]/40 pt-5 space-y-4">
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#A8A8A8]/70">
          <div className="space-y-1">
            <div className="flex items-baseline gap-2">
              <h2 className="font-editorial text-[20px] font-normal tracking-tight text-[#242320] leading-none">
                Ridge Log
              </h2>
              <span className="crease-note text-[11px] text-[#5C574C]">live</span>
            </div>
            <div className="crease-caps text-[9px] text-[#5C574C]">
              Repository stream
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-controls="ridge-log-stream"
            className="xl:hidden crease-capsule inline-flex items-center gap-1.5 border border-[#6A6A6A]/50 px-2.5 py-1.5 crease-caps text-[9px] text-[#5C574C] hover:border-[#1C1C1C] hover:text-[#242320] transition-colors"
          >
            <span>{expanded ? "Close" : "Open"}</span>
            <ChevronDown
              className={`h-3 w-3 stroke-[1.5] transition-transform ${expanded ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>

        <div
          id="ridge-log-stream"
          className={`space-y-4 ${expanded ? "block" : "hidden xl:block"}`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 272 26"
            className="h-6 w-full"
            preserveAspectRatio="none"
          >
            <path
              d="M 0 22 C 70 2 200 2 272 20"
              className="crease-arc"
              strokeOpacity="0.4"
            />
          </svg>

          <div className="max-h-[480px] overflow-y-auto pr-1">
            <div className="relative pl-5 space-y-6 before:absolute before:left-[3px] before:top-2 before:bottom-2 before:w-[1px] before:bg-[#A8A8A8]">
              {items.slice(0, 3).map((item, index) => (
                <div key={item.id} className="relative space-y-1.5 group">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[17px] top-[6px] w-[7px] h-[7px] rounded-full bg-[#1C1C1C] border border-[#F2EFE6]"
                  />

                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono leading-none">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[#5C574C]">
                        R.{String(index + 1).padStart(2, "0")}
                      </span>
                      {item.version_tag && (
                        <span className="crease-capsule border border-[#6A6A6A]/40 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#242320]">
                          {item.version_tag}
                        </span>
                      )}
                      {item.category && (
                        <span className="crease-caps text-[8px] text-[#5C574C]">
                          {item.category}
                        </span>
                      )}
                    </div>
                    <time className="text-[#5C574C] font-mono text-[10px] whitespace-nowrap">
                      {formatTimelineTimestamp(item)}
                    </time>
                  </div>

                  <Link
                    href={item.href || "/home/docs"}
                    className="block text-[13px] font-sans font-medium text-[#242320] hover:text-[#5C574C] transition-colors leading-snug"
                  >
                    {item.title}
                  </Link>

                  {item.description && (
                    <p className="text-xs font-sans text-[#4B473E] leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#A8A8A8]/70 flex items-center justify-between font-mono text-[11px]">
            <span className="text-[#5C574C] flex items-center gap-1.5">
              <GitCommit className="w-3 h-3 text-[#6A6A6A] stroke-[1.5]" aria-hidden="true" />
              <span>{items.length} Milestones</span>
            </span>

            <Link
              href="/home/docs"
              className="text-[#242320] hover:text-[#5C574C] transition-colors inline-flex items-center gap-0.5"
            >
              <span>All Docs</span>
              <ArrowUpRight className="w-3 h-3 opacity-75" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
