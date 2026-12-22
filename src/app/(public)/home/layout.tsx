import React from "react";
import {
  getPublicChangelogItems,
  getPublicChangelogBanner,
} from "@/db/data-provider";
import { HubLayoutClient } from "./hub-layout-client";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [changelog, banner] = await Promise.all([
    getPublicChangelogItems(),
    getPublicChangelogBanner(),
  ]);

  return (
    <HubLayoutClient
      initialChangelog={changelog}
      initialBanner={banner}
    >
      {children}
    </HubLayoutClient>
  );
}
