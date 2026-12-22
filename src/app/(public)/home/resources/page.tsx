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
      <header className="pt-2 border-b border-[#6A6A6A]/40 pb-8 space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="crease-caps text-[9px] text-[#5C574C]">
            Sheet 06 — Resources
          </span>
          <span className="crease-note text-[12px] text-[#5C574C]">
            Link register
          </span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#242320] leading-tight">
          Resources &amp; Links
        </h1>
        <p className="text-sm text-[#4B473E] max-w-xl leading-relaxed">
          Resources, references, and developer tools.
        </p>
      </header>

      <ResourcesFeed initialEntries={entries} />
    </div>
  );
}
