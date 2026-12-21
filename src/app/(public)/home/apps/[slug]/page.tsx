import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Code2, ExternalLink, Cpu, CheckCircle2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getPublicAppBySlug } from "@/db/data-provider";
import { AppCarousel } from "@/components/apps/app-carousel";
import { InstallModal } from "@/components/apps/install-modal";
import { formatDate } from "@/lib/utils";
import type { Metadata } from "next";

interface AppDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({
  params,
}: AppDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const app = await getPublicAppBySlug(slug);
  if (!app) return { title: "Project Not Found" };

  return {
    title: app.title,
    description:
      app.description || app.tagline || `Explore ${app.title} on JeptahzRepo`,
    openGraph: {
      title: `${app.title} | JeptahzRepo`,
      description:
        app.description || app.tagline || `Explore ${app.title} on JeptahzRepo`,
      images: app.carousel_images?.[0]?.url
        ? [{ url: app.carousel_images[0].url }]
        : undefined,
    },
  };
}

export default async function AppDetailPage({ params }: AppDetailPageProps) {
  const { slug } = await params;
  const app = await getPublicAppBySlug(slug);

  if (!app) {
    notFound();
  }

  return (
    <div className="space-y-10 max-w-5xl mx-auto pb-12">
      <div>
        <Link
          href="/home/apps"
          className="inline-flex items-center space-x-2 tokonoma-caps text-[10px] text-[#5D5649] hover:text-[#1A1A18] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" />
          <span>All Projects</span>
        </Link>
      </div>

      <header className="text-center space-y-3 pt-1 pb-2 max-w-2xl mx-auto">
        <div className="flex items-center justify-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-0.5 border border-[#6E6658]/50 text-[#1A1A18]">
            {app.category}
          </span>
        </div>

        <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#1A1A18] leading-tight">
          {app.title}
        </h1>
      </header>

      <section className="w-full">
        <AppCarousel images={app.carousel_images} title={app.title} />
      </section>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2 pb-8 border-b border-[#6E6658]/35">
        {app.gdrive_url && (
          <InstallModal
            appTitle={app.title}
            version={app.version}
            gdriveUrl={app.gdrive_url}
            installInstructions={app.install_instructions}
          />
        )}

        {app.repo_url && (
          <a
            href={app.repo_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 h-10 px-5 border border-[#6E6658]/55 bg-transparent hover:border-[#1A1A18] hover:bg-[#D6CFC0] text-[#1A1A18] tokonoma-caps text-[11px] transition-colors"
          >
            <Code2 className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>GitHub Repository</span>
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-2">
        <div className="lg:col-span-2">
          <div className="border border-[#6E6658]/38 bg-[#DFD9CC] p-7 sm:p-8">
            <h2 className="font-editorial text-2xl font-normal text-[#1A1A18] pb-4 border-b border-[#6E6658]/28 mb-5">
              Project Overview
            </h2>

            <div className="prose prose-sm max-w-none tokonoma-prose leading-relaxed prose-p:my-2 prose-ul:my-2 prose-li:my-1 prose-strong:text-[#1A1A18]">
              {app.description ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {app.description}
                </ReactMarkdown>
              ) : (
                <p>No description provided for this application.</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="border border-[#6E6658]/38 bg-[#DFD9CC] p-6 space-y-4">
            <h3 className="tokonoma-caps text-[10px] text-[#5D5649] flex items-center space-x-1.5">
              <Cpu className="w-3.5 h-3.5 stroke-[1.5]" />
              <span>Technology Stack</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {app.tech_stack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono text-[11px] border border-[#6E6658]/35 bg-[#E7E2D6] px-2 py-0.5 text-[#1A1A18]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="border border-[#6E6658]/38 bg-[#DFD9CC] p-6 space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center text-[#5D5649] pb-2.5 border-b border-[#B8B09F]/70">
              <span>Category</span>
              <span className="text-[#1A1A18]">{app.category}</span>
            </div>
            <div className="flex justify-between items-center text-[#5D5649] pb-2.5 border-b border-[#B8B09F]/70">
              <span>Status</span>
              <span className="text-[#1A1A18]">{app.badge}</span>
            </div>
            <div className="flex justify-between items-center text-[#5D5649] pb-2.5 border-b border-[#B8B09F]/70">
              <span>Version</span>
              <span className="text-[#1A1A18]">{app.version}</span>
            </div>
            <div className="flex justify-between items-center text-[#5D5649] pb-2.5 border-b border-[#B8B09F]/70">
              <span>Created</span>
              <span className="text-[#1A1A18]">{formatDate(app.created_at)}</span>
            </div>
            <div className="flex justify-between items-center text-[#5D5649] pt-1">
              <span>Offline Ready</span>
              <span className="text-[#1A1A18] flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#6E6658] stroke-[1.5]" />
                <span>Yes</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
