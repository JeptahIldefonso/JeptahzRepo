"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { NAVIGATION_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function TopNav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  // Close sheet on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Escape key close, focus trap, and restore focus to trigger
  useEffect(() => {
    if (menuOpen) {
      wasOpenRef.current = true;
      const sheet = sheetRef.current;
      const focusables = sheet?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      const first = focusables?.[0];
      first?.focus();

      function onKeyDown(e: KeyboardEvent) {
        if (e.key === "Escape") {
          e.preventDefault();
          setMenuOpen(false);
          return;
        }
        if (e.key === "Tab" && sheet) {
          const items = Array.from(
            sheet.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          );
          if (items.length === 0) return;
          const firstEl = items[0];
          const lastEl = items[items.length - 1];
          const active = document.activeElement as HTMLElement | null;

          if (e.shiftKey) {
            if (active === firstEl || !sheet.contains(active)) {
              e.preventDefault();
              lastEl.focus();
            }
          } else {
            if (active === lastEl || !sheet.contains(active)) {
              e.preventDefault();
              firstEl.focus();
            }
          }
        }
      }

      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKeyDown);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", onKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F2EFE6]/95 backdrop-blur-[2px] border-b border-[#6A6A6A]/35">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 py-3.5 md:py-4">
        {/* Left Wordmark */}
        <Link
          href="/home"
          className="group flex items-center gap-3 shrink-0 focus-visible:outline-2 focus-visible:outline-[#1C1C1C]"
        >
          <span className="h-7 w-7 overflow-hidden border border-[#6A6A6A]/45 bg-[#1C1C1C] shrink-0">
            <Image
              src="/avatar.png"
              alt="JeptahzRepo"
              width={28}
              height={28}
              className="h-full w-full object-cover"
              priority
            />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-editorial text-[20px] sm:text-[22px] font-normal tracking-tight text-[#242320] group-hover:text-[#5C574C] transition-colors">
              JeptahzRepo
            </span>
            <span className="crease-caps mt-1 text-[8.5px] text-[#5C574C]">
              Blog Archive
            </span>
          </span>
        </Link>

        {/* Desktop & Tablet Horizontal Arc Navigation (exact 5 destinations) */}
        <nav
          aria-label="Primary archive navigation"
          className="hidden md:flex flex-wrap items-center justify-end gap-x-5 lg:gap-x-7 gap-y-2"
        >
          {NAVIGATION_ITEMS.map((item, idx) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/home" && pathname.startsWith(item.href));
            const plateNum = String(idx + 1).padStart(2, "0");

            return (
              <Link
                key={item.slug}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group relative inline-flex items-baseline gap-1.5 pb-1.5 whitespace-nowrap transition-colors",
                  isActive
                    ? "text-[#1C1C1C]"
                    : "text-[#5C574C] hover:text-[#242320]"
                )}
              >
                <span className="font-mono text-[9px] tracking-[0.12em] text-[#6A6A6A]">
                  {plateNum}
                </span>
                <span
                  className={cn(
                    "font-editorial text-[15px] lg:text-[16px] leading-none transition-colors",
                    isActive ? "italic font-normal text-[#1C1C1C]" : "italic font-normal"
                  )}
                >
                  {item.label}
                </span>

                {/* Active charcoal compass arc / ridge marker */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute -bottom-0.5 inset-x-0 flex justify-center transition-opacity",
                    isActive ? "opacity-100" : "opacity-0 group-hover:opacity-45"
                  )}
                >
                  <svg
                    viewBox="0 0 64 8"
                    className="h-2 w-full"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M 1 6.5 Q 32 0.5 63 6.5"
                      fill="none"
                      stroke="#1C1C1C"
                      strokeWidth="1.4"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Mobile Index Sheet Trigger */}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="crease-mobile-index"
          className="md:hidden inline-flex items-center gap-2 border border-[#6A6A6A]/55 bg-[#FBFAF6] px-3.5 py-1.5 crease-caps text-[10px] text-[#242320] hover:border-[#1C1C1C] transition-colors cursor-pointer"
        >
          <span>{menuOpen ? "Close" : "Index"}</span>
        </button>
      </div>

      {/* Sweeping single compass arc along the bottom edge of the header */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 18"
        preserveAspectRatio="none"
        className="pointer-events-none block h-3 w-full -mb-px"
      >
        <path
          d="M 0 14 Q 600 1 1200 14"
          fill="none"
          stroke="#6A6A6A"
          strokeWidth="1"
          strokeOpacity="0.45"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Mobile Full-Width Cream Sheet (unfolds from top — NOT a sidebar drawer) */}
      {menuOpen && (
        <div
          id="crease-mobile-index"
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-label="Archive navigation index"
          className="md:hidden fixed inset-x-0 top-0 z-50 w-full bg-[#F2EFE6] border-b border-[#1C1C1C]/40 shadow-[0_24px_48px_-28px_rgba(28,28,28,0.55)]"
        >
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#6A6A6A]/35">
            <span className="crease-note text-[14px] text-[#242320]">
              Index — Sheet 01–05
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="border border-[#6A6A6A]/55 bg-[#FBFAF6] px-3.5 py-1.5 crease-caps text-[10px] text-[#242320] hover:border-[#1C1C1C] cursor-pointer"
            >
              Close
            </button>
          </div>

          <nav aria-label="Mobile archive navigation" className="px-5 py-4 divide-y divide-[#A8A8A8]/55">
            {NAVIGATION_ITEMS.map((item, idx) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/home" && pathname.startsWith(item.href));
              const plateNum = String(idx + 1).padStart(2, "0");

              return (
                <Link
                  key={item.slug}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-baseline justify-between py-3.5 text-[#242320] hover:text-[#1C1C1C] transition-colors"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-[10px] tracking-[0.14em] text-[#5C574C]">
                      {plateNum}
                    </span>
                    <span
                      className={cn(
                        "font-editorial text-xl italic font-normal",
                        isActive ? "text-[#1C1C1C]" : "text-[#4B473E]"
                      )}
                    >
                      {item.label}
                    </span>
                  </span>
                  {isActive && (
                    <span className="crease-caps text-[9px] text-[#1C1C1C]">
                      Active
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
