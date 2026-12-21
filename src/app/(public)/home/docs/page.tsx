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
      <header className="pt-2 border-b border-[#6E6658]/35 pb-8 space-y-2.5">
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#1A1A18] leading-tight">
          Notes &amp; Docs
        </h1>
        <p className="text-sm text-[#4A443A] leading-relaxed max-w-xl">
          Technical documentation, shared files, image captures, and written notes.
        </p>
      </header>

      <DocsFeed initialEntries={entries} />
    </div>
  );
}
