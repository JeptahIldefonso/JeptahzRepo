import React from "react";
import { getPublicEntries } from "@/db/data-provider";
import { CoursesFeed } from "@/components/courses/courses-feed";

export const metadata = {
  title: "Courses",
  description: "Material, Course Information and Roadmaps.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function CoursesPage() {
  const entries = await getPublicEntries({ topicSlug: "courses" });

  return (
    <div className="w-full space-y-10 pb-12">
      <header className="pt-2 border-b border-[#6A6A6A]/40 pb-8 space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="crease-caps text-[9px] text-[#5C574C]">
            Sheet 04 — Courses
          </span>
          <span className="crease-note text-[12px] text-[#5C574C]">
            Curriculum sheets
          </span>
        </div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#242320] leading-tight">
          Courses
        </h1>
        <p className="text-sm text-[#4B473E] leading-relaxed max-w-xl">
          Material, course information, and academic roadmaps.
        </p>
      </header>

      <CoursesFeed initialEntries={entries} />
    </div>
  );
}
