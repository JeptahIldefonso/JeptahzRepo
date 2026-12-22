import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Eye, FileText, FileCode, Paperclip, Download } from "lucide-react";
import { getPublicEntryBySlug } from "@/db/data-provider";
import { formatDate } from "@/lib/utils";
import { DocContent } from "@/components/docs/doc-content";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface DocDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: DocDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getPublicEntryBySlug(slug);
  if (!entry) return { title: "Document Not Found" };

  return {
    title: entry.title,
    description:
      entry.summary ||
      entry.content?.slice(0, 160) ||
      `Read ${entry.title} on JeptahzRepo`,
    openGraph: {
      title: `${entry.title} | JeptahzRepo`,
      description:
        entry.summary ||
        entry.content?.slice(0, 160) ||
        `Read ${entry.title} on JeptahzRepo`,
      images: entry.cover_image_url ? [{ url: entry.cover_image_url }] : undefined,
    },
  };
}

export default async function DocDetailPage({ params }: DocDetailPageProps) {
  const { slug } = await params;
  const entry = await getPublicEntryBySlug(slug);

  if (!entry) {
    notFound();
  }

  return (
    <article className="max-w-3xl mx-auto space-y-10 pb-12">
      <Link
        href="/home/docs"
        className="inline-flex items-center space-x-2 crease-caps text-[10px] text-[#5C574C] hover:text-[#242320] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" />
        <span>Return to Notes &amp; Docs</span>
      </Link>

      <header className="border-b border-[#6A6A6A]/40 pb-8 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="crease-caps text-[9px] text-[#5C574C]">
            Sheet 03 — Note
          </span>
          <span className="crease-note text-[12px] text-[#5C574C]">
            {entry.metadata?.read_time || "Reading plate"}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="crease-capsule border border-[#6A6A6A]/50 px-2.5 py-0.5 text-[#242320]">
            {entry.type}
          </span>
          {entry.tags?.map((tag) => (
            <span
              key={tag}
              className="crease-capsule border border-[#A8A8A8] px-2.5 py-0.5 text-[#5C574C]"
            >
              #{tag}
            </span>
          ))}
        </div>

        <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#242320] leading-tight">
          {entry.title}
        </h1>

        {entry.summary && (
          <p className="text-base text-[#4B473E] font-normal leading-relaxed">
            {entry.summary}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-5 pt-3 font-mono text-xs text-[#5C574C] border-t border-[#A8A8A8]/70">
          <div className="flex items-center space-x-1.5">
            <Calendar className="w-3.5 h-3.5 stroke-[1.5]" />
            <span>{formatDate(entry.created_at)}</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Clock className="w-3.5 h-3.5 stroke-[1.5]" />
            <span>{entry.metadata?.read_time || "5 min read"}</span>
          </div>
          {entry.view_count !== undefined && (
            <div className="flex items-center space-x-1.5">
              <Eye className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>{entry.view_count} Views</span>
            </div>
          )}
        </div>
      </header>

      <DocContent
        content={entry.content || ""}
        coverImageUrl={entry.cover_image_url}
        coverImageCaption={entry.metadata?.cover_caption}
      />

      {entry.attached_files && entry.attached_files.length > 0 && (
        <section className="border-t border-[#6A6A6A]/35 pt-6 space-y-3">
          <h3 className="crease-caps text-[10px] text-[#5C574C]">
            Attached Documents &amp; Files ({entry.attached_files.length})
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
                          ? "PDF Document"
                          : isWord
                          ? "Word Document"
                          : isMarkdown
                          ? "Markdown Document"
                          : isCsv
                          ? "CSV Spreadsheet"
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
        </section>
      )}
    </article>
  );
}
