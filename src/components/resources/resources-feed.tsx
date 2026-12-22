"use client";

import React, { useState, useMemo, useRef, useEffect, useDeferredValue } from "react";
import { Search, X, Link2, ExternalLink, Pin, Globe, Loader2 } from "lucide-react";
import { EntryType } from "@/db/data-provider";
import { formatDate } from "@/lib/utils";

interface ResourcesFeedProps {
  initialEntries: EntryType[];
}

export function ResourcesFeed({ initialEntries }: ResourcesFeedProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const deferredQuery = useDeferredValue(searchQuery);
  const isPending = searchQuery !== deferredQuery;

  const [selectedTag, setSelectedTag] = useState<string>("all");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    initialEntries.forEach((entry) => {
      entry.tags?.forEach((tag) => set.add(tag));
    });
    return Array.from(set);
  }, [initialEntries]);

  const filteredEntries = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();

    return initialEntries.filter((entry) => {
      if (selectedTag !== "all") {
        const hasTag = entry.tags?.some(
          (t) => t.toLowerCase() === selectedTag.toLowerCase()
        );
        if (!hasTag) return false;
      }

      if (!q) return true;

      const titleMatch = entry.title?.toLowerCase().includes(q);
      const summaryMatch = entry.summary?.toLowerCase().includes(q);
      const contentMatch = entry.content?.toLowerCase().includes(q);
      const urlMatch = entry.external_url?.toLowerCase().includes(q);
      const tagsMatch = entry.tags?.some((t) => t.toLowerCase().includes(q));

      return titleMatch || summaryMatch || contentMatch || urlMatch || tagsMatch;
    });
  }, [initialEntries, deferredQuery, selectedTag]);

  const sortedEntries = useMemo(() => {
    return [...filteredEntries].sort((a, b) => {
      if (a.is_pinned && !b.is_pinned) return -1;
      if (!a.is_pinned && b.is_pinned) return 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [filteredEntries]);

  const getHostname = (url?: string | null) => {
    if (!url) return null;
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./, "");
    } catch {
      return url.replace(/^https?:\/\//, "").split("/")[0];
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#6A6A6A]/30">
        <div className="relative w-full sm:w-64 md:w-72 shrink-0">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#5C574C]">
            {isPending ? (
              <Loader2 className="w-3.5 h-3.5 stroke-[1.5] animate-spin text-[#1C1C1C]" />
            ) : (
              <Search className="w-3.5 h-3.5 stroke-[1.5]" />
            )}
          </div>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search links..."
            className="crease-capsule w-full pl-9 pr-9 py-2 bg-[#FBFAF6] border border-[#6A6A6A]/45 focus:border-[#1C1C1C] text-xs font-mono text-[#242320] placeholder:text-[#5C574C] focus:outline-none transition-colors"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-[#5C574C] hover:text-[#242320] transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none">
              <kbd className="hidden sm:inline-block font-mono text-[9px] text-[#5C574C] border border-[#6A6A6A]/30 px-1.5 py-0.5">
                /
              </kbd>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center sm:justify-end gap-1.5 text-xs font-mono">
          <button
            type="button"
            onClick={() => setSelectedTag("all")}
            className={`crease-capsule px-2.5 py-1 border transition-colors cursor-pointer ${
              selectedTag === "all"
                ? "bg-[#1C1C1C] text-[#F2EFE6] border-[#1C1C1C]"
                : "bg-transparent border-[#6A6A6A]/35 text-[#4B473E] hover:border-[#242320] hover:text-[#242320]"
            }`}
          >
            All ({initialEntries.length})
          </button>

          {allTags.map((tag) => (
            <button
              type="button"
              key={tag}
              onClick={() => setSelectedTag(selectedTag === tag ? "all" : tag)}
              className={`crease-capsule px-2.5 py-1 border transition-colors cursor-pointer ${
                selectedTag === tag
                  ? "bg-[#1C1C1C] text-[#F2EFE6] border-[#1C1C1C]"
                  : "bg-transparent border-[#6A6A6A]/35 text-[#4B473E] hover:border-[#242320] hover:text-[#242320]"
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {sortedEntries.length === 0 ? (
        <div className="crease-plate border-dashed p-12 text-center space-y-3">
          <div className="flex justify-center text-[#6A6A6A]">
            <Link2 className="w-7 h-7 stroke-[1.25]" />
          </div>
          <h3 className="font-editorial text-xl text-[#242320]">No links found</h3>
          <p className="text-xs font-mono text-[#5C574C] max-w-sm mx-auto">
            {searchQuery
              ? `No bookmarks match "${searchQuery}". Try searching another keyword.`
              : "There are currently no external links listed."}
          </p>
          {(searchQuery || selectedTag !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedTag("all");
              }}
              className="crease-capsule mt-2 px-4 py-2 bg-[#1C1C1C] text-[#F2EFE6] crease-caps text-[10px] hover:bg-[#3A3A3A] transition-colors cursor-pointer"
            >
              Show All Links
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {sortedEntries.map((entry) => {
            const hostname = getHostname(entry.external_url);

            return (
              <article
                key={entry.id}
                id={`entry-${entry.slug}`}
                className={`crease-plate relative p-6 sm:p-8 space-y-4 transition-colors scroll-mt-28 ${
                  entry.is_pinned
                    ? "border-[#6A6A6A]"
                    : "hover:border-[#6A6A6A]"
                }`}
              >
                <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                  <div className="flex items-center space-x-2.5">
                    {entry.is_pinned ? (
                      <span className="crease-capsule inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#1C1C1C] text-[#F2EFE6] font-mono text-[10px] uppercase tracking-[0.14em]">
                        <Pin className="w-2.5 h-2.5 stroke-[1.5] rotate-45" />
                        <span>Pinned</span>
                      </span>
                    ) : (
                      <span className="crease-capsule border border-[#A8A8A8] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C574C]">
                        Link
                      </span>
                    )}
                    <time className="font-mono text-[11px] text-[#5C574C]">
                      {formatDate(entry.created_at)}
                    </time>
                  </div>

                  {hostname && (
                    <div className="crease-capsule inline-flex items-center space-x-1.5 px-2.5 py-0.5 border border-[#6A6A6A]/30 text-[11px] font-mono text-[#5C574C]">
                      <Globe className="w-3 h-3 stroke-[1.5]" />
                      <span>{hostname}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h2 className="font-editorial text-2xl sm:text-3xl font-normal tracking-tight text-[#242320] leading-snug">
                    {entry.external_url ? (
                      <a
                        href={entry.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline underline-offset-4 decoration-[#6A6A6A]/60 inline-flex items-center gap-2 group"
                      >
                        <span>{entry.title}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#5C574C] group-hover:text-[#242320] transition-colors shrink-0" />
                      </a>
                    ) : (
                      entry.title
                    )}
                  </h2>

                  {(entry.summary || entry.content) && (
                    <p className="text-sm text-[#4B473E] leading-relaxed font-sans max-w-3xl">
                      {entry.summary || entry.content}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-[#A8A8A8]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {entry.tags && entry.tags.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {entry.tags.map((tag) => (
                        <button
                          type="button"
                          key={tag}
                          onClick={() =>
                            setSelectedTag(selectedTag === tag ? "all" : tag)
                          }
                          className={`font-mono text-[11px] transition-colors cursor-pointer ${
                            selectedTag === tag
                              ? "text-[#242320] underline underline-offset-2 font-medium"
                              : "text-[#5C574C] hover:text-[#242320]"
                          }`}
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div />
                  )}

                  {entry.external_url && (
                    <a
                      href={entry.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="crease-capsule inline-flex items-center gap-2 crease-caps text-[10px] px-4 py-2 border border-[#6A6A6A]/55 hover:border-[#242320] hover:bg-[#E7E2D4] text-[#242320] transition-colors self-start sm:self-auto"
                    >
                      <span>Visit Portal</span>
                      <ExternalLink className="w-3 h-3 stroke-[1.5]" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
