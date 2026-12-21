"use client";

import React, { useState, useMemo, useRef, useEffect, useDeferredValue } from "react";
import { Search, X, Hash, GraduationCap, Filter, Loader2 } from "lucide-react";
import { EntryType } from "@/db/data-provider";
import { CourseGuideCard } from "@/components/courses/course-guide-card";

interface CoursesFeedProps {
  initialEntries: EntryType[];
}

export function CoursesFeed({ initialEntries }: CoursesFeedProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const deferredQuery = useDeferredValue(searchQuery);
  const isPending = searchQuery !== deferredQuery;

  const [selectedTag, setSelectedTag] = useState<string | null>(null);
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
      entry.tags?.forEach((tag) => set.add(tag.replace(/^#/, "")));
    });
    return Array.from(set);
  }, [initialEntries]);

  const sortedAndFiltered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();

    const filtered = initialEntries.filter((entry) => {
      if (selectedTag) {
        const hasTag = entry.tags?.some(
          (t) => t.replace(/^#/, "").toLowerCase() === selectedTag.toLowerCase()
        );
        if (!hasTag) return false;
      }

      if (!q) return true;

      const titleMatch = entry.title.toLowerCase().includes(q);
      const summaryMatch = (entry.summary || "").toLowerCase().includes(q);
      const contentMatch = (entry.content || "").toLowerCase().includes(q);
      const tagMatch = entry.tags?.some((t) => t.toLowerCase().includes(q));

      return titleMatch || summaryMatch || contentMatch || tagMatch;
    });

    return [...filtered].sort((a, b) => {
      if (a.is_pinned && !b.is_pinned) return -1;
      if (!a.is_pinned && b.is_pinned) return 1;
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return dateB - dateA;
    });
  }, [initialEntries, deferredQuery, selectedTag]);

  return (
    <div className="w-full space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#6E6658]/28">
        <div className="relative w-full sm:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#5D5649]">
            {isPending ? (
              <Loader2 className="w-3.5 h-3.5 stroke-[1.5] animate-spin text-[#2E6A8C]" />
            ) : (
              <Search className="w-3.5 h-3.5 stroke-[1.5]" />
            )}
          </div>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search courses, codes..."
            className="w-full pl-9 pr-8 py-2 bg-[#DFD9CC] border border-[#6E6658]/40 focus:border-[#2E6A8C] text-xs font-mono text-[#1A1A18] placeholder:text-[#5D5649] focus:outline-none transition-colors"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-[#5D5649] hover:text-[#1A1A18] transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none">
              <kbd className="hidden sm:inline-block font-mono text-[9px] text-[#5D5649] border border-[#6E6658]/30 px-1.5 py-0.5">
                /
              </kbd>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2 font-mono text-xs">
          {selectedTag ? (
            <div className="flex items-center space-x-1.5 bg-[#2A2F28] text-[#E7E2D6] px-2.5 py-1">
              <Hash className="w-3 h-3 text-[#B8B09F]" />
              <span>#{selectedTag}</span>
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className="text-[#B8B09F] hover:text-[#E7E2D6] ml-1 cursor-pointer"
                title="Clear tag filter"
                aria-label="Clear tag filter"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <span className="tokonoma-caps text-[10px] text-[#5D5649]">
              {sortedAndFiltered.length} {sortedAndFiltered.length === 1 ? "Curriculum" : "Curricula"}
            </span>
          )}
        </div>
      </div>

      {allTags.length > 0 && (
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs font-mono">
          <span className="tokonoma-caps text-[10px] text-[#5D5649] flex items-center gap-1 shrink-0 mr-1">
            <Filter className="w-3 h-3 stroke-[1.5]" />
            <span>Topics</span>
          </span>
          <button
            type="button"
            onClick={() => setSelectedTag(null)}
            className={`px-2.5 py-1 text-[11px] border transition-colors shrink-0 cursor-pointer ${
              selectedTag === null
                ? "bg-[#2A2F28] text-[#E7E2D6] border-[#2A2F28]"
                : "bg-transparent border-[#6E6658]/35 text-[#4A443A] hover:border-[#1A1A18] hover:text-[#1A1A18]"
            }`}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              type="button"
              key={tag}
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              className={`px-2.5 py-1 text-[11px] border transition-colors shrink-0 cursor-pointer ${
                selectedTag === tag
                  ? "bg-[#2A2F28] text-[#E7E2D6] border-[#2A2F28]"
                  : "bg-transparent border-[#6E6658]/35 text-[#4A443A] hover:border-[#1A1A18] hover:text-[#1A1A18]"
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {sortedAndFiltered.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-[#6E6658]/40 bg-[#DFD9CC] space-y-3">
          <GraduationCap className="w-7 h-7 text-[#6E6658] mx-auto stroke-[1.25]" />
          <div className="space-y-1">
            <h3 className="font-editorial text-xl text-[#1A1A18]">No Course Curricula Found</h3>
            <p className="text-xs font-mono text-[#5D5649] max-w-sm mx-auto">
              {searchQuery || selectedTag
                ? "No course modules match your search criteria. Try a different term or topic filter."
                : "There are currently no course syllabi in the repository."}
            </p>
          </div>
          {(searchQuery || selectedTag) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedTag(null);
              }}
              className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#2A2F28] text-[#E7E2D6] tokonoma-caps text-[10px] hover:bg-[#1A1A18] transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {sortedAndFiltered.map((entry) => (
            <CourseGuideCard
              key={entry.id}
              entry={entry}
              onTagClick={(tag) => setSelectedTag(tag)}
              activeTag={selectedTag}
            />
          ))}
        </div>
      )}
    </div>
  );
}
