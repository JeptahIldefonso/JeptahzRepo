"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

export function IntroHero() {
  return (
    <div className="relative min-h-screen flex flex-col justify-between bg-[#E7E2D6] text-[#1A1A18]">
      {/* Top Hairline Bar */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between px-6 sm:px-10 py-6 sm:py-8 border-b border-[#6E6658]/25">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 overflow-hidden border border-[#6E6658]/40 shrink-0 bg-[#2A2F28]">
            <Image
              src="/avatar.png"
              alt="JeptahzRepo"
              width={32}
              height={32}
              priority
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-editorial text-lg text-[#1A1A18] leading-tight">
              JeptahzRepo
            </span>
            <span className="tokonoma-caps text-[10px] text-[#5D5649] leading-tight">
              Archive
            </span>
          </div>
        </div>

        <Link
          href="/home"
          className="group inline-flex items-center gap-2 border border-[#6E6658]/50 hover:border-[#1A1A18] px-4 py-2 tokonoma-caps text-[10px] text-[#1A1A18] transition-colors"
        >
          <span>Visit Archive</span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[1.5] group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </header>

      {/* Centered Tokonoma Alcove */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-20 sm:py-28 text-center">
        <div className="w-full max-w-md space-y-10">
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal text-[#1A1A18] tracking-tight leading-[1.12]">
            Welcome to JeptahzRepo
          </h1>

          <div className="w-full border border-[#6E6658]/40 bg-[#DFD9CC] p-8 sm:p-10 flex flex-col items-center space-y-6">
            <div className="w-16 h-16 overflow-hidden border border-[#6E6658]/45 bg-[#2A2F28]">
              <Image
                src="/avatar.png"
                alt="JeptahzRepo"
                width={64}
                height={64}
                priority
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-1.5">
              <div className="font-editorial text-2xl sm:text-3xl text-[#1A1A18] font-normal leading-tight">
                JeptahzRepo
              </div>
              <div className="tokonoma-caps text-[10px] text-[#5D5649]">
                Personal Archive &amp; Devlogs
              </div>
            </div>

            <Link
              href="/home"
              className="group inline-flex w-full h-11 items-center justify-center gap-3 bg-[#2E6A8C] hover:bg-[#245773] border border-[#2E6A8C] text-[#E7E2D6] tokonoma-caps text-[11px] font-medium transition-colors"
            >
              <span>Enter Blog Archive</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.5] group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <p className="font-mono text-[11px] text-[#5D5649] tracking-wide">
              Notes &bull; Projects &bull; Courses &bull; Devlogs
            </p>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="w-full max-w-6xl mx-auto px-6 sm:px-10 py-6 border-t border-[#6E6658]/25 flex items-center justify-center gap-3 text-[#5D5649]">
        <span className="font-editorial text-sm text-[#1A1A18]">
          JeptahzRepo
        </span>
        <span className="text-[#B8B09F]" aria-hidden="true">/</span>
        <span className="tokonoma-caps text-[10px]">2026 Archive</span>
        <span className="text-[#B8B09F]" aria-hidden="true">/</span>
        <Link
          href="/admin"
          className="tokonoma-caps text-[10px] hover:text-[#1A1A18] transition-colors"
        >
          Studio
        </Link>
      </footer>
    </div>
  );
}
