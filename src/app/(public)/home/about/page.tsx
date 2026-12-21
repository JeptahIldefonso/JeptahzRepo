import React from "react";
import Link from "next/link";
import {
  Globe,
  ExternalLink,
  ArrowUpRight,
  FolderGit2,
  BookOpen,
  GraduationCap,
  Lightbulb,
  Github,
  Mail,
  Pin,
} from "lucide-react";
import { getPublicSiteSettings } from "@/db/data-provider";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Jeptah Ildefonso, the JeptahzRepo archive philosophy, and open-source systems engineering.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AboutPage() {
  const settings = await getPublicSiteSettings();
  const portfolioUrl = "https://jeptahportfolio.vercel.app/";
  const githubUrl = settings.social_links?.github || "https://github.com/JeptahIldefonso";

  return (
    <div className="w-full space-y-12 pb-12">
      <header className="pt-2 border-b border-[#6E6658]/35 pb-8 space-y-2.5">
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#1A1A18] leading-tight">
          Portfolio &amp; About
        </h1>
        <p className="text-sm text-[#4A443A] max-w-xl leading-relaxed">
          Personal portfolio and developer profile.
        </p>
      </header>

      {/* Pinned Portfolio Reference */}
      <section>
        <a
          href={portfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group block border border-[#6E6658] bg-[#DFD9CC] hover:bg-[#D6CFC0] p-7 sm:p-9 space-y-5 transition-colors cursor-pointer"
          aria-label="Visit Jeptah's developer portfolio at jeptahportfolio.vercel.app"
        >
          <div className="flex items-center justify-between flex-wrap gap-2 pb-4 border-b border-[#6E6658]/30">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#2A2F28] text-[#E7E2D6] font-mono text-[10px] uppercase tracking-[0.14em]">
              <Pin className="w-3 h-3 stroke-[1.5] rotate-45" />
              <span>Pinned</span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#6E6658]/40 text-[#1A1A18] font-mono text-xs">
              <Globe className="w-3.5 h-3.5 text-[#5D5649] stroke-[1.5]" />
              <span>jeptahportfolio.vercel.app</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-editorial text-2xl sm:text-3xl font-normal text-[#1A1A18] flex items-center justify-between gap-4">
              <span>Jeptah Ashley Ildefonso — Portfolio</span>
              <ArrowUpRight className="w-5 h-5 text-[#5D5649] group-hover:text-[#1A1A18] transition-colors shrink-0 stroke-[1.5]" />
            </div>
            <p className="text-sm text-[#4A443A] leading-relaxed font-sans">
              Projects, writing, work history, and software engineering experiments.
            </p>
          </div>

          <div className="pt-4 border-t border-[#6E6658]/30 flex items-center justify-end">
            <span className="tokonoma-caps text-[10px] text-[#1A1A18] inline-flex items-center gap-2 border border-[#6E6658]/55 px-4 py-2 group-hover:border-[#2E6A8C] group-hover:text-[#2E6A8C] transition-colors">
              <span>Open portfolio</span>
              <ExternalLink className="w-3 h-3 stroke-[1.5]" />
            </span>
          </div>
        </a>
      </section>

      {/* About Section */}
      <section className="border-t border-[#6E6658]/35 pt-10 space-y-6">
        <div className="space-y-4 max-w-2xl">
          <h2 className="tokonoma-caps text-[11px] text-[#5D5649]">
            About Jeptah &amp; The Repository
          </h2>
          <p className="text-sm sm:text-base text-[#3E3930] leading-relaxed">
            Hey, I&apos;m <strong className="text-[#1A1A18] font-medium">Jeptah Ashley Ildefonso</strong> — a Computer Science student and software developer.
            I build practical applications, study system architecture, and document everything I learn along the way.
          </p>
          <p className="text-sm sm:text-base text-[#3E3930] leading-relaxed">
            <span className="font-editorial text-lg text-[#1A1A18]">JeptahzRepo</span> is my open intellectual vault and personal knowledge repository.
            While my main portfolio showcases featured applications, this archive serves as the in-depth companion where all notes,
            source repositories, course materials, and technical dev logs are organized for public access.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="border border-[#6E6658]/35 bg-[#DFD9CC] p-5 space-y-2">
            <div className="flex items-center space-x-2 text-[#1A1A18] text-xs font-mono uppercase tracking-wider">
              <FolderGit2 className="w-4 h-4 text-[#6E6658] stroke-[1.5]" />
              <span>Projects &amp; Showcases</span>
            </div>
            <p className="text-xs text-[#4A443A] leading-relaxed">
              Software builds, desktop tools, and web applications with source repositories and screenshots.
            </p>
          </div>

          <div className="border border-[#6E6658]/35 bg-[#DFD9CC] p-5 space-y-2">
            <div className="flex items-center space-x-2 text-[#1A1A18] text-xs font-mono uppercase tracking-wider">
              <BookOpen className="w-4 h-4 text-[#6E6658] stroke-[1.5]" />
              <span>Notes &amp; Docs</span>
            </div>
            <p className="text-xs text-[#4A443A] leading-relaxed">
              Technical guides, algorithm breakdowns, systems architecture, and web development documentation.
            </p>
          </div>

          <div className="border border-[#6E6658]/35 bg-[#DFD9CC] p-5 space-y-2">
            <div className="flex items-center space-x-2 text-[#1A1A18] text-xs font-mono uppercase tracking-wider">
              <GraduationCap className="w-4 h-4 text-[#6E6658] stroke-[1.5]" />
              <span>Course Archives</span>
            </div>
            <p className="text-xs text-[#4A443A] leading-relaxed">
              Structured course notes, lecture summaries, and academic roadmaps from computer science subjects.
            </p>
          </div>

          <div className="border border-[#6E6658]/35 bg-[#DFD9CC] p-5 space-y-2">
            <div className="flex items-center space-x-2 text-[#1A1A18] text-xs font-mono uppercase tracking-wider">
              <Lightbulb className="w-4 h-4 text-[#6E6658] stroke-[1.5]" />
              <span>Ideas &amp; Dev Logs</span>
            </div>
            <p className="text-xs text-[#4A443A] leading-relaxed">
              Technical musings, system designs, architectural thoughts, and development journals.
            </p>
          </div>
        </div>
      </section>

      {/* Public Verified Channels */}
      <section className="border-t border-[#6E6658]/35 pt-10 space-y-5">
        <h2 className="tokonoma-caps text-[11px] text-[#5D5649]">
          Public Channels
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a
            href={portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-[#6E6658]/35 bg-[#DFD9CC] p-5 hover:border-[#1A1A18] transition-colors flex items-center justify-between group"
          >
            <div className="flex items-center space-x-3">
              <Globe className="w-4 h-4 text-[#6E6658] group-hover:text-[#1A1A18] stroke-[1.5]" />
              <div>
                <div className="font-mono text-xs text-[#1A1A18]">Official Portfolio</div>
                <div className="text-[11px] text-[#5D5649] font-mono truncate max-w-[190px]">
                  jeptahportfolio.vercel.app
                </div>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-[#5D5649] group-hover:text-[#1A1A18] stroke-[1.5]" />
          </a>

          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-[#6E6658]/35 bg-[#DFD9CC] p-5 hover:border-[#1A1A18] transition-colors flex items-center justify-between group"
          >
            <div className="flex items-center space-x-3">
              <Github className="w-4 h-4 text-[#6E6658] group-hover:text-[#1A1A18] stroke-[1.5]" />
              <div>
                <div className="font-mono text-xs text-[#1A1A18]">GitHub Profile</div>
                <div className="text-[11px] text-[#5D5649] font-mono truncate max-w-[190px]">
                  github.com/JeptahIldefonso
                </div>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-[#5D5649] group-hover:text-[#1A1A18] stroke-[1.5]" />
          </a>
        </div>

        <div className="pt-2">
          <Link
            href="/home/contact"
            className="inline-flex items-center space-x-2 text-xs font-mono text-[#4A443A] hover:text-[#2E6A8C] transition-colors"
          >
            <Mail className="w-3.5 h-3.5 stroke-[1.5]" />
            <span>Looking to get in touch? Visit the Contact page →</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
