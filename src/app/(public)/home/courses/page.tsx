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
      <header className="pt-2 border-b border-[#6E6658]/35 pb-8 space-y-2.5">
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#1A1A18] leading-tight">
          Courses
        </h1>
        <p className="text-sm text-[#4A443A] leading-relaxed max-w-xl">
          Material, course information, and academic roadmaps.
        </p>
      </header>

      <CoursesFeed initialEntries={entries} />
    </div>
  );
}
