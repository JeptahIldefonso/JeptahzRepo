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
  // React 19 Concurrent rendering: Decouple typing latency from feed filtering and sorting
  const deferredQuery = useDeferredValue(searchQuery);
  const isPending = searchQuery !== deferredQuery;

  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Sync state if initialEntries prop updates from server
  useEffect(() => {
    setEntries(initialEntries);
  }, [initialEntries]);

  // Direct live database synchronization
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

  // Keyboard shortcut: '/' to focus search input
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

  // Sequential Sorting: Pinned posts first, then latest dates first (descending)
  const sortedAndFiltered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();

    const filtered = entries.filter((entry) => {
      // Hashtag filter
      if (selectedTag) {
        const hasTag = entry.tags?.some(
          (t) => t.replace(/^#/, "").toLowerCase() === selectedTag.toLowerCase()
        );
        if (!hasTag) return false;
      }

      // Keyword search
      if (!q) return true;

      const titleMatch = entry.title.toLowerCase().includes(q);
      const summaryMatch = (entry.summary || "").toLowerCase().includes(q);
      const contentMatch = (entry.content || "").toLowerCase().includes(q);
      const tagMatch = entry.tags?.some((t) => t.toLowerCase().includes(q));

      return titleMatch || summaryMatch || contentMatch || tagMatch;
    });

    // Sort: Pinned first, then newest date first
    return [...filtered].sort((a, b) => {
      if (a.is_pinned && !b.is_pinned) return -1;
      if (!a.is_pinned && b.is_pinned) return 1;
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return dateB - dateA;
    });
  }, [entries, deferredQuery, selectedTag]);

  return (
    <div className="w-full space-y-6">
      {/* ── Toolbar: Sleek Search Bar & Active Tag Filter ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-black/10">
        {/* Compact Search Bar */}
        <div className="relative w-full sm:w-64">
          <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-black/40">
            {isPending ? (
              <Loader2 className="w-3.5 h-3.5 stroke-[2] animate-spin text-[#041a24]" />
            ) : (
              <Search className="w-3.5 h-3.5 stroke-[2]" />
            )}
          </div>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes, tags, ideas..."
            className="w-full pl-8 pr-8 py-1.5 h-8 bg-white/80 border border-black/15 focus:border-[#041a24] focus:bg-white rounded-[3px] text-xs font-mono text-black placeholder:text-black/40 focus:outline-none transition-all shadow-2xs"
          />
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-2 flex items-center text-black/40 hover:text-black transition-colors cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
              <kbd className="hidden sm:inline-block font-mono text-[9px] text-black/40 bg-black/5 px-1 py-0.5 rounded border border-black/10">
                /
              </kbd>
            </div>
          )}
        </div>

        {/* Right Info: Post Count & Active Tag Indicator & Live Sync */}
        <div className="flex items-center space-x-2 font-mono text-xs">
          {selectedTag && (
            <div className="flex items-center space-x-1.5 bg-[#041a24] text-white px-2.5 py-1 rounded-[2px] shadow-2xs">
              <Hash className="w-3 h-3 text-white/60" />
              <span>#{selectedTag}</span>
              <button
                onClick={() => setSelectedTag(null)}
                className="hover:text-amber-300 ml-1 cursor-pointer"
                title="Clear tag filter"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          <span className="text-black/50 text-[11px]">
            {sortedAndFiltered.length} {sortedAndFiltered.length === 1 ? "post" : "posts"} in feed
          </span>

          <button
            onClick={handleSyncFeed}
            disabled={isSyncing}
            className="inline-flex items-center space-x-1 text-[11px] font-mono text-black/70 hover:text-black border border-black/15 bg-white/70 hover:bg-white px-2 py-0.5 rounded-[3px] transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
            title="Fetch latest posts directly from database"
          >
            <RefreshCw className={`w-2.5 h-2.5 ${isSyncing ? "animate-spin text-black" : ""}`} />
            <span>{isSyncing ? "Syncing..." : "Sync Feed"}</span>
          </button>
        </div>
      </div>

      {/* ── Single-Column Social Feed Stream ── */}
      {sortedAndFiltered.length === 0 ? (
        <div className="border border-dashed border-black/20 p-12 text-center space-y-3 bg-white/40 rounded-[4px]">
          <p className="font-sans text-base text-black font-medium">
            No posts found matching your criteria
          </p>
          <p className="font-mono text-xs text-black/50">
            Try adjusting your search query or clearing the active hashtag filter.
          </p>
          {(searchQuery || selectedTag) && (
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedTag(null);
              }}
              className="mt-2 px-3 py-1.5 bg-[#041a24] text-white text-xs font-mono rounded-[2px] hover:opacity-90 transition-opacity cursor-pointer"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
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
