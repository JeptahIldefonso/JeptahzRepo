"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  GitCommit,
  Mail,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import {
  AppType,
  EntryType,
  ChangelogItem,
  ChangelogBannerType,
} from "@/db/data-provider";
import { AdminManager } from "@/app/(admin)/admin/admin-manager";
import { PublishPanel } from "@/components/admin/publish-panel";
import { InquiriesPanel } from "@/components/admin/inquiries-panel";
import { AuditPanel } from "@/components/admin/audit-panel";

export type StudioView = "content" | "publish" | "inquiries" | "audit";

interface FirebaseStatusBanner {
  connected: boolean;
  projectId: string | null;
  error: string | null;
  contentMode: "live" | "static";
}

interface AdminStudioShellProps {
  initialApps: AppType[];
  initialEntries: EntryType[];
  initialChangelog: ChangelogItem[];
  initialBanner?: ChangelogBannerType;
  initialDbConnected?: boolean;
}

export function AdminStudioShell({
  initialApps,
  initialEntries,
  initialChangelog,
  initialBanner,
  initialDbConnected = true,
}: AdminStudioShellProps) {
  const router = useRouter();
  const [currentView, setCurrentView] = useState<StudioView>("content");
  const [unreadInquiriesCount, setUnreadInquiriesCount] = useState<number>(0);
  const [dbHealth, setDbHealth] = useState<FirebaseStatusBanner | null>(null);

  // Sync initial view from URL query param (?view=publish|inquiries|audit|content)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const viewParam = params.get("view") as StudioView | null;
      if (
        viewParam &&
        ["content", "publish", "inquiries", "audit"].includes(viewParam)
      ) {
        setCurrentView(viewParam);
      }
    }
  }, []);

  // Poll unread inquiries count + verify live Firebase DB connectivity
  useEffect(() => {
    let isMounted = true;
    async function checkStatus() {
      try {
        const [inqRes, pubRes] = await Promise.all([
          fetch("/api/admin/inquiries", { cache: "no-store" }),
          fetch("/api/admin/publish/status", { cache: "no-store" }),
        ]);

        if (inqRes.ok) {
          const data = await inqRes.json();
          if (isMounted && Array.isArray(data.inquiries)) {
            const unread = data.inquiries.filter(
              (i: { status?: string }) => !i.status || i.status === "new"
            ).length;
            setUnreadInquiriesCount(unread);
          }
        }

        if (pubRes.ok) {
          const pub = await pubRes.json();
          if (isMounted && pub.firebase) {
            const connected = Boolean(pub.firebase.connected);
            setDbHealth({
              connected,
              projectId: pub.firebase.projectId || null,
              error: pub.firebase.error || null,
              contentMode: pub.contentMode === "static" ? "static" : "live",
            });
            if (!initialDbConnected && connected) {
              router.refresh();
            }
          }
        }
      } catch {
        // Non-fatal badge update
      }
    }
    checkStatus();
    return () => {
      isMounted = false;
    };
  }, [initialDbConnected, router]);

  const handleSelectView = (view: StudioView) => {
    setCurrentView(view);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (view === "content") {
        url.searchParams.delete("view");
      } else {
        url.searchParams.set("view", view);
      }
      window.history.replaceState({}, "", url.toString());
    }
  };

  const totalContentCount =
    initialEntries.length + initialApps.length + initialChangelog.length;

  return (
    <div className="space-y-6">
      {/* ── Studio Primary Navigation & Domain Switcher ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-editorial italic text-2xl sm:text-3xl font-normal text-fg tracking-tight">
              {currentView === "content" && "Content"}
              {currentView === "publish" && "Publish"}
              {currentView === "inquiries" && "Inquiries"}
              {currentView === "audit" && "Activity Log"}
            </h1>
            {currentView === "content" && (
              <span className="font-mono text-[10px] text-fg-subtle border border-border px-2 py-0.5 rounded-[4px] bg-bg-raised">
                {totalContentCount} {totalContentCount === 1 ? "item" : "items"}
              </span>
            )}
            {currentView === "inquiries" && unreadInquiriesCount > 0 && (
              <span className="font-mono text-[10px] text-fg-subtle border border-border px-2 py-0.5 rounded-[4px] bg-bg-raised">
                {unreadInquiriesCount} new
              </span>
            )}
            {dbHealth && (
              <span
                className={`font-mono text-[10px] px-2 py-0.5 rounded-[4px] border ${
                  dbHealth.connected
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-red-50 text-red-700 border-red-200"
                }`}
                title={dbHealth.error || `Firebase Firestore (${dbHealth.projectId})`}
              >
                {dbHealth.connected
                  ? dbHealth.contentMode === "static"
                    ? "Firebase · Static Public"
                    : "Firebase Live"
                  : "Firebase Disconnected"}
              </span>
            )}
          </div>
          <p className="text-xs text-fg-muted mt-1">
            {currentView === "content" && "Manage entries, projects, links, courses, and changelog."}
            {currentView === "publish" && "Push saved changes to the live site."}
            {currentView === "inquiries" && "Messages sent through the contact form."}
            {currentView === "audit" && "Recent edits, publishes, and system events."}
          </p>
        </div>

        {/* Primary View Switcher Navigation */}
        <nav
          aria-label="Admin Studio Views"
          className="grid grid-cols-4 sm:flex items-center p-1 bg-bg-subtle border border-border rounded-[6px] text-[11px] sm:text-xs font-mono shrink-0 w-full sm:w-auto gap-0.5"
        >
          <button
            onClick={() => handleSelectView("content")}
            className={`flex items-center justify-center space-x-1 sm:space-x-1.5 px-1.5 sm:px-3 py-1.5 rounded-[4px] transition-all cursor-pointer whitespace-nowrap ${
              currentView === "content"
                ? "bg-bg-raised text-fg font-semibold shadow-xs border border-border"
                : "text-fg-subtle hover:text-fg"
            }`}
          >
            <FileText className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>Content</span>
          </button>

          <button
            onClick={() => handleSelectView("publish")}
            className={`flex items-center justify-center space-x-1 sm:space-x-1.5 px-1.5 sm:px-3 py-1.5 rounded-[4px] transition-all cursor-pointer whitespace-nowrap ${
              currentView === "publish"
                ? "bg-bg-raised text-fg font-semibold shadow-xs border border-border"
                : "text-fg-subtle hover:text-fg"
            }`}
          >
            <GitCommit className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>Publish</span>
          </button>

          <button
            onClick={() => handleSelectView("inquiries")}
            className={`flex items-center justify-center space-x-1 sm:space-x-1.5 px-1.5 sm:px-3 py-1.5 rounded-[4px] transition-all cursor-pointer relative whitespace-nowrap ${
              currentView === "inquiries"
                ? "bg-bg-raised text-fg font-semibold shadow-xs border border-border"
                : "text-fg-subtle hover:text-fg"
            }`}
          >
            <Mail className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>Inquiries</span>
            {unreadInquiriesCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-fg text-bg text-[9px] font-bold">
                {unreadInquiriesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => handleSelectView("audit")}
            className={`flex items-center justify-center space-x-1 sm:space-x-1.5 px-1.5 sm:px-3 py-1.5 rounded-[4px] transition-all cursor-pointer whitespace-nowrap ${
              currentView === "audit"
                ? "bg-bg-raised text-fg font-semibold shadow-xs border border-border"
                : "text-fg-subtle hover:text-fg"
            }`}
          >
            <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>Activity</span>
          </button>
        </nav>
      </div>

      {/* ── Firebase Connection Alert (Shown ONLY when DB is disconnected on server) ── */}
      {dbHealth && !dbHealth.connected && (
        <div className="p-3.5 rounded-[6px] bg-red-50 border border-red-200 text-xs text-red-800 font-mono flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1 leading-relaxed">
            <div className="font-semibold">
              Firebase Firestore is not connected in this deployment environment.
            </div>
            <div>
              {dbHealth.error ||
                "Add FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY to Vercel Environment Variables and redeploy."}
            </div>
          </div>
        </div>
      )}

      {/* ── Active Domain Workspace ── */}
      <div className="pt-1">
        {currentView === "content" && (
          <AdminManager
            initialApps={initialApps}
            initialEntries={initialEntries}
            initialChangelog={initialChangelog}
            initialBanner={initialBanner}
          />
        )}

        {currentView === "publish" && (
          <div className="space-y-4">
            <PublishPanel />
          </div>
        )}

        {currentView === "inquiries" && (
          <div className="space-y-4">
            <InquiriesPanel />
          </div>
        )}

        {currentView === "audit" && (
          <div className="space-y-4">
            <AuditPanel />
          </div>
        )}
      </div>
    </div>
  );
}
