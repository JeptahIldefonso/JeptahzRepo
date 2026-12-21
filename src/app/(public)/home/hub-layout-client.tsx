"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/navigation/sidebar";
import { RightFloatingPanel } from "@/components/navigation/right-floating-panel";
import type { ChangelogItem, ChangelogBannerConfig } from "@/lib/floating-panel-data";

const CommandMenu = dynamic(
  () =>
    import("@/components/navigation/command-menu").then(
      (mod) => mod.CommandMenu
    ),
  { ssr: false }
);

interface HubLayoutClientProps {
  children: React.ReactNode;
  searchItems: Array<{
    id: string;
    title: string;
    type: string;
    slug: string;
    href: string;
  }>;
  initialChangelog?: ChangelogItem[];
  initialBanner?: ChangelogBannerConfig;
}

export function HubLayoutClient({
  children,
  searchItems,
  initialChangelog,
  initialBanner,
}: HubLayoutClientProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const pathname = usePathname();

  // Exclude right floating panel on projects, portfolio & about, and contact
  const isExcluded =
    pathname.startsWith("/home/apps") ||
    pathname.startsWith("/home/about") ||
    pathname.startsWith("/home/contact");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("floating_sidebar_collapsed");
      if (stored === "true") {
        setSidebarCollapsed(true);
      }
    } catch {}
  }, []);

  // Keyboard shortcut listener to mount and toggle command palette on demand
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleToggleSidebar(collapsed: boolean) {
    setSidebarCollapsed(collapsed);
    try {
      localStorage.setItem("floating_sidebar_collapsed", String(collapsed));
    } catch {}
  }

  return (
    <div className="tokonoma-shell min-h-screen bg-[#E7E2D6] text-[#1A1A18] relative">
      {/* Bronze Vessel Desktop & Mobile Sidebar */}
      <Sidebar
        onSearchOpen={() => setSearchOpen(true)}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
      />

      {/* Global Command Palette (Lazy loaded on demand) */}
      {searchOpen && (
        <CommandMenu
          open={searchOpen}
          onOpenChange={setSearchOpen}
          items={searchItems}
        />
      )}

      {/* Main Content Area */}
      <main
        className={`flex flex-col min-h-screen w-full transition-[padding] duration-300 relative ${
          sidebarCollapsed ? "pl-0" : "lg:pl-56"
        }`}
      >
        <div className="w-full flex-1 flex justify-center pt-12 sm:pt-16 lg:pt-20 pb-16 px-5 sm:px-8 lg:px-12">
          <div className="w-full max-w-6xl flex flex-col xl:flex-row gap-14 xl:gap-16 items-start justify-center">
            {/* Primary Branch Content Stream */}
            <div
              className={`w-full min-w-0 ${
                isExcluded ? "max-w-5xl mx-auto" : "flex-1 max-w-3xl"
              }`}
            >
              {children}
            </div>

            {/* Secondary Stem Right Rail (Collapses below center content on mobile/tablet) */}
            {!isExcluded && (
              <aside className="w-full xl:w-[272px] shrink-0 xl:sticky xl:top-16 border-t xl:border-t-0 border-[#6E6658]/30 pt-10 xl:pt-0">
                <RightFloatingPanel
                  initialItems={initialChangelog}
                  initialBanner={initialBanner}
                />
              </aside>
            )}
          </div>
        </div>

        {/* Quiet Plaster Footer */}
        <footer className="w-full mt-auto bg-[#E7E2D6] text-[#5D5649] border-t border-[#6E6658]/30">
          <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <span className="font-editorial text-base text-[#1A1A18] font-normal">
                JeptahzRepo
              </span>
              <span className="text-[#B8B09F]" aria-hidden="true">
                /
              </span>
              <span className="tokonoma-caps text-[10px] text-[#5D5649]">
                Blog Archive
              </span>
            </div>
            <div className="tokonoma-caps text-[10px] text-[#5D5649]">
              Est. 2026
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
