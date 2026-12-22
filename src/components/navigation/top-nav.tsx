"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { NAVIGATION_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function TopNav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (menuOpen) {
      wasOpenRef.current = true;
      const sheet = sheetRef.current;
      const focusables = sheet?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      focusables?.[0]?.focus();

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
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 sm:px-8 lg:px-12 py-3.5 md:py-4">
        {/* Left: Folded-Disc Emblem + Wordmark */}
        <Link
          href="/home/docs"
          className="group inline-flex items-center gap-2.5 justify-self-start focus-visible:outline-2 focus-visible:outline-[#1C1C1C]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 28 28"
            className="h-6 w-6 shrink-0"
          >
            <circle
              cx="14"
              cy="14"
              r="12"
              fill="#FBFAF6"
              stroke="#6A6A6A"
              strokeWidth="1.1"
            />
            <path
              d="M 5 19 C 11 9, 17 7, 23 11"
              fill="none"
              stroke="#1C1C1C"
              strokeWidth="1.35"
            />
            <path
              d="M 5 19 C 11 9, 17 7, 23 11 A 12 12 0 0 1 5 19 Z"
              fill="rgba(28, 28, 28, 0.14)"
            />
          </svg>
          <span className="font-editorial text-[20px] sm:text-[22px] italic font-normal tracking-tight text-[#1C1C1C] group-hover:text-[#4B473E] transition-colors leading-none">
            JeptahzRepo
          </span>
        </Link>

        {/* Center: Clean, High-Readability Navigation Links */}
        <nav
          aria-label="Primary archive navigation"
          className="hidden md:flex items-center justify-center gap-x-7 lg:gap-x-9"
        >
          {NAVIGATION_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.slug}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "font-editorial italic text-[16px] lg:text-[17px] leading-none py-1.5 whitespace-nowrap border-b-[1.5px] transition-colors",
                  isActive
                    ? "text-[#1C1C1C] font-medium border-[#1C1C1C]"
                    : "text-[#3E3A32] border-transparent hover:text-[#1C1C1C] hover:border-[#6A6A6A]/60"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Circular Arrow Action (Desktop/Tablet) + Menu Trigger (Mobile) */}
        <div className="flex items-center justify-self-end gap-2">
          <Link
            href="/"
            title="Welcome Gateway"
            aria-label="Welcome Gateway"
            className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#6A6A6A]/55 bg-[#FBFAF6] text-[#1C1C1C] hover:border-[#1C1C1C] hover:bg-[#E7E2D4] transition-colors"
          >
            <ArrowUpRight className="h-3.5 w-3.5 stroke-[1.5]" aria-hidden="true" />
          </Link>

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="crease-mobile-menu"
            className="md:hidden inline-flex items-center border border-[#6A6A6A]/55 bg-[#FBFAF6] px-3.5 py-1.5 crease-caps text-[10px] text-[#1C1C1C] hover:border-[#1C1C1C] transition-colors cursor-pointer"
          >
            <span>{menuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>
      </div>

      {/* Mobile Full-Width Cream Sheet (unfolds from top) */}
      {menuOpen && (
        <div
          id="crease-mobile-menu"
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-label="Archive navigation"
          className="md:hidden fixed inset-x-0 top-0 z-50 w-full bg-[#F2EFE6] border-b border-[#1C1C1C]/40 shadow-[0_24px_48px_-28px_rgba(28,28,28,0.55)]"
        >
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#6A6A6A]/35">
            <span className="font-editorial italic text-[18px] text-[#1C1C1C]">
              JeptahzRepo
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="border border-[#6A6A6A]/55 bg-[#FBFAF6] px-3.5 py-1.5 crease-caps text-[10px] text-[#1C1C1C] hover:border-[#1C1C1C] cursor-pointer"
            >
              Close
            </button>
          </div>

          <nav aria-label="Mobile archive navigation" className="px-5 py-3 divide-y divide-[#A8A8A8]/55">
            {NAVIGATION_ITEMS.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.slug}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between py-3.5 text-[#1C1C1C] transition-colors"
                >
                  <span
                    className={cn(
                      "font-editorial text-xl italic",
                      isActive ? "text-[#1C1C1C] font-medium underline underline-offset-4" : "text-[#3E3A32]"
                    )}
                  >
                    {item.label}
                  </span>
                  {isActive && (
                    <span className="crease-caps text-[9px] text-[#1C1C1C]">
                      Active
                    </span>
                  )}
                </Link>
              );
            })}

            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between py-3.5 text-[#3E3A32] hover:text-[#1C1C1C]"
            >
              <span className="font-editorial text-lg italic">Welcome Gateway</span>
              <ArrowUpRight className="h-4 w-4 stroke-[1.5]" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
