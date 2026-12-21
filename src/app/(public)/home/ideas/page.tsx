import React from "react";
import { Lightbulb } from "lucide-react";
import { getPublicEntries } from "@/db/data-provider";
import { formatDate } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ideas & Devlogs",
  description:
    "Raw project concepts, engineering ideas, and software development progress logs.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function IdeasPage() {
  const entries = await getPublicEntries({ topicSlug: "ideas" });

  return (
    <div className="space-y-10 pb-12">
      <header className="pt-2 border-b border-[#6E6658]/35 pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2.5">
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#1A1A18] leading-tight">
            Ideas &amp; Logs
          </h1>
          <p className="text-sm text-[#4A443A] max-w-xl leading-relaxed">
            Raw thoughts, project concepts, architecture blueprints, and development logs.
          </p>
        </div>
        <div className="font-mono text-xs text-[#5D5649] border border-[#6E6658]/35 px-3 py-1.5 self-start sm:self-auto">
          {entries.length} {entries.length === 1 ? "LOG" : "LOGS"}
        </div>
      </header>

      {entries.length === 0 ? (
        <div className="border border-dashed border-[#6E6658]/40 bg-[#DFD9CC] p-12 text-center space-y-3">
          <Lightbulb className="w-7 h-7 stroke-[1.25] text-[#6E6658] mx-auto" />
          <h3 className="font-editorial text-xl text-[#1A1A18]">No Ideas Logged</h3>
          <p className="text-xs font-mono text-[#5D5649] max-w-sm mx-auto">
            There are currently no raw entries in the idea vault.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {entries.map((entry) => (
            <article
              key={entry.id}
              className="border border-[#6E6658]/35 bg-[#DFD9CC] p-6 sm:p-8 hover:border-[#6E6658] transition-colors space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                  <span className="border border-[#6E6658]/50 px-2 py-0.5 text-[#1A1A18]">
                    Idea
                  </span>
                  {entry.metadata?.status && (
                    <span className="border border-[#B8B09F] px-2 py-0.5 text-[#5D5649]">
                      {entry.metadata.status}
                    </span>
                  )}
                </div>
                <time className="font-mono text-[11px] text-[#5D5649]">
                  {formatDate(entry.created_at)}
                </time>
              </div>

              <h2 className="font-editorial text-2xl sm:text-3xl font-normal text-[#1A1A18] leading-snug">
                {entry.title}
              </h2>

              {entry.summary && (
                <p className="text-sm text-[#4A443A] leading-relaxed">
                  {entry.summary}
                </p>
              )}

              {entry.content && (
                <div className="border-t border-[#B8B09F]/70 pt-4 text-xs text-[#3E3930] font-mono leading-relaxed bg-[#E7E2D6] border border-[#6E6658]/25 p-4 whitespace-pre-line">
                  {entry.content}
                </div>
              )}

              {entry.tags && entry.tags.length > 0 && (
                <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 font-mono text-[11px] text-[#5D5649]">
                  {entry.tags.map((tag) => (
                    <span key={tag}>#{tag}</span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
