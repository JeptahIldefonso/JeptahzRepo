"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { GitCommit, ArrowUpRight, X } from "lucide-react";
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
      aria-label="Announcements and Changelog"
      className="w-full space-y-6 select-none"
    >
      {/* 1. Secondary Profile / Banner Frame */}
      {banner && banner.is_active && !bannerDismissed && (
        <div className="relative border border-[#6E6658]/35 bg-[#DFD9CC] text-[#1A1A18]">
          {resolvedBannerImage ? (
            <div className="relative w-full h-[132px] bg-[#D6CFC0] overflow-hidden border-b border-[#6E6658]/30">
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
                className="absolute top-2 right-2 p-1 bg-[#2A2F28]/90 text-[#E7E2D6] hover:bg-[#1A1A18] transition-colors cursor-pointer z-10 border border-[#B8B09F]/30"
                title="Dismiss banner"
                aria-label="Dismiss banner"
              >
                <X className="w-3.5 h-3.5 stroke-[1.5]" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#6E6658]/25">
              <span className="tokonoma-caps text-[10px] text-[#5D5649]">
                Featured Notice
              </span>
              <button
                type="button"
                onClick={handleDismissBanner}
                className="p-0.5 text-[#5D5649] hover:text-[#1A1A18] transition-colors cursor-pointer"
                title="Dismiss banner"
                aria-label="Dismiss banner"
              >
                <X className="w-3.5 h-3.5 stroke-[1.5]" />
              </button>
            </div>
          )}

          <div className="p-4 space-y-3">
            {banner.subtitle && (
              <p className="text-xs text-[#4A443A] font-sans leading-relaxed line-clamp-2">
                {banner.subtitle}
              </p>
            )}

            {banner.cta_text && (
              <Link
                href={banner.link_url || "/home/apps"}
                className="flex w-full items-center justify-center border border-[#6E6658]/60 bg-transparent px-3 py-2 tokonoma-caps text-[10px] text-[#1A1A18] hover:border-[#1A1A18] hover:bg-[#D6CFC0] transition-colors"
                target={banner.link_url?.startsWith("http") ? "_blank" : undefined}
                rel={banner.link_url?.startsWith("http") ? "noopener noreferrer" : undefined}
              >
                <span>{banner.cta_text}</span>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* 2. Secondary Changelog Stem */}
      <div className="border-t border-[#6E6658]/40 pt-5 space-y-5">
        <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-[#B8B09F]/70">
          <div className="space-y-1">
            <h2 className="font-editorial text-[20px] font-normal tracking-tight text-[#1A1A18] leading-none">
              Changelog
            </h2>
            <div className="tokonoma-caps text-[10px] text-[#5D5649]">
              Repository Stream
            </div>
          </div>

          <span className="tokonoma-caps text-[10px] text-[#5D5649]">
            Live
          </span>
        </div>

        {/* Timeline Stream */}
        <div className="max-h-[480px] overflow-y-auto pr-1">
          <div className="relative pl-4 space-y-6 before:absolute before:left-[3px] before:top-2 before:bottom-2 before:w-[1px] before:bg-[#B8B09F]">
            {items.slice(0, 3).map((item) => (
              <div key={item.id} className="relative space-y-1.5 group">
                <span
                  aria-hidden="true"
                  className="absolute -left-[16px] top-[7px] w-[7px] h-[7px] bg-[#6E6658] border border-[#E7E2D6]"
                />

                <div className="flex items-center justify-between gap-2 text-[10px] font-mono leading-none">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {item.version_tag && (
                      <span className="border border-[#6E6658]/40 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-[#1A1A18]">
                        {item.version_tag}
                      </span>
                    )}
                    {item.category && (
                      <span className="tokonoma-caps text-[9px] text-[#5D5649]">
                        {item.category}
                      </span>
                    )}
                  </div>
                  <time className="text-[#5D5649] font-mono text-[10px] whitespace-nowrap">
                    {formatTimelineTimestamp(item)}
                  </time>
                </div>

                <Link
                  href={item.href || "/home/docs"}
                  className="block text-[13px] font-sans font-medium text-[#1A1A18] hover:text-[#2E6A8C] transition-colors leading-snug"
                >
                  {item.title}
                </Link>

                {item.description && (
                  <p className="text-xs font-sans text-[#4A443A] leading-relaxed line-clamp-3">
                    {item.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-[#B8B09F]/70 flex items-center justify-between font-mono text-[11px]">
          <span className="text-[#5D5649] flex items-center gap-1.5">
            <GitCommit className="w-3 h-3 text-[#6E6658] stroke-[1.5]" />
            <span>{items.length} Milestones</span>
          </span>

          <Link
            href="/home/docs"
            className="text-[#1A1A18] hover:text-[#2E6A8C] transition-colors inline-flex items-center gap-0.5"
          >
            <span>All Docs</span>
            <ArrowUpRight className="w-3 h-3 opacity-75" />
          </Link>
        </div>
      </div>
    </div>
  );
}
