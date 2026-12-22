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
      className={`crease-plate relative w-full transition-colors overflow-hidden ${
        entry.is_pinned
          ? "border-[#6A6A6A]"
          : "hover:border-[#6A6A6A]"
      }`}
    >
      <div className="p-6 sm:p-8 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 overflow-hidden rounded-full border border-[#6A6A6A]/40 shrink-0 bg-[#1C1C1C]">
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
                <span className="font-sans font-medium text-sm text-[#242320]">
                  Jeptah Ildefonso
                </span>
                <span className="crease-capsule inline-flex items-center space-x-1 font-mono text-[9px] uppercase tracking-[0.14em] px-1.5 py-0.5 border border-[#6A6A6A]/40 text-[#5C574C]">
                  <BookOpen className="w-2.5 h-2.5 stroke-[1.5]" />
                  <span>CS Curriculum</span>
                </span>
              </div>
              <div className="flex items-center space-x-2 font-mono text-[11px] text-[#5C574C]">
                <span>@jeptah</span>
                <span className="text-[#A8A8A8]">/</span>
                <time dateTime={entry.created_at}>{formatDate(entry.created_at)}</time>
              </div>
            </div>
          </div>

          {entry.is_pinned && (
            <div
              title="Pinned Course Guide"
              className="crease-capsule inline-flex items-center gap-1.5 px-2 py-1 border border-[#6A6A6A]/50 text-[#242320] font-mono text-[10px] uppercase tracking-[0.14em] shrink-0"
            >
              <Pin className="w-3 h-3 stroke-[1.5] rotate-45" />
              <span>Pinned</span>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <Link href={`/home/courses/${entry.slug}`} className="group">
            <h2 className="font-editorial text-2xl sm:text-3xl font-normal tracking-tight text-[#242320] group-hover:underline underline-offset-4 decoration-[#6A6A6A]/60 leading-snug">
              {entry.title}
            </h2>
          </Link>

          {entry.external_url && (
            <a
              href={entry.external_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 text-[11px] font-mono text-[#242320] border border-[#6A6A6A]/45 hover:border-[#242320] px-2.5 py-1 shrink-0 transition-colors"
            >
              <ExternalLink className="w-3 h-3 stroke-[1.5]" />
              <span>Course Portal</span>
            </a>
          )}
        </div>

        <div className="space-y-2">
          <div className="prose prose-sm max-w-none crease-prose leading-relaxed prose-p:my-2 prose-ul:my-2 prose-li:my-1 prose-strong:text-[#242320]">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {displayContent}
            </ReactMarkdown>
          </div>

          {isLong && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="font-mono text-xs text-[#242320] hover:text-[#1C1C1C] underline underline-offset-4 pt-1 cursor-pointer block"
            >
              {isExpanded ? "Show Less ↑" : "See More Syllabus ↓"}
            </button>
          )}
        </div>

        {mediaItems.length > 0 && (
          <div className="pt-1 space-y-2">
            <div className="crease-caps text-[10px] text-[#5C574C]">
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
          <div className="space-y-2.5 pt-4 border-t border-[#A8A8A8]/70">
            <div className="crease-caps text-[10px] text-[#5C574C]">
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
                    className="group flex items-center justify-between p-3 rounded-[3px] border border-[#6A6A6A]/35 bg-[#F2EFE6] hover:border-[#242320] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                      <div className="w-8 h-8 border border-[#6A6A6A]/35 bg-[#FBFAF6] flex items-center justify-center shrink-0 text-[#4B473E]">
                        {isPdf ? (
                          <FileText className="w-4 h-4 stroke-[1.5]" />
                        ) : isWord || isMarkdown ? (
                          <FileCode className="w-4 h-4 stroke-[1.5]" />
                        ) : (
                          <Paperclip className="w-4 h-4 stroke-[1.5]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-mono text-[#242320] truncate group-hover:underline">
                          {file.name}
                        </p>
                        <p className="text-[10px] font-mono text-[#5C574C]">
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

                    <div className="crease-capsule flex items-center space-x-1 font-mono text-[10px] uppercase tracking-wider text-[#4B473E] group-hover:text-[#242320] shrink-0 px-2.5 py-1 border border-[#6A6A6A]/35">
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
                      ? "text-[#242320] underline underline-offset-2 font-medium"
                      : "text-[#5C574C] hover:text-[#242320]"
                  }`}
                >
                  #{cleanTag}
                </button>
              );
            })}
          </div>
        )}

        <div className="border-t border-[#A8A8A8]/70 pt-4 flex items-center justify-between font-mono text-xs text-[#5C574C]">
          <div className="flex items-center space-x-2.5">
            <button
              type="button"
              onClick={toggleStudied}
              className={`crease-capsule flex items-center space-x-1.5 py-1 px-3 border transition-colors cursor-pointer font-mono text-[11px] ${
                isStudied
                  ? "bg-[#1C1C1C] text-[#F2EFE6] border-[#1C1C1C]"
                  : "bg-transparent border-[#6A6A6A]/40 text-[#4B473E] hover:text-[#242320] hover:border-[#242320]"
              }`}
              title={isStudied ? "Mark as unstudied" : "Mark as studied"}
            >
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>{isStudied ? "Studied" : "Mark as studied"}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="crease-capsule flex items-center space-x-1.5 py-1 px-2.5 border border-transparent hover:border-[#6A6A6A]/35 text-[#5C574C] hover:text-[#242320] transition-colors cursor-pointer text-[11px]"
              title="Copy direct link to curriculum guide"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[1.5] text-[#1C1C1C]" />
                  <span className="text-[#242320]">Copied</span>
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
              <span className="hidden sm:inline-flex items-center space-x-1 text-[11px] text-[#5C574C]">
                <Clock className="w-3 h-3 stroke-[1.5]" />
                <span>{entry.metadata.read_time}</span>
              </span>
            )}

            <Link
              href={`/home/courses/${entry.slug}`}
              className="inline-flex items-center space-x-1 text-[#242320] hover:text-[#1C1C1C] transition-colors text-[11px]"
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
