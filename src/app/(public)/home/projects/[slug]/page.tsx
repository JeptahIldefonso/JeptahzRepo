import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Code2, ExternalLink, Download } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getPublicEntryBySlug } from "@/db/data-provider";
import { formatBytes } from "@/lib/utils";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getPublicEntryBySlug(slug);
  if (!entry) return { title: "Project Not Found" };

  return {
    title: entry.title,
    description:
      entry.summary ||
      entry.content?.slice(0, 160) ||
      `Explore ${entry.title} codebase on JeptahzRepo`,
    openGraph: {
      title: `${entry.title} | JeptahzRepo`,
      description:
        entry.summary ||
        entry.content?.slice(0, 160) ||
        `Explore ${entry.title} codebase on JeptahzRepo`,
      images: entry.cover_image_url ? [{ url: entry.cover_image_url }] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const entry = await getPublicEntryBySlug(slug);

  if (!entry) {
    notFound();
  }

  return (
    <article className="max-w-3xl mx-auto space-y-10 pb-12">
      <Link
        href="/home/projects"
        className="inline-flex items-center space-x-2 tokonoma-caps text-[10px] text-[#5D5649] hover:text-[#1A1A18] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" />
        <span>Return to Projects</span>
      </Link>

      <header className="border-b border-[#6E6658]/35 pb-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="border border-[#6E6658]/50 px-2 py-0.5 text-[#1A1A18]">
            Repository
          </span>
          {entry.tags?.map((tag) => (
            <span
              key={tag}
              className="border border-[#B8B09F] px-2 py-0.5 text-[#5D5649]"
            >
              #{tag}
            </span>
          ))}
        </div>

        <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#1A1A18] leading-tight">
          {entry.title}
        </h1>

        {entry.summary && (
          <p className="text-base text-[#4A443A] font-normal leading-relaxed">
            {entry.summary}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {entry.external_url && (
            <a
              href={entry.external_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 h-10 px-6 bg-[#2E6A8C] hover:bg-[#245773] border border-[#2E6A8C] text-[#E7E2D6] tokonoma-caps text-[11px] transition-colors"
            >
              <Code2 className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>View GitHub Repo</span>
              <ExternalLink className="h-3 w-3 opacity-80" />
            </a>
          )}
          {entry.file_url && (
            <a
              href={entry.file_url}
              download
              className="inline-flex items-center gap-2 h-10 px-5 border border-[#6E6658]/55 hover:border-[#1A1A18] hover:bg-[#DFD9CC] text-[#1A1A18] tokonoma-caps text-[11px] transition-colors"
            >
              <Download className="h-3.5 w-3.5 stroke-[1.5]" />
              <span>Download Release ({formatBytes(entry.file_size || 0)})</span>
            </a>
          )}
        </div>
      </header>

      <div className="prose prose-sm sm:prose-base max-w-none tokonoma-prose leading-relaxed">
        {entry.content ? (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {entry.content}
          </ReactMarkdown>
        ) : (
          <p>No README content provided for this project.</p>
        )}
      </div>
    </article>
  );
}
