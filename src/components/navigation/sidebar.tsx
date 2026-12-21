"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Search,
  Lock,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { NAVIGATION_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface SidebarProps {
  onSearchOpen?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: (collapsed: boolean) => void;
}

export function Sidebar({
  onSearchOpen,
  isCollapsed: propIsCollapsed,
  onToggleCollapse,
}: SidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [localCollapsed, setLocalCollapsed] = useState(false);

  const isCollapsed =
    propIsCollapsed !== undefined ? propIsCollapsed : localCollapsed;

  // Load collapse state from localStorage if uncontrolled
  useEffect(() => {
    if (propIsCollapsed === undefined) {
      try {
        const stored = localStorage.getItem("sidebar_collapsed");
        if (stored === "true") {
          setLocalCollapsed(true);
        }
      } catch {}
    }
  }, [propIsCollapsed]);

  function toggleCollapse(collapsed: boolean) {
    if (onToggleCollapse) {
      onToggleCollapse(collapsed);
    } else {
      setLocalCollapsed(collapsed);
      try {
        localStorage.setItem("sidebar_collapsed", String(collapsed));
      } catch {}
    }
  }

  const renderNav = (isDesktop = false) => (
    <div className="flex h-full flex-col justify-between p-6 select-none bg-[#2A2F28] text-[#E7E2D6]">
      <div>
        {/* Brand & Masthead */}
        <div className="flex items-start justify-between pb-6 border-b border-[#B8B09F]/20">
          <Link
            href="/home"
            className="group block"
            onClick={() => setMobileOpen(false)}
          >
            <div className="font-editorial text-[24px] font-normal tracking-tight text-[#E7E2D6] group-hover:text-[#D6CFC0] transition-colors leading-none">
              JeptahzRepo
            </div>
            <div className="tokonoma-caps text-[10px] text-[#B8B09F] mt-2">
              Blog Archive
            </div>
          </Link>

          {isDesktop ? (
            <button
              type="button"
              onClick={() => toggleCollapse(true)}
              className="p-1.5 text-[#B8B09F] hover:text-[#E7E2D6] border border-transparent hover:border-[#B8B09F]/30 transition-colors cursor-pointer"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4 stroke-[1.5]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-1.5 text-[#B8B09F] hover:text-[#E7E2D6] border border-[#B8B09F]/30 transition-colors cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4 stroke-[1.5]" />
            </button>
          )}
        </div>

        {/* Quick Search Trigger */}
        {onSearchOpen && (
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onSearchOpen();
            }}
            className="mt-5 flex w-full items-center justify-between border border-[#B8B09F]/28 bg-[#222620] hover:border-[#E7E2D6]/60 px-3 py-2 text-[12px] text-[#C5BEB0] hover:text-[#E7E2D6] transition-colors cursor-pointer"
          >
            <div className="flex items-center space-x-2">
              <Search className="h-3.5 w-3.5 stroke-[1.5] text-[#B8B09F]" />
              <span className="font-sans tracking-wide">Search</span>
            </div>
            <kbd className="font-mono text-[9px] border border-[#B8B09F]/30 px-1.5 py-0.5 text-[#B8B09F]">
              ⌘K
            </kbd>
          </button>
        )}

        {/* Vessel Navigation List */}
        <nav className="mt-7 space-y-1" aria-label="Archive navigation">
          {NAVIGATION_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/home" && pathname.startsWith(item.href));
            const hasChevron = ["apps", "docs", "courses", "resources"].includes(item.slug);

            return (
              <Link
                key={item.slug}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group flex items-center justify-between py-2.5 text-[12px] tokonoma-caps transition-colors cursor-pointer border-b border-transparent",
                  isActive
                    ? "text-[#E7E2D6] font-medium"
                    : "text-[#C5BEB0] hover:text-[#E7E2D6]"
                )}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "w-1.5 h-1.5 shrink-0 transition-colors",
                      isActive
                        ? "bg-[#2E6A8C]"
                        : "bg-transparent group-hover:bg-[#B8B09F]/40"
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {hasChevron && (
                  <ChevronRight
                    className={cn(
                      "w-3 h-3 transition-colors stroke-[1.5] shrink-0",
                      isActive
                        ? "text-[#E7E2D6]"
                        : "text-[#B8B09F]/50 group-hover:text-[#E7E2D6]/80"
                    )}
                  />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Discreet Admin Touchpoint */}
      <div className="pt-5 border-t border-[#B8B09F]/20 mt-auto flex items-center justify-between gap-2">
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-7 h-7 overflow-hidden border border-[#B8B09F]/35 shrink-0 bg-[#222620]">
            <Image
              src="/avatar.png"
              alt="JeptahzRepo"
              width={28}
              height={28}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col text-left min-w-0">
            <span className="font-editorial text-[14px] text-[#E7E2D6] leading-tight truncate">
              JeptahzRepo
            </span>
            <span className="text-[11px] text-[#B8B09F] font-mono leading-tight truncate">
              @websiteBlog
            </span>
          </div>
        </div>

        <Link
          href="/admin"
          className="p-1.5 text-[#B8B09F] hover:text-[#E7E2D6] border border-transparent hover:border-[#B8B09F]/30 transition-colors cursor-pointer shrink-0"
          title="Admin Management"
          aria-label="Admin Management"
          onClick={() => setMobileOpen(false)}
        >
          <Lock className="w-3.5 h-3.5 stroke-[1.5]" />
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Header */}
      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between border-b border-[#B8B09F]/25 bg-[#2A2F28] px-4 py-3 text-[#E7E2D6]">
        <Link href="/home" className="flex items-center space-x-2">
          <span className="font-editorial text-xl text-[#E7E2D6] font-normal tracking-tight">
            JeptahzRepo
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {onSearchOpen && (
            <button
              type="button"
              onClick={onSearchOpen}
              className="p-1.5 border border-[#B8B09F]/30 text-[#E7E2D6] hover:border-[#E7E2D6]/60 cursor-pointer"
              aria-label="Search archive"
            >
              <Search className="h-4 w-4 stroke-[1.5]" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-1.5 border border-[#B8B09F]/30 text-[#E7E2D6] hover:border-[#E7E2D6]/60 cursor-pointer"
            aria-label="Toggle Navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-4 w-4 stroke-[1.5]" />
            ) : (
              <Menu className="h-4 w-4 stroke-[1.5]" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Off-Canvas Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#1A1A18]/55"
          onClick={() => setMobileOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-y-0 left-0 w-64 bg-[#2A2F28] border-r border-[#B8B09F]/25 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            {renderNav(false)}
          </div>
        </div>
      )}

      {/* Desktop Side Panel Tab Trigger (Visible when collapsed) */}
      {isCollapsed && (
        <button
          type="button"
          onClick={() => toggleCollapse(false)}
          className="hidden lg:flex fixed left-5 top-5 z-40 items-center space-x-2 px-3 py-2 border border-[#B8B09F]/35 bg-[#2A2F28] tokonoma-caps text-[10px] text-[#E7E2D6] hover:border-[#E7E2D6]/70 transition-colors cursor-pointer"
          title="Open Side Panel Menu"
          aria-label="Open Side Panel Menu"
        >
          <PanelLeftOpen className="w-3.5 h-3.5 stroke-[1.5]" />
          <span>Menu</span>
        </button>
      )}

      {/* Desktop Bronze Vessel Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex fixed left-0 top-0 bottom-0 w-56 flex-col bg-[#2A2F28] border-r border-[#B8B09F]/20 z-40 transition-transform duration-300",
          isCollapsed
            ? "-translate-x-full pointer-events-none"
            : "translate-x-0"
        )}
      >
        {renderNav(true)}
      </aside>
    </>
  );
}
