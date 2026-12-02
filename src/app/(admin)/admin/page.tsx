import React from "react";
import {
  getApps,
  getEntries,
  getChangelogItems,
  getChangelogBanner,
} from "@/db/data-provider";
import { getFirebaseHealth } from "@/lib/firebase/admin";
import { AdminStudioShell } from "@/components/admin/admin-studio-shell";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Studio - JeptahzRepo",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function AdminPage() {
  const [apps, entries, changelog, banner, health] = await Promise.all([
    getApps({ liveOnly: true }),
    getEntries({ includeUnpublished: true, liveOnly: true }),
    getChangelogItems({ liveOnly: true }),
    getChangelogBanner(),
    getFirebaseHealth(),
  ]);

  return (
    <AdminStudioShell
      initialApps={apps}
      initialEntries={entries}
      initialChangelog={changelog}
      initialBanner={banner}
      initialDbConnected={health.connected}
    />
  );
}
