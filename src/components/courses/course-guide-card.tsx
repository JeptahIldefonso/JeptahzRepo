"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Pin,
  CheckCircle2,
  Share2,
  Check,
  ArrowUpRight,
  Clock,
  FileText,
  FileCode,
  Paperclip,
  Download,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import { EntryType } from "@/db/data-provider";
import { PostMediaMosaic } from "@/components/docs/post-media-mosaic";
import { PostVideoPlayer } from "@/components/docs/post-video-player";
import { formatDate } from "@/lib/utils";

interface CourseGuideCardProps {
  entry: EntryType;
  onTagClick?: (tag: string) => void;
  activeTag?: string | null;
}

export function CourseGuideCard({ entry, onTagClick, activeTag }: CourseGuideCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isStudied, setIsStudied] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(`course_studied_${entry.id}`);
      if (stored === "true") {
        setIsStudied(true);
      }
    } catch {}
  }, [entry.id]);

  function toggleStudied() {
    const next = !isStudied;
    setIsStudied(next);
    try {
      localStorage.setItem(`course_studied_${entry.id}`, String(next));
    } catch {}
  }

  async function handleCopyLink() {
    const url = `${window.location.origin}/home/courses/${entry.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const mediaItems = [...(entry.media_items || [])];
  if (mediaItems.length === 0 && entry.cover_image_url) {
    mediaItems.push({
      id: "cover-img",
      type: "image",
      url: entry.cover_image_url,
      caption: entry.title,
    });
  }

  const rawContent = entry.content || entry.summary || "";
  const isLong = rawContent.length > 360;
  const displayContent =
    isLong && !isExpanded ? `${rawContent.slice(0, 360)}...` : rawContent;

  return (
    <article
      id={entry.slug}
      className={`relative w-full border transition-colors ${
        entry.is_pinned
          ? "border-[#6E6658] bg-[#DFD9CC]"
          : "border-[#6E6658]/35 bg-[#DFD9CC] hover:border-[#6E6658]"
      }`}
    >
      <div className="p-6 sm:p-8 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 overflow-hidden border border-[#6E6658]/40 shrink-0 bg-[#2A2F28]">
              <Image
                src="/avatar.png"
                alt="Jeptah Ildefonso"
                width={36}
                height={36}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-0.5">
              <div className="flex items-center space-x-2">
                <span className="font-sans font-medium text-sm text-[#1A1A18]">
                  Jeptah Ildefonso
                </span>
                <span className="inline-flex items-center space-x-1 font-mono text-[9px] uppercase tracking-[0.14em] px-1.5 py-0.5 border border-[#6E6658]/40 text-[#5D5649]">
                  <BookOpen className="w-2.5 h-2.5 stroke-[1.5]" />
                  <span>CS Curriculum</span>
                </span>
              </div>
              <div className="flex items-center space-x-2 font-mono text-[11px] text-[#5D5649]">
                <span>@jeptah</span>
                <span className="text-[#B8B09F]">/</span>
                <time dateTime={entry.created_at}>{formatDate(entry.created_at)}</time>
              </div>
            </div>
          </div>

          {entry.is_pinned && (
            <div
              title="Pinned Course Guide"
              className="inline-flex items-center gap-1.5 px-2 py-1 border border-[#6E6658]/50 text-[#1A1A18] font-mono text-[10px] uppercase tracking-[0.14em] shrink-0"
            >
              <Pin className="w-3 h-3 stroke-[1.5] rotate-45" />
              <span>Pinned</span>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <Link href={`/home/courses/${entry.slug}`} className="group">
            <h2 className="font-editorial text-2xl sm:text-3xl font-normal tracking-tight text-[#1A1A18] group-hover:underline underline-offset-4 decoration-[#6E6658]/60 leading-snug">
              {entry.title}
            </h2>
          </Link>

          {entry.external_url && (
            <a
              href={entry.external_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 text-[11px] font-mono text-[#1A1A18] border border-[#6E6658]/45 hover:border-[#1A1A18] px-2.5 py-1 shrink-0 transition-colors"
            >
              <ExternalLink className="w-3 h-3 stroke-[1.5]" />
              <span>Course Portal</span>
            </a>
          )}
        </div>

        <div className="space-y-2">
          <div className="prose prose-sm max-w-none tokonoma-prose leading-relaxed prose-p:my-2 prose-ul:my-2 prose-li:my-1 prose-strong:text-[#1A1A18]">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {displayContent}
            </ReactMarkdown>
          </div>

          {isLong && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="font-mono text-xs text-[#1A1A18] hover:text-[#2E6A8C] underline underline-offset-4 pt-1 cursor-pointer block"
            >
              {isExpanded ? "Show Less ↑" : "See More Syllabus ↓"}
            </button>
          )}
        </div>

        {mediaItems.length > 0 && (
          <div className="pt-1 space-y-2">
            <div className="tokonoma-caps text-[10px] text-[#5D5649]">
              Lecture Slides &amp; Diagrams ({mediaItems.length})
            </div>
            <PostMediaMosaic media={mediaItems} postTitle={entry.title} />
          </div>
        )}

        {entry.video_url && (
          <div className="pt-1">
            <PostVideoPlayer videoUrl={entry.video_url} caption={entry.title} />
          </div>
        )}

        {entry.attached_files && entry.attached_files.length > 0 && (
          <div className="space-y-2.5 pt-4 border-t border-[#B8B09F]/70">
            <div className="tokonoma-caps text-[10px] text-[#5D5649]">
              Course Syllabi &amp; Materials ({entry.attached_files.length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {entry.attached_files.map((file) => {
                const isPdf = file.type === "pdf" || file.name.endsWith(".pdf");
                const isWord =
                  file.type === "word" ||
                  file.type === "doc" ||
                  file.name.endsWith(".docx") ||
                  file.name.endsWith(".doc");
                const isMarkdown =
                  file.type === "markdown" ||
                  file.name.endsWith(".md") ||
                  file.name.endsWith(".markdown");
                const isCsv = file.type === "csv" || file.name.endsWith(".csv");

                return (
                  <a
                    key={file.id || file.name}
                    href={file.url}
                    download={file.name}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between p-3 border border-[#6E6658]/35 bg-[#E7E2D6] hover:border-[#1A1A18] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                      <div className="w-8 h-8 border border-[#6E6658]/35 bg-[#DFD9CC] flex items-center justify-center shrink-0 text-[#4A443A]">
                        {isPdf ? (
                          <FileText className="w-4 h-4 stroke-[1.5]" />
                        ) : isWord || isMarkdown ? (
                          <FileCode className="w-4 h-4 stroke-[1.5]" />
                        ) : (
                          <Paperclip className="w-4 h-4 stroke-[1.5]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-mono text-[#1A1A18] truncate group-hover:underline">
                          {file.name}
                        </p>
                        <p className="text-[10px] font-mono text-[#5D5649]">
                          {isPdf
                            ? "PDF Syllabus"
                            : isWord
                            ? "Word Document"
                            : isMarkdown
                            ? "Markdown Document"
                            : isCsv
                            ? "CSV Data Sheet"
                            : "Attachment"}
                          {file.size ? ` • ${file.size}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 font-mono text-[10px] uppercase tracking-wider text-[#4A443A] group-hover:text-[#1A1A18] shrink-0 px-2.5 py-1 border border-[#6E6658]/35">
                      <Download className="w-3 h-3 stroke-[1.5]" />
                      <span className="hidden sm:inline">Save</span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {entry.tags && entry.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 font-mono text-[11px]">
            {entry.tags.map((tag) => {
              const cleanTag = tag.replace(/^#/, "");
              const isSelected = activeTag === cleanTag;
              return (
                <button
                  type="button"
                  key={cleanTag}
                  onClick={() => onTagClick?.(cleanTag)}
                  className={`transition-colors cursor-pointer ${
                    isSelected
                      ? "text-[#1A1A18] underline underline-offset-2 font-medium"
                      : "text-[#5D5649] hover:text-[#1A1A18]"
                  }`}
                >
                  #{cleanTag}
                </button>
              );
            })}
          </div>
        )}

        <div className="border-t border-[#B8B09F]/70 pt-4 flex items-center justify-between font-mono text-xs text-[#5D5649]">
          <div className="flex items-center space-x-2.5">
            <button
              type="button"
              onClick={toggleStudied}
              className={`flex items-center space-x-1.5 py-1 px-3 border transition-colors cursor-pointer font-mono text-[11px] ${
                isStudied
                  ? "bg-[#2A2F28] text-[#E7E2D6] border-[#2A2F28]"
                  : "bg-transparent border-[#6E6658]/40 text-[#4A443A] hover:text-[#1A1A18] hover:border-[#1A1A18]"
              }`}
              title={isStudied ? "Mark as unstudied" : "Mark as studied"}
            >
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>{isStudied ? "Studied" : "Mark as studied"}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="flex items-center space-x-1.5 py-1 px-2.5 border border-transparent hover:border-[#6E6658]/35 text-[#5D5649] hover:text-[#1A1A18] transition-colors cursor-pointer text-[11px]"
              title="Copy direct link to curriculum guide"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[1.5] text-[#2E6A8C]" />
                  <span className="text-[#1A1A18]">Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center space-x-4">
            {entry.metadata?.read_time && (
              <span className="hidden sm:inline-flex items-center space-x-1 text-[11px] text-[#5D5649]">
                <Clock className="w-3 h-3 stroke-[1.5]" />
                <span>{entry.metadata.read_time}</span>
              </span>
            )}

            <Link
              href={`/home/courses/${entry.slug}`}
              className="inline-flex items-center space-x-1 text-[#1A1A18] hover:text-[#2E6A8C] transition-colors text-[11px]"
            >
              <span>Full Syllabus</span>
              <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.5]" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
