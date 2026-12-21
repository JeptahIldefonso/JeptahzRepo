import React from "react";
import { getPublicEntries } from "@/db/data-provider";
import { ResourcesFeed } from "@/components/resources/resources-feed";

export const metadata = {
  title: "Resources & Links",
  description: "Curated developer resources, academic papers, documentation references, and toolkits.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ResourcesPage() {
  const entries = await getPublicEntries({ topicSlug: "resources" });

  return (
    <div className="space-y-10 pb-12">
      <header className="pt-2 border-b border-[#6E6658]/35 pb-8 space-y-2.5">
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#1A1A18] leading-tight">
          Resources &amp; Links
        </h1>
        <p className="text-sm text-[#4A443A] max-w-xl leading-relaxed">
          Resources, references, and developer tools.
        </p>
      </header>

      <ResourcesFeed initialEntries={entries} />
    </div>
  );
}
