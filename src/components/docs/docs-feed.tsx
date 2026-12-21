"use client";

import React, { useState, useMemo, useRef, useEffect, useDeferredValue } from "react";
import { Search, X, Hash, Loader2, RefreshCw } from "lucide-react";
import { EntryType } from "@/db/data-provider";
import { FeedPostCard } from "@/components/docs/feed-post-card";

interface DocsFeedProps {
  initialEntries: EntryType[];
}

export function DocsFeed({ initialEntries }: DocsFeedProps) {
  const [entries, setEntries] = useState(initialEntries);
  const [isSyncing, setIsSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const deferredQuery = useDeferredValue(searchQuery);
  const isPending = searchQuery !== deferredQuery;

  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEntries(initialEntries);
  }, [initialEntries]);

  const handleSyncFeed = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch(`/api/entries?topic=docs&t=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        const synced = Array.isArray(data.data)
          ? data.data
          : Array.isArray(data.entries)
          ? data.entries
          : null;
        if (synced) {
          setEntries(synced);
        }
      }
    } catch (err) {
      console.error("Failed to sync live feed", err);
    } finally {
      setIsSyncing(false);
    }
  };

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

  const sortedAndFiltered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();

    const filtered = entries.filter((entry) => {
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
  }, [entries, deferredQuery, selectedTag]);

  return (
    <div className="w-full space-y-8">
      {/* Toolbar */}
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
            placeholder="Search notes, tags..."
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

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          {selectedTag && (
            <div className="flex items-center space-x-1.5 bg-[#2A2F28] text-[#E7E2D6] px-2.5 py-1">
              <Hash className="w-3 h-3 text-[#B8B09F]" />
              <span>#{selectedTag}</span>
              <button
                type="button"
                onClick={() => setSelectedTag(null)}
                className="hover:text-[#E7E2D6] text-[#B8B09F] ml-1 cursor-pointer"
                title="Clear tag filter"
                aria-label="Clear tag filter"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          <span className="text-[#5D5649] text-[11px]">
            {sortedAndFiltered.length} {sortedAndFiltered.length === 1 ? "post" : "posts"}
          </span>

          <button
            type="button"
            onClick={handleSyncFeed}
            disabled={isSyncing}
            className="inline-flex items-center space-x-1.5 text-[11px] font-mono text-[#1A1A18] border border-[#6E6658]/45 hover:border-[#1A1A18] hover:bg-[#DFD9CC] px-2.5 py-1 transition-colors cursor-pointer disabled:opacity-50"
            title="Fetch latest posts directly from database"
          >
            <RefreshCw className={`w-3 h-3 stroke-[1.5] ${isSyncing ? "animate-spin" : ""}`} />
            <span>{isSyncing ? "Syncing..." : "Sync"}</span>
          </button>
        </div>
      </div>

      {sortedAndFiltered.length === 0 ? (
        <div className="border border-dashed border-[#6E6658]/40 p-12 text-center space-y-3 bg-[#DFD9CC]">
          <p className="font-editorial text-xl text-[#1A1A18]">
            No posts found matching your criteria
          </p>
          <p className="font-mono text-xs text-[#5D5649]">
            Try adjusting your search query or clearing the active tag filter.
          </p>
          {(searchQuery || selectedTag) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedTag(null);
              }}
              className="mt-2 px-4 py-2 bg-[#2A2F28] text-[#E7E2D6] tokonoma-caps text-[10px] hover:bg-[#1A1A18] transition-colors cursor-pointer"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {sortedAndFiltered.map((entry) => (
            <FeedPostCard
              key={entry.id}
              entry={entry}
              onTagClick={(tag) => setSelectedTag(tag === selectedTag ? null : tag)}
              activeTag={selectedTag}
            />
          ))}
        </div>
      )}
    </div>
  );
}
