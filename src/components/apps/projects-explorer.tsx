"use client";

import React, { useState, useMemo, useRef, useEffect, useDeferredValue } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, X, Loader2 } from "lucide-react";
import { AppType } from "@/db/data-provider";

interface ProjectsExplorerProps {
  initialApps: AppType[];
}

export function ProjectsExplorer({ initialApps }: ProjectsExplorerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const deferredQuery = useDeferredValue(searchQuery);
  const isPending = searchQuery !== deferredQuery;

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTech, setSelectedTech] = useState<string>("all");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (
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

  const categories = useMemo(() => {
    const set = new Set<string>();
    initialApps.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return Array.from(set);
  }, [initialApps]);

  const allTechStacks = useMemo(() => {
    const set = new Set<string>();
    initialApps.forEach((a) => {
      a.tech_stack?.forEach((t) => set.add(t));
    });
    return Array.from(set).slice(0, 8);
  }, [initialApps]);

  const filteredApps = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return initialApps.filter((app) => {
      if (selectedCategory !== "all" && app.category !== selectedCategory) {
        return false;
      }

      if (selectedTech !== "all" && !app.tech_stack?.includes(selectedTech)) {
        return false;
      }

      if (!q) return true;

      const cleanQ = q.replace(/[^a-z0-9]/g, "");
      const cleanTitle = app.title.toLowerCase().replace(/[^a-z0-9]/g, "");
      const cleanSlug = app.slug.toLowerCase().replace(/[^a-z0-9]/g, "");

      const searchable = `${app.title} ${app.slug} ${app.tagline || ""} ${app.description || ""} ${app.category} ${(app.tech_stack || []).join(" ")}`.toLowerCase();
      const tokens = q.split(/\s+/).filter(Boolean);
      const tokensMatch = tokens.length > 0 && tokens.every((tok) => searchable.includes(tok));

      const normalizedMatch =
        cleanQ.length > 0 && (cleanTitle.includes(cleanQ) || cleanSlug.includes(cleanQ));

      return tokensMatch || normalizedMatch;
    });
  }, [initialApps, deferredQuery, selectedCategory, selectedTech]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedTech("all");
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <header className="pt-2 pb-8 border-b border-[#6E6658]/35 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2.5">
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#1A1A18] leading-tight">
            Projects
          </h1>
          <p className="text-sm text-[#4A443A] max-w-lg leading-relaxed">
            Personal full-stack builds, software applications, mobile utilities, and developer tools.
          </p>
        </div>

        <div className="font-mono text-xs text-[#5D5649] shrink-0">
          {filteredApps.length} {filteredApps.length === 1 ? "project" : "projects"}
        </div>
      </header>

      {/* Toolbar: Search + Hairline Filters */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="relative w-full sm:w-64 shrink-0">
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
            placeholder="Search projects..."
            className="w-full pl-9 pr-9 py-2 bg-[#DFD9CC] border border-[#6E6658]/40 focus:border-[#2E6A8C] text-xs font-mono text-[#1A1A18] placeholder:text-[#5D5649] focus:outline-none transition-colors"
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
              <kbd className="hidden sm:inline-block font-mono text-[9px] text-[#5D5649] px-1.5 py-0.5 border border-[#6E6658]/30">
                /
              </kbd>
            </div>
          )}
        </div>

        <div className="flex flex-col items-start sm:items-end gap-2 w-full">
          <div className="flex flex-wrap items-center sm:justify-end gap-1.5 text-[11px] font-mono">
            <span className="tokonoma-caps text-[10px] text-[#5D5649] mr-1">
              Category
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedTech("all");
              }}
              className={`px-2.5 py-1 border transition-colors cursor-pointer ${
                selectedCategory === "all" && selectedTech === "all"
                  ? "bg-[#2A2F28] text-[#E7E2D6] border-[#2A2F28]"
                  : "bg-transparent border-[#6E6658]/35 text-[#4A443A] hover:border-[#1A1A18] hover:text-[#1A1A18]"
              }`}
            >
              All ({initialApps.length})
            </button>

            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(selectedCategory === cat ? "all" : cat);
                }}
                className={`px-2.5 py-1 border transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#2A2F28] text-[#E7E2D6] border-[#2A2F28]"
                    : "bg-transparent border-[#6E6658]/35 text-[#4A443A] hover:border-[#1A1A18] hover:text-[#1A1A18]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center sm:justify-end gap-1.5 text-[10px] font-mono">
            <span className="tokonoma-caps text-[10px] text-[#5D5649] mr-1">
              Stack
            </span>
            {allTechStacks.map((tech) => (
              <button
                key={tech}
                type="button"
                onClick={() => {
                  setSelectedTech(selectedTech === tech ? "all" : tech);
                }}
                className={`px-2 py-0.5 border transition-colors cursor-pointer ${
                  selectedTech === tech
                    ? "bg-[#2A2F28] text-[#E7E2D6] border-[#2A2F28]"
                    : "bg-transparent border-[#B8B09F] text-[#5D5649] hover:border-[#1A1A18] hover:text-[#1A1A18]"
                }`}
              >
                {tech}
              </button>
            ))}

            {(searchQuery || selectedCategory !== "all" || selectedTech !== "all") && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-1.5 text-[11px] text-[#1A1A18] underline underline-offset-2 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Project Grid */}
      {filteredApps.length === 0 ? (
        <div className="border border-dashed border-[#6E6658]/40 p-12 text-center space-y-3 bg-[#DFD9CC]">
          <p className="font-editorial text-xl text-[#1A1A18]">
            No projects found matching &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="font-mono text-xs text-[#5D5649]">
            Try adjusting your search terms or clearing your filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 px-4 py-2 bg-[#2A2F28] text-[#E7E2D6] tokonoma-caps text-[10px] hover:bg-[#1A1A18] transition-colors cursor-pointer"
          >
            Show All Projects
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
          {filteredApps.map((app, idx) => {
            const previewUrl = app.carousel_images[0]?.url || "";
            const repoUrl = app.repo_url;

            return (
              <article
                key={app.id}
                className="group border border-[#6E6658]/38 bg-[#DFD9CC] flex flex-col justify-between hover:border-[#6E6658] transition-colors"
              >
                <Link
                  href={`/home/apps/${app.slug}`}
                  className="block relative w-full h-56 bg-[#D6CFC0] border-b border-[#6E6658]/28 p-4 overflow-hidden"
                >
                  {previewUrl ? (
                    <Image
                      src={previewUrl}
                      alt={app.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      priority={idx === 0}
                      className="object-contain p-3"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-mono text-xs text-[#5D5649]">
                      No Preview Available
                    </div>
                  )}
                </Link>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <Link href={`/home/apps/${app.slug}`}>
                      <h2 className="font-editorial text-2xl font-normal text-[#1A1A18] group-hover:underline underline-offset-4 decoration-[#6E6658]/60 leading-snug">
                        {app.title}
                      </h2>
                    </Link>
                    {app.description && (
                      <p className="text-xs text-[#4A443A] leading-relaxed font-normal line-clamp-2">
                        {app.description.replace(/[#*`_]/g, "").slice(0, 110)}
                      </p>
                    )}
                  </div>

                  {app.tech_stack && app.tech_stack.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-mono text-[#5D5649]">
                      {app.tech_stack.slice(0, 3).map((t, i) => (
                        <span key={t} className="inline-flex items-center gap-2">
                          <span>{t}</span>
                          {i < Math.min(app.tech_stack.length, 3) - 1 && (
                            <span className="text-[#B8B09F]">/</span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="border-t border-[#6E6658]/28 pt-4 flex flex-wrap items-center gap-2 font-mono text-[10px]">
                    {app.gdrive_url && (
                      <a
                        href={app.gdrive_url}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-[#2A2F28] text-[#E7E2D6] hover:bg-[#1A1A18] px-3 py-1.5 uppercase tracking-[0.14em] transition-colors"
                      >
                        Download
                      </a>
                    )}

                    {repoUrl && (
                      <a
                        href={repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="border border-[#6E6658]/50 hover:border-[#1A1A18] px-3 py-1.5 uppercase tracking-[0.14em] text-[#1A1A18] transition-colors"
                      >
                        GitHub
                      </a>
                    )}

                    <Link
                      href={`/home/apps/${app.slug}`}
                      className="border border-[#6E6658]/50 hover:border-[#2E6A8C] hover:text-[#2E6A8C] px-3 py-1.5 uppercase tracking-[0.14em] text-[#1A1A18] transition-colors ml-auto"
                    >
                      Info
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
