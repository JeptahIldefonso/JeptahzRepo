import React from "react";
import { getPublicEntries } from "@/db/data-provider";
import { DocsFeed } from "@/components/docs/docs-feed";

export const metadata = {
  title: "Notes & Docs",
  description: "Technical documentation, shared files, image captures, and written notes.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DocsTheoryPage() {
  const entries = await getPublicEntries({ topicSlug: "docs" });

  return (
    <div className="w-full space-y-10 pb-12">
      <header className="pt-2 border-b border-[#6A6A6A]/40 pb-8 space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="crease-caps text-[9px] text-[#5C574C]">
            Sheet 03 — Notes &amp; Docs
          </span>
          <span className="crease-note text-[12px] text-[#5C574C]">
            Reading plates
          </span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#242320] leading-tight">
          Notes &amp; Docs
        </h1>
        <p className="text-sm text-[#4B473E] leading-relaxed max-w-xl">
          Technical documentation, shared files, image captures, and written notes.
        </p>
      </header>

      <DocsFeed initialEntries={entries} />
    </div>
  );
}
