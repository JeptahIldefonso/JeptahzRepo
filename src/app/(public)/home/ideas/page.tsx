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
      <header className="pt-2 border-b border-[#6A6A6A]/40 pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="crease-caps text-[9px] text-[#5C574C]">
              Sheet 05 — Ideas &amp; Logs
            </span>
            <span className="crease-note text-[12px] text-[#5C574C]">
              Working notes
            </span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#242320] leading-tight">
            Ideas &amp; Logs
          </h1>
          <p className="text-sm text-[#4B473E] max-w-xl leading-relaxed">
            Raw thoughts, project concepts, architecture blueprints, and development logs.
          </p>
        </div>
        <div className="crease-capsule font-mono text-xs text-[#5C574C] border border-[#6A6A6A]/35 px-3 py-1.5 self-start sm:self-auto">
          {entries.length} {entries.length === 1 ? "LOG" : "LOGS"}
        </div>
      </header>

      {entries.length === 0 ? (
        <div className="crease-plate border-dashed p-12 text-center space-y-3">
          <Lightbulb className="w-7 h-7 stroke-[1.25] text-[#6A6A6A] mx-auto" />
          <h3 className="font-editorial text-xl text-[#242320]">No Ideas Logged</h3>
          <p className="text-xs font-mono text-[#5C574C] max-w-sm mx-auto">
            There are currently no raw entries in the idea vault.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {entries.map((entry) => (
            <article
              key={entry.id}
              id={`entry-${entry.slug}`}
              className="crease-plate p-6 sm:p-8 hover:border-[#6A6A6A] transition-colors space-y-4 scroll-mt-28"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                  <span className="crease-capsule border border-[#6A6A6A]/50 px-2.5 py-0.5 text-[#242320]">
                    Idea
                  </span>
                  {entry.metadata?.status && (
                    <span className="crease-capsule border border-[#A8A8A8] px-2.5 py-0.5 text-[#5C574C]">
                      {entry.metadata.status}
                    </span>
                  )}
                </div>
                <time className="font-mono text-[11px] text-[#5C574C]">
                  {formatDate(entry.created_at)}
                </time>
              </div>

              <h2 className="font-editorial text-2xl sm:text-3xl font-normal text-[#242320] leading-snug">
                {entry.title}
              </h2>

              {entry.summary && (
                <p className="text-sm text-[#4B473E] leading-relaxed">
                  {entry.summary}
                </p>
              )}

              {entry.content && (
                <div className="border-t border-[#A8A8A8]/70 pt-4 text-xs text-[#403C34] font-mono leading-relaxed bg-[#F2EFE6] border border-[#6A6A6A]/25 p-4 whitespace-pre-line">
                  {entry.content}
                </div>
              )}

              {entry.tags && entry.tags.length > 0 && (
                <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 font-mono text-[11px] text-[#5C574C]">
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
