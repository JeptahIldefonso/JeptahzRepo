import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  FileText,
  FileCode,
  Paperclip,
  Download,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getPublicEntryBySlug } from "@/db/data-provider";
import { formatDate } from "@/lib/utils";
import { PostMediaMosaic } from "@/components/docs/post-media-mosaic";
import { PostVideoPlayer } from "@/components/docs/post-video-player";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface CourseDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CourseDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getPublicEntryBySlug(slug);
  if (!entry) return { title: "Course Not Found" };

  return {
    title: entry.title,
    description:
      entry.summary ||
      entry.content?.slice(0, 160) ||
      `Explore course syllabus for ${entry.title}`,
    openGraph: {
      title: `${entry.title} | JeptahzRepo`,
      description:
        entry.summary ||
        entry.content?.slice(0, 160) ||
        `Explore course syllabus for ${entry.title}`,
      images: entry.cover_image_url ? [{ url: entry.cover_image_url }] : undefined,
    },
  };
}

export default async function CourseDetailPage({ params }: CourseDetailPageProps) {
  const { slug } = await params;
  const entry = await getPublicEntryBySlug(slug);

  if (!entry) {
    notFound();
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

  return (
    <article className="max-w-3xl mx-auto space-y-10 pb-16">
      <Link
        href="/home/courses"
        className="inline-flex items-center space-x-2 crease-caps text-[10px] text-[#5C574C] hover:text-[#242320] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" />
        <span>Return to Courses</span>
      </Link>

      <header className="border-b border-[#6A6A6A]/40 pb-8 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="crease-caps text-[9px] text-[#5C574C]">
            Sheet 04 — Course
          </span>
          <span className="crease-note text-[12px] text-[#5C574C]">
            Curriculum sheet
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="crease-capsule border border-[#6A6A6A]/50 px-2.5 py-0.5 text-[#242320]">
            CS Curriculum
          </span>
          {entry.is_pinned && (
            <span className="crease-capsule border border-[#6A6A6A] px-2.5 py-0.5 text-[#242320]">
              Pinned
            </span>
          )}
          {entry.metadata?.code && (
            <span className="crease-capsule border border-[#A8A8A8] px-2.5 py-0.5 text-[#5C574C]">
              {entry.metadata.code}
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#242320] leading-tight">
            {entry.title}
          </h1>

          {entry.external_url && (
            <a
              href={entry.external_url}
              target="_blank"
              rel="noopener noreferrer"
              className="crease-capsule inline-flex items-center space-x-1.5 text-[11px] font-mono text-[#242320] border border-[#6A6A6A]/50 hover:border-[#242320] px-3 py-1.5 shrink-0 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>Course Portal</span>
            </a>
          )}
        </div>

        {entry.summary && (
          <p className="text-base text-[#4B473E] font-normal leading-relaxed">
            {entry.summary}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 font-mono text-xs text-[#5C574C] border-t border-[#A8A8A8]/70">
          <div className="flex items-center space-x-1.5">
            <Calendar className="w-3.5 h-3.5 stroke-[1.5]" />
            <span>Curriculum Date: {formatDate(entry.created_at)}</span>
          </div>

          {entry.tags && entry.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {entry.tags.map((tag) => (
                <span key={tag} className="text-[11px] font-mono text-[#5C574C]">
                  #{tag.replace(/^#/, "")}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="prose prose-sm sm:prose-base max-w-none crease-prose leading-relaxed">
        {entry.content ? (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {entry.content}
          </ReactMarkdown>
        ) : (
          <p>No syllabus content available for this curriculum.</p>
        )}
      </div>

      {mediaItems.length > 0 && (
        <div className="space-y-3 pt-6 border-t border-[#6A6A6A]/35">
          <h3 className="crease-caps text-[10px] text-[#5C574C]">
            Lecture Slides &amp; Diagrams ({mediaItems.length})
          </h3>
          <PostMediaMosaic media={mediaItems} postTitle={entry.title} />
        </div>
      )}

      {entry.video_url && (
        <div className="space-y-3 pt-6 border-t border-[#6A6A6A]/35">
          <h3 className="crease-caps text-[10px] text-[#5C574C]">
            Course Lecture Video
          </h3>
          <PostVideoPlayer videoUrl={entry.video_url} caption={entry.title} />
        </div>
      )}

      {entry.attached_files && entry.attached_files.length > 0 && (
        <div className="space-y-3 pt-6 border-t border-[#6A6A6A]/35">
          <h3 className="crease-caps text-[10px] text-[#5C574C]">
            Attached Course Documents &amp; Syllabi ({entry.attached_files.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  className="crease-plate group flex items-center justify-between p-3 hover:border-[#242320] transition-colors cursor-pointer"
                >
                  <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                    <div className="w-8 h-8 border border-[#6A6A6A]/35 bg-[#F2EFE6] flex items-center justify-center shrink-0 text-[#4B473E]">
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
    </article>
  );
}
