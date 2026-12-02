"use client";

import React, { useState, useMemo, useRef, useEffect, useDeferredValue } from "react";
import Link from "next/link";
import NextImage from "next/image";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Edit2,
  Box,
  ExternalLink,
  Check,
  X,
  Search,
  Image as ImageIcon,
  Upload,
  Loader2,
  BookOpen,
  Lightbulb,
  Link2,
  GraduationCap,
  Pin,
  Paperclip,
  Video,
  EyeOff,
  MoreHorizontal,
  Hash,
  Globe,
  GitCommit,
  Database,
  AlertCircle,
  Undo2,
  Redo2,
} from "lucide-react";
import {
  AppType,
  EntryType,
  EntryMediaItem,
  EntryAttachedFile,
  ChangelogItem,
  ChangelogBannerType,
} from "@/db/data-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal, ModalContent } from "@/components/ui/modal";
import { formatDate, slugify } from "@/lib/utils";

interface AdminManagerProps {
  initialApps: AppType[];
  initialEntries: EntryType[];
  initialChangelog?: ChangelogItem[];
  initialBanner?: ChangelogBannerType;
}

type TabType = "docs" | "apps" | "ideas" | "resources" | "courses" | "changelog";

type HistoryAction =
  | {
      kind: "entry";
      op: "create" | "update" | "delete";
      itemId: string;
      before?: EntryType;
      after?: EntryType;
      label: string;
    }
  | {
      kind: "app";
      op: "create" | "update" | "delete";
      itemId: string;
      before?: AppType;
      after?: AppType;
      label: string;
    }
  | {
      kind: "changelog";
      op: "create" | "update" | "delete";
      itemId: string;
      before?: ChangelogItem;
      after?: ChangelogItem;
      label: string;
    }
  | {
      kind: "banner";
      op: "update";
      before: ChangelogBannerType;
      after: ChangelogBannerType;
      label: string;
    };

function stripHistoryMeta<T extends { id?: string; created_at?: string }>(obj: T) {
  const { id: _ignoreId, created_at: _ignoreCreated, ...rest } = obj;
  return rest;
}

function parseResourceSingleBox(text: string) {
  const trimmed = text.trim();
  if (!trimmed) {
    return { title: "", tags: [] as string[], summary: "" };
  }

  let titleLine = "";
  let descLine = "";

  if (trimmed.includes("\n")) {
    const lines = trimmed.split("\n");
    titleLine = lines[0].trim();
    descLine = lines.slice(1).join("\n").trim();
  } else if (trimmed.includes(":") && !trimmed.startsWith("http")) {
    const colonIdx = trimmed.indexOf(":");
    titleLine = trimmed.slice(0, colonIdx).trim();
    descLine = trimmed.slice(colonIdx + 1).trim();
  } else if (trimmed.includes(" - ")) {
    const dashIdx = trimmed.indexOf(" - ");
    titleLine = trimmed.slice(0, dashIdx).trim();
    descLine = trimmed.slice(dashIdx + 3).trim();
  } else if (trimmed.includes(" // ")) {
    const slashIdx = trimmed.indexOf(" // ");
    titleLine = trimmed.slice(0, slashIdx).trim();
    descLine = trimmed.slice(slashIdx + 4).trim();
  } else {
    titleLine = trimmed;
    descLine = "";
  }

  // Extract comma-separated tokens from titleLine for tags & search indexing
  const tokens = titleLine
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    title: titleLine,
    tags: tokens.length > 0 ? tokens : [titleLine].filter(Boolean),
    summary: descLine,
  };
}

function parseAppSingleBox(text: string) {
  const trimmed = text.trim();
  if (!trimmed) {
    return { title: "", category: "Desktop App", description: "" };
  }

  const lines = trimmed.split("\n");
  let title = "";
  let category = "Desktop App";
  let description = "";

  // Check if labeled format is used (Title:, Category:, Description:/Purpose:/Details:)
  const hasLabels = lines.some((l) =>
    /^(?:title|name|project\s*name|category|description|purpose|details)\s*:/i.test(l.trim())
  );

  if (hasLabels) {
    let currentSection: "title" | "category" | "description" | null = null;
    const descLines: string[] = [];

    for (const rawLine of lines) {
      const line = rawLine.trim();
      const titleMatch = line.match(/^(?:title|name|project\s*name)\s*:\s*(.*)$/i);
      const catMatch = line.match(/^category\s*:\s*(.*)$/i);
      const descMatch = line.match(/^(?:description|purpose|details|detailed\s*breakdown\s*\/?\s*purpose)\s*:\s*(.*)$/i);

      if (titleMatch) {
        currentSection = "title";
        title = titleMatch[1].trim();
      } else if (catMatch) {
        currentSection = "category";
        const parsedCat = catMatch[1].trim();
        if (parsedCat) category = parsedCat;
      } else if (descMatch) {
        currentSection = "description";
        if (descMatch[1].trim()) {
          descLines.push(descMatch[1].trim());
        }
      } else {
        if (currentSection === "description") {
          descLines.push(rawLine);
        } else if (currentSection === "title" && !title) {
          title = line;
        } else if (currentSection === "category" && !category) {
          category = line;
        }
      }
    }
    description = descLines.join("\n").trim();
  } else {
    // Unlabeled positional fallback
    title = lines[0]?.trim() || "";
    if (lines.length > 1) {
      const line2 = lines[1]?.trim();
      if (line2 && line2.length < 40) {
        category = line2;
      }
    }
    if (lines.length > 2) {
      description = lines.slice(2).join("\n").trim();
    }
  }

  return {
    title,
    category: category || "Desktop App",
    description,
  };
}

export function AdminManager({
  initialApps,
  initialEntries,
  initialChangelog,
  initialBanner,
}: AdminManagerProps) {
  const router = useRouter();
  const [apps, setApps] = useState<AppType[]>(initialApps);
  const [entries, setEntries] = useState<EntryType[]>(initialEntries);
  const [changelog, setChangelog] = useState<ChangelogItem[]>(initialChangelog || []);
  const [banner, setBanner] = useState<ChangelogBannerType>(
    initialBanner || {
      image_url:
        "/banner-portrait.jpg",
      title: "DEV LOGS 2026",
      subtitle: "Explore student software builds & open-source tools.",
      link_url: "/home/apps",
      cta_text: "Explore Projects",
      is_active: true,
    }
  );
  const [bannerSaving, setBannerSaving] = useState(false);
  const [bannerUploading, setBannerUploading] = useState(false);
  const bannerFileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<TabType>("docs");
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearch = useDeferredValue(searchQuery);
  const isSearching = searchQuery !== deferredSearch;
  const searchInputRef = useRef<HTMLInputElement>(null);
  const savedBannerRef = useRef<ChangelogBannerType>(banner);
  const [undoStack, setUndoStack] = useState<HistoryAction[]>([]);
  const [redoStack, setRedoStack] = useState<HistoryAction[]>([]);
  const [isHistoryBusy, setIsHistoryBusy] = useState(false);

  // Sync local state when Next.js router refreshes server props from Firebase
  useEffect(() => {
    setApps(initialApps);
  }, [initialApps]);

  useEffect(() => {
    setEntries(initialEntries);
  }, [initialEntries]);

  useEffect(() => {
    setChangelog(initialChangelog || []);
  }, [initialChangelog]);

  useEffect(() => {
    if (initialBanner) {
      setBanner(initialBanner);
      savedBannerRef.current = initialBanner;
    }
  }, [initialBanner]);

  const handleUndoRef = useRef<(() => void) | null>(null);
  const handleRedoRef = useRef<(() => void) | null>(null);

  // Shortcuts: '/' to focus search; Ctrl/Cmd+Z to Undo; Ctrl/Cmd+Shift+Z or Ctrl+Y to Redo
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const tag = document.activeElement?.tagName;
      const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (inInput) return;

      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedoRef.current?.();
        } else {
          handleUndoRef.current?.();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedoRef.current?.();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Loading state for upload
  const [uploading, setUploading] = useState(false);

  // ── Drag & drop state for the note modal ──
  const [isDragging, setIsDragging] = useState(false);

  // ── Modals for each dedicated section ──
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<Partial<EntryType> | null>(null);
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
  const [showVideoInput, setShowVideoInput] = useState(false);
  const [showTagInput, setShowTagInput] = useState(false);

  const [appModalOpen, setAppModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<Partial<AppType> | null>(null);
  const [appCombinedText, setAppCombinedText] = useState("");

  const [ideaModalOpen, setIdeaModalOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState<Partial<EntryType> | null>(null);

  const [resourceModalOpen, setResourceModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<Partial<EntryType> | null>(null);
  const [resourceCombinedText, setResourceCombinedText] = useState("");

  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Partial<EntryType> | null>(null);
  const [courseSettingsMenuOpen, setCourseSettingsMenuOpen] = useState(false);
  const [showCourseVideoInput, setShowCourseVideoInput] = useState(false);
  const [showCourseTagInput, setShowCourseTagInput] = useState(false);
  const [isCourseDragging, setIsCourseDragging] = useState(false);
  const coursePhotoFileInputRef = useRef<HTMLInputElement>(null);
  const courseDocFileInputRef = useRef<HTMLInputElement>(null);

  const [changelogModalOpen, setChangelogModalOpen] = useState(false);
  const [editingChangelog, setEditingChangelog] = useState<Partial<ChangelogItem> | null>(null);
  const [changelogForm, setChangelogForm] = useState<{
    title: string;
    version_tag: string;
    category: ChangelogItem["category"];
    timestamp: string;
    description: string;
    href: string;
  }>({
    title: "",
    version_tag: "v1.2.5",
    category: "feature",
    timestamp: "Today",
    description: "",
    href: "/home/docs",
  });

  const photoFileInputRef = useRef<HTMLInputElement>(null);
  const docFileInputRef = useRef<HTMLInputElement>(null);

  const showNotification = (text: string, type: "success" | "error" = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), type === "error" ? 5000 : 3000);
  };

  const recordUndo = (action: HistoryAction) => {
    setUndoStack((prev) => [...prev.slice(-24), action]);
    setRedoStack([]);
  };

  const notifyChangelogSync = () => {
    window.dispatchEvent(new CustomEvent("changelog_updated"));
    try {
      localStorage.setItem("changelog_last_updated", String(Date.now()));
    } catch {}
  };

  const notifyBannerSync = () => {
    window.dispatchEvent(new CustomEvent("changelog_banner_updated"));
    try {
      localStorage.setItem("changelog_banner_last_updated", String(Date.now()));
    } catch {}
  };

  const executeHistoryStep = async (
    action: HistoryAction,
    direction: "undo" | "redo"
  ): Promise<HistoryAction | null> => {
    if (action.kind === "banner") {
      const targetBanner = direction === "undo" ? action.before : action.after;
      const res = await fetch("/api/changelog-banner", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(targetBanner),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.data) {
        throw new Error(data.error || `Failed to ${direction} banner update`);
      }
      setBanner(data.data);
      savedBannerRef.current = data.data;
      notifyBannerSync();
      return action;
    }

    const baseUrl =
      action.kind === "entry"
        ? "/api/entries"
        : action.kind === "app"
        ? "/api/apps"
        : "/api/changelog";

    const isReverseCreate =
      (direction === "undo" && action.op === "create") ||
      (direction === "redo" && action.op === "delete");
    const isRestoreCreate =
      (direction === "undo" && action.op === "delete") ||
      (direction === "redo" && action.op === "create");

    if (isReverseCreate) {
      const res = await fetch(`${baseUrl}/${action.itemId}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || `Failed to ${direction} "${action.label}"`);
      }
      if (action.kind === "entry") {
        setEntries((prev) => prev.filter((item) => item.id !== action.itemId));
      } else if (action.kind === "app") {
        setApps((prev) => prev.filter((item) => item.id !== action.itemId));
      } else {
        setChangelog((prev) => prev.filter((item) => item.id !== action.itemId));
        notifyChangelogSync();
      }
      return action;
    }

    if (isRestoreCreate) {
      const sourceRecord = action.op === "delete" ? action.before : action.after;
      if (!sourceRecord) return null;
      const res = await fetch(baseUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(stripHistoryMeta(sourceRecord)),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.data) {
        throw new Error(data.error || `Failed to ${direction} "${action.label}"`);
      }
      const created = data.data;
      if (action.kind === "entry") {
        setEntries((prev) => [created as EntryType, ...prev]);
        return { ...action, itemId: created.id, [action.op === "delete" ? "before" : "after"]: created };
      } else if (action.kind === "app") {
        setApps((prev) => [...prev, created as AppType]);
        return { ...action, itemId: created.id, [action.op === "delete" ? "before" : "after"]: created };
      } else {
        setChangelog((prev) => [created as ChangelogItem, ...prev]);
        notifyChangelogSync();
        return { ...action, itemId: created.id, [action.op === "delete" ? "before" : "after"]: created };
      }
    }

    // Update revert/reapply
    const targetRecord = direction === "undo" ? action.before : action.after;
    if (!targetRecord) return null;
    const res = await fetch(`${baseUrl}/${action.itemId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(stripHistoryMeta(targetRecord)),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success || !data.data) {
      throw new Error(data.error || `Failed to ${direction} "${action.label}"`);
    }
    const updated = data.data;
    if (action.kind === "entry") {
      setEntries((prev) => prev.map((item) => (item.id === action.itemId ? (updated as EntryType) : item)));
    } else if (action.kind === "app") {
      setApps((prev) => prev.map((item) => (item.id === action.itemId ? (updated as AppType) : item)));
    } else {
      setChangelog((prev) => prev.map((item) => (item.id === action.itemId ? (updated as ChangelogItem) : item)));
      notifyChangelogSync();
    }
    return action;
  };

  const handleUndo = async () => {
    if (isHistoryBusy || undoStack.length === 0) return;
    const target = undoStack[undoStack.length - 1];
    setIsHistoryBusy(true);
    try {
      const nextAction = await executeHistoryStep(target, "undo");
      setUndoStack((prev) => prev.slice(0, -1));
      if (nextAction) {
        setRedoStack((prev) => [...prev.slice(-24), nextAction]);
      }
      showNotification(`Undid: ${target.label}`);
      router.refresh();
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Undo failed", "error");
    } finally {
      setIsHistoryBusy(false);
    }
  };

  const handleRedo = async () => {
    if (isHistoryBusy || redoStack.length === 0) return;
    const target = redoStack[redoStack.length - 1];
    setIsHistoryBusy(true);
    try {
      const nextAction = await executeHistoryStep(target, "redo");
      setRedoStack((prev) => prev.slice(0, -1));
      if (nextAction) {
        setUndoStack((prev) => [...prev.slice(-24), nextAction]);
      }
      showNotification(`Redid: ${target.label}`);
      router.refresh();
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Redo failed", "error");
    } finally {
      setIsHistoryBusy(false);
    }
  };

  handleUndoRef.current = handleUndo;
  handleRedoRef.current = handleRedo;

  // In-app Delete Confirmation Dialog State (replaces window.confirm to avoid browser extension malware false-positives)
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "entry" | "app" | "changelog";
    id: string;
    title: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // -------------------------
  // Categorized Entry Buckets
  // -------------------------
  const docsEntries = useMemo(
    () => entries.filter((e) => e.topic_slug === "docs" || (!e.topic_slug && e.type === "doc")),
    [entries]
  );

  const ideasEntries = useMemo(
    () => entries.filter((e) => e.topic_slug === "ideas" || e.type === "idea"),
    [entries]
  );

  const resourcesEntries = useMemo(
    () => entries.filter((e) => e.topic_slug === "resources" || e.type === "link"),
    [entries]
  );

  const coursesEntries = useMemo(
    () => entries.filter((e) => e.topic_slug === "courses" || e.type === "course"),
    [entries]
  );

  // -------------------------
  // Universal Upload & Ingestion
  // -------------------------
  const processFiles = async (files: File[]) => {
    if (!files.length) return;
    setUploading(true);
    let uploadedCount = 0;

    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();

        if (data.success && data.url) {
          uploadedCount++;
          const ext = file.name.split(".").pop()?.toLowerCase();
          const sizeMb = file.size / (1024 * 1024);
          const sizeStr =
            sizeMb >= 1
              ? `${sizeMb.toFixed(1)} MB`
              : `${Math.round(file.size / 1024)} KB`;

          if (file.type.startsWith("image/")) {
            const newMediaItem: EntryMediaItem = {
              id: `m-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              type: "image",
              url: data.url,
              caption: file.name.replace(/\.[^/.]+$/, ""),
            };
            if (courseModalOpen) {
              setEditingCourse((prev) => ({
                ...prev,
                media_items: [...(prev?.media_items || []), newMediaItem],
              }));
            } else {
              setEditingDoc((prev) => ({
                ...prev,
                media_items: [...(prev?.media_items || []), newMediaItem],
              }));
            }
          } else if (file.type.startsWith("video/")) {
            if (courseModalOpen) {
              setEditingCourse((prev) => ({
                ...prev,
                video_url: data.url,
              }));
            } else {
              setEditingDoc((prev) => ({
                ...prev,
                video_url: data.url,
              }));
            }
          } else {
            // Document, Markdown, CSV, Code, or other data files
            const docType: EntryAttachedFile["type"] =
              ext === "pdf"
                ? "pdf"
                : ext === "doc" || ext === "docx"
                ? "word"
                : ext === "md" || ext === "markdown"
                ? "markdown"
                : ext === "csv"
                ? "csv"
                : ext === "zip" || ext === "tar" || ext === "gz" || ext === "7z" || ext === "rar"
                ? "archive"
                : "file";
            const newFileItem: EntryAttachedFile = {
              id: `f-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              name: file.name,
              url: data.url,
              size: sizeStr,
              type: docType,
            };
            if (courseModalOpen) {
              setEditingCourse((prev) => ({
                ...prev,
                attached_files: [...(prev?.attached_files || []), newFileItem],
              }));
            } else {
              setEditingDoc((prev) => ({
                ...prev,
                attached_files: [...(prev?.attached_files || []), newFileItem],
              }));
            }
          }
        } else {
          showNotification(`Failed to upload "${file.name}": ${data.error || "Upload rejected"}`, "error");
        }
      }

      if (uploadedCount > 0) {
        showNotification(`Attached ${uploadedCount} file${uploadedCount > 1 ? "s" : ""}`);
      }
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setUploading(false);
    }
  };

  // Drag and Drop handlers for Note Creator
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      await processFiles(files);
    }
  };

  // Drag and Drop handlers for Course Creator
  const handleCourseDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsCourseDragging(true);
  };

  const handleCourseDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsCourseDragging(false);
  };

  const handleCourseDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsCourseDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      await processFiles(files);
    }
  };

  // -------------------------
  // 1. NOTES & DOCS CRUD (Social Post Flow)
  // -------------------------
  const handleOpenNewDoc = () => {
    setEditingDoc({
      title: "",
      slug: "",
      type: "doc",
      topic_slug: "docs",
      content: "",
      summary: "",
      tags: [],
      media_items: [],
      attached_files: [],
      video_url: "",
      is_pinned: false,
      is_published: true,
    });
    setSettingsMenuOpen(false);
    setShowVideoInput(false);
    setShowTagInput(false);
    setDocModalOpen(true);
  };

  const handleOpenEditDoc = (doc: EntryType) => {
    setEditingDoc({ ...doc });
    setSettingsMenuOpen(false);
    setShowVideoInput(Boolean(doc.video_url));
    setShowTagInput(Boolean(doc.tags && doc.tags.length > 0));
    setDocModalOpen(true);
  };

  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc || isSaving) return;

    const trimmedContent = editingDoc.content?.trim() || "";
    const derivedTitle =
      editingDoc.title?.trim() ||
      trimmedContent.split("\n")[0]?.slice(0, 50).replace(/[#*`_]/g, "") ||
      "Announcement";

    const payload = {
      ...editingDoc,
      title: derivedTitle,
      slug: editingDoc.slug ? slugify(editingDoc.slug) : slugify(derivedTitle),
      type: "doc",
      topic_slug: "docs",
      content: trimmedContent,
      summary:
        editingDoc.summary ||
        (trimmedContent ? trimmedContent.slice(0, 160).replace(/[#*`_]/g, "") + "..." : ""),
      tags: editingDoc.tags || [],
      media_items: editingDoc.media_items || [],
      attached_files: editingDoc.attached_files || [],
      video_url: editingDoc.video_url || null,
      is_pinned: Boolean(editingDoc.is_pinned),
      is_published: editingDoc.is_published !== false,
    };

    setIsSaving(true);
    try {
      const isEdit = Boolean(editingDoc.id);
      const prevDoc = isEdit ? entries.find((item) => item.id === editingDoc.id) : undefined;
      const res = await fetch(isEdit ? `/api/entries/${editingDoc.id}` : "/api/entries", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.data) {
        showNotification(data.error || `Failed to save post (HTTP ${res.status})`, "error");
        return;
      }

      if (isEdit) {
        setEntries((prev) => prev.map((item) => (item.id === editingDoc.id ? data.data : item)));
        if (prevDoc) {
          recordUndo({
            kind: "entry",
            op: "update",
            itemId: data.data.id,
            before: prevDoc,
            after: data.data,
            label: `Edit "${data.data.title}"`,
          });
        }
        showNotification(`Saved note "${data.data.title}"`);
      } else {
        setEntries((prev) => [data.data, ...prev]);
        recordUndo({
          kind: "entry",
          op: "create",
          itemId: data.data.id,
          after: data.data,
          label: `Create "${data.data.title}"`,
        });
        showNotification(`Created note "${data.data.title}"`);
      }
      setDocModalOpen(false);
      setEditingDoc(null);
      router.refresh();
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Network error while saving post", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // -------------------------
  // 2. PROJECTS (APPS) CRUD
  // -------------------------
  const handleOpenNewApp = () => {
    setEditingApp({
      title: "",
      slug: "",
      description: "",
      category: "Desktop App",
      carousel_images: [],
      repo_url: "",
      gdrive_url: "",
      tech_stack: ["React", "TypeScript"],
      is_featured: false,
    });
    setAppCombinedText("");
    setAppModalOpen(true);
  };

  const handleOpenEditApp = (app: AppType) => {
    setEditingApp({ ...app });
    const titleLine = app.title ? `Title: ${app.title}` : "";
    const catLine = `Category: ${app.category || "Desktop App"}`;
    const descSection = app.description ? `Description:\n${app.description}` : "Description:\n";
    const combined = [titleLine, catLine, descSection].filter(Boolean).join("\n");
    setAppCombinedText(combined);
    setAppModalOpen(true);
  };

  const handleSaveApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const parsed = parseAppSingleBox(appCombinedText);
    const finalTitle = parsed.title || editingApp?.title || "";
    if (!finalTitle) {
      showNotification("Please provide a project name or title.", "error");
      return;
    }

    const payload = {
      ...editingApp,
      title: finalTitle,
      category: parsed.category || editingApp?.category || "Desktop App",
      description: parsed.description || editingApp?.description || "",
      slug: editingApp?.slug ? slugify(editingApp.slug) : slugify(finalTitle),
      tech_stack: editingApp?.tech_stack || [],
      carousel_images: editingApp?.carousel_images || [],
    };

    setIsSaving(true);
    try {
      const isEdit = Boolean(editingApp?.id);
      const prevApp = isEdit ? apps.find((item) => item.id === editingApp!.id) : undefined;
      const res = await fetch(isEdit ? `/api/apps/${editingApp!.id}` : "/api/apps", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.data) {
        showNotification(data.error || `Failed to save project (HTTP ${res.status})`, "error");
        return;
      }

      if (isEdit) {
        setApps((prev) => prev.map((item) => (item.id === editingApp!.id ? data.data : item)));
        if (prevApp) {
          recordUndo({
            kind: "app",
            op: "update",
            itemId: data.data.id,
            before: prevApp,
            after: data.data,
            label: `Edit "${data.data.title}"`,
          });
        }
        showNotification(`Updated project "${data.data.title}"`);
      } else {
        setApps((prev) => [...prev, data.data]);
        recordUndo({
          kind: "app",
          op: "create",
          itemId: data.data.id,
          after: data.data,
          label: `Create "${data.data.title}"`,
        });
        showNotification(`Created project "${data.data.title}"`);
      }
      setAppModalOpen(false);
      setEditingApp(null);
      setAppCombinedText("");
      router.refresh();
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Network error while saving project", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // -------------------------
  // 3. IDEAS & LOGS CRUD
  // -------------------------
  const handleOpenNewIdea = () => {
    setEditingIdea({
      title: "",
      slug: "",
      type: "idea",
      topic_slug: "ideas",
      content: "",
      summary: "",
      tags: ["Idea"],
      is_published: true,
    });
    setIdeaModalOpen(true);
  };

  const handleOpenEditIdea = (idea: EntryType) => {
    setEditingIdea({ ...idea });
    setIdeaModalOpen(true);
  };

  const handleSaveIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingIdea?.title || isSaving) return;

    const payload = {
      ...editingIdea,
      slug: editingIdea.slug ? slugify(editingIdea.slug) : slugify(editingIdea.title),
      type: "idea",
      topic_slug: "ideas",
      summary: editingIdea.summary || (editingIdea.content ? editingIdea.content.slice(0, 150) + "..." : ""),
      is_published: editingIdea.is_published !== false,
      tags: editingIdea.tags || [],
    };

    setIsSaving(true);
    try {
      const isEdit = Boolean(editingIdea.id);
      const prevIdea = isEdit ? entries.find((item) => item.id === editingIdea.id) : undefined;
      const res = await fetch(isEdit ? `/api/entries/${editingIdea.id}` : "/api/entries", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.data) {
        showNotification(data.error || `Failed to save idea (HTTP ${res.status})`, "error");
        return;
      }

      if (isEdit) {
        setEntries((prev) => prev.map((item) => (item.id === editingIdea.id ? data.data : item)));
        if (prevIdea) {
          recordUndo({
            kind: "entry",
            op: "update",
            itemId: data.data.id,
            before: prevIdea,
            after: data.data,
            label: `Edit "${data.data.title}"`,
          });
        }
        showNotification(`Updated idea "${data.data.title}"`);
      } else {
        setEntries((prev) => [data.data, ...prev]);
        recordUndo({
          kind: "entry",
          op: "create",
          itemId: data.data.id,
          after: data.data,
          label: `Create "${data.data.title}"`,
        });
        showNotification(`Created idea "${data.data.title}"`);
      }
      setIdeaModalOpen(false);
      setEditingIdea(null);
      router.refresh();
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Network error while saving idea", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // -------------------------
  // 4. USEFUL LINKS CRUD
  // -------------------------
  const handleOpenNewResource = () => {
    setEditingResource({
      title: "",
      slug: "",
      type: "link",
      topic_slug: "resources",
      external_url: "",
      summary: "",
      content: "",
      tags: [],
      is_pinned: false,
      is_published: true,
    });
    setResourceCombinedText("");
    setResourceModalOpen(true);
  };

  const handleOpenEditResource = (resItem: EntryType) => {
    setEditingResource({ ...resItem });
    const existingTitle = resItem.title || "";
    // If there are tags not already present in the title, append them to keep everything visible & editable in 1 box
    const extraTags = (resItem.tags || []).filter(
      (t) => !existingTitle.toLowerCase().includes(t.toLowerCase())
    );
    const titleLine = extraTags.length > 0 ? `${existingTitle}, ${extraTags.join(", ")}` : existingTitle;
    const descLine = resItem.summary || resItem.content || "";
    const combined = descLine ? `${titleLine}\n${descLine}` : titleLine;
    setResourceCombinedText(combined);
    setResourceModalOpen(true);
  };

  const handleSaveResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const parsed = parseResourceSingleBox(resourceCombinedText);
    const finalTitle = parsed.title || editingResource?.title || "";
    if (!finalTitle) {
      showNotification("Please enter at least a title or search keyword.", "error");
      return;
    }
    if (!editingResource?.external_url) {
      showNotification("Please provide a destination URL.", "error");
      return;
    }

    const payload = {
      ...editingResource,
      title: finalTitle,
      slug: editingResource?.slug
        ? slugify(editingResource.slug)
        : slugify(finalTitle.split(",")[0].trim() || finalTitle),
      type: "link",
      topic_slug: "resources",
      external_url: editingResource?.external_url || null,
      summary: parsed.summary || editingResource?.summary || "",
      content: parsed.summary || editingResource?.content || "",
      is_pinned: Boolean(editingResource?.is_pinned),
      is_published: editingResource?.is_published !== false,
      tags: parsed.tags.length > 0 ? parsed.tags : editingResource?.tags || [],
    };

    setIsSaving(true);
    try {
      const isEdit = Boolean(editingResource?.id);
      const prevResource = isEdit ? entries.find((item) => item.id === editingResource!.id) : undefined;
      const res = await fetch(isEdit ? `/api/entries/${editingResource!.id}` : "/api/entries", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.data) {
        showNotification(data.error || `Failed to save link (HTTP ${res.status})`, "error");
        return;
      }

      if (isEdit) {
        setEntries((prev) => prev.map((item) => (item.id === editingResource!.id ? data.data : item)));
        if (prevResource) {
          recordUndo({
            kind: "entry",
            op: "update",
            itemId: data.data.id,
            before: prevResource,
            after: data.data,
            label: `Edit "${data.data.title}"`,
          });
        }
        showNotification(`Updated link "${data.data.title}"`);
      } else {
        setEntries((prev) => [data.data, ...prev]);
        recordUndo({
          kind: "entry",
          op: "create",
          itemId: data.data.id,
          after: data.data,
          label: `Add "${data.data.title}"`,
        });
        showNotification(`Added link "${data.data.title}"`);
      }
      setResourceModalOpen(false);
      setEditingResource(null);
      setResourceCombinedText("");
      router.refresh();
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Network error while saving link", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // -------------------------
  // 5. COURSES CRUD (Academic Syllabus & Curriculum)
  // -------------------------
  const handleOpenNewCourse = () => {
    setEditingCourse({
      title: "",
      slug: "",
      type: "course",
      topic_slug: "courses",
      content: "",
      summary: "",
      external_url: "",
      tags: ["CS"],
      is_published: true,
      is_pinned: false,
      media_items: [],
      attached_files: [],
      video_url: "",
    });
    setCourseSettingsMenuOpen(false);
    setShowCourseVideoInput(false);
    setShowCourseTagInput(false);
    setCourseModalOpen(true);
  };

  const handleOpenEditCourse = (course: EntryType) => {
    setEditingCourse({
      ...course,
      media_items: course.media_items || [],
      attached_files: course.attached_files || [],
      tags: course.tags || [],
    });
    setCourseSettingsMenuOpen(false);
    setShowCourseVideoInput(!!course.external_url || !!course.video_url);
    setShowCourseTagInput(!!(course.tags && course.tags.length > 0));
    setCourseModalOpen(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse?.title || isSaving) return;

    const payload = {
      ...editingCourse,
      slug: editingCourse.slug ? slugify(editingCourse.slug) : slugify(editingCourse.title),
      type: "course",
      topic_slug: "courses",
      external_url: editingCourse.external_url || null,
      video_url: editingCourse.video_url || null,
      summary: editingCourse.summary || (editingCourse.content ? editingCourse.content.slice(0, 160) + "..." : ""),
      is_published: editingCourse.is_published !== false,
      is_pinned: Boolean(editingCourse.is_pinned),
      tags: editingCourse.tags || [],
      media_items: editingCourse.media_items || [],
      attached_files: editingCourse.attached_files || [],
    };

    setIsSaving(true);
    try {
      const isEdit = Boolean(editingCourse.id);
      const prevCourse = isEdit ? entries.find((item) => item.id === editingCourse.id) : undefined;
      const res = await fetch(isEdit ? `/api/entries/${editingCourse.id}` : "/api/entries", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.data) {
        showNotification(data.error || `Failed to save course (HTTP ${res.status})`, "error");
        return;
      }

      if (isEdit) {
        setEntries((prev) => prev.map((item) => (item.id === editingCourse.id ? data.data : item)));
        if (prevCourse) {
          recordUndo({
            kind: "entry",
            op: "update",
            itemId: data.data.id,
            before: prevCourse,
            after: data.data,
            label: `Edit "${data.data.title}"`,
          });
        }
        showNotification(`Updated course "${data.data.title}"`);
      } else {
        setEntries((prev) => [data.data, ...prev]);
        recordUndo({
          kind: "entry",
          op: "create",
          itemId: data.data.id,
          after: data.data,
          label: `Add "${data.data.title}"`,
        });
        showNotification(`Added course "${data.data.title}"`);
      }
      setCourseModalOpen(false);
      setEditingCourse(null);
      router.refresh();
    } catch (err: unknown) {
      showNotification(err instanceof Error ? err.message : "Network error while saving course", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // -------------------------
  // Universal Deletes (In-app Confirmation Dialog)
  // -------------------------
  const handleDeleteEntry = (id: string, title: string) => {
    setDeleteTarget({ type: "entry", id, title });
  };

  const handleDeleteApp = (id: string, title: string) => {
    setDeleteTarget({ type: "app", id, title });
  };

  const handleDeleteChangelog = (id: string, title: string) => {
    setDeleteTarget({ type: "changelog", id, title });
  };

  const confirmExecuteDelete = async () => {
    if (!deleteTarget) return;
    const { type, id, title } = deleteTarget;
    setIsDeleting(true);

    try {
      if (type === "entry") {
        const snapshot = entries.find((item) => item.id === id);
        const res = await fetch(`/api/entries/${id}`, { method: "DELETE" });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success) {
          setEntries((prev) => prev.filter((item) => item.id !== id));
          if (snapshot) {
            recordUndo({
              kind: "entry",
              op: "delete",
              itemId: id,
              before: snapshot,
              label: `Delete "${title}"`,
            });
          }
          showNotification(`Deleted "${title}"`);
          router.refresh();
        } else {
          showNotification(data.error || `Failed to delete "${title}".`, "error");
        }
      } else if (type === "app") {
        const snapshot = apps.find((item) => item.id === id);
        const res = await fetch(`/api/apps/${id}`, { method: "DELETE" });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success) {
          setApps((prev) => prev.filter((item) => item.id !== id));
          if (snapshot) {
            recordUndo({
              kind: "app",
              op: "delete",
              itemId: id,
              before: snapshot,
              label: `Delete "${title}"`,
            });
          }
          showNotification(`Deleted project "${title}"`);
          router.refresh();
        } else {
          showNotification(data.error || `Failed to delete project "${title}".`, "error");
        }
      } else if (type === "changelog") {
        const snapshot = changelog.find((item) => item.id === id);
        const res = await fetch(`/api/changelog/${id}`, { method: "DELETE" });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success) {
          setChangelog((prev) => prev.filter((item) => item.id !== id));
          if (snapshot) {
            recordUndo({
              kind: "changelog",
              op: "delete",
              itemId: id,
              before: snapshot,
              label: `Delete "${title}"`,
            });
          }
          showNotification(`Deleted "${title}"`);
          notifyChangelogSync();
          router.refresh();
        } else {
          showNotification(data.error || `Failed to delete changelog entry "${title}".`, "error");
        }
      }
    } catch (err: unknown) {
      showNotification(`Network error: ${err instanceof Error ? err.message : "Failed to delete"}`, "error");
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  // -------------------------
  // Changelog Management Handlers
  // -------------------------
  const handleOpenNewChangelog = () => {
    setEditingChangelog(null);
    setChangelogForm({
      title: "",
      version_tag: "v1.2.5",
      category: "feature",
      timestamp: "Today",
      description: "",
      href: "/home/docs",
    });
    setChangelogModalOpen(true);
  };

  const handleOpenEditChangelog = (item: ChangelogItem) => {
    setEditingChangelog(item);
    setChangelogForm({
      title: item.title,
      version_tag: item.version_tag || "",
      category: item.category || "feature",
      timestamp: item.timestamp,
      description: item.description || "",
      href: item.href || "/home/docs",
    });
    setChangelogModalOpen(true);
  };

  const handleSaveChangelog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!changelogForm.title.trim() || isSaving) return;

    const payload = {
      title: changelogForm.title.trim(),
      version_tag: changelogForm.version_tag.trim(),
      category: changelogForm.category,
      timestamp: changelogForm.timestamp.trim() || "Just now",
      description: changelogForm.description.trim(),
      href: changelogForm.href.trim() || "/home/docs",
    };

    setIsSaving(true);
    try {
      const isEdit = Boolean(editingChangelog?.id);
      const prevChangelog = isEdit
        ? changelog.find((item) => item.id === editingChangelog!.id)
        : undefined;
      const res = await fetch(
        isEdit ? `/api/changelog/${editingChangelog!.id}` : "/api/changelog",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.data) {
        showNotification(data.error || `Failed to save changelog (HTTP ${res.status})`, "error");
        return;
      }

      if (isEdit) {
        setChangelog((prev) =>
          prev.map((item) => (item.id === editingChangelog!.id ? data.data : item))
        );
        if (prevChangelog) {
          recordUndo({
            kind: "changelog",
            op: "update",
            itemId: data.data.id,
            before: prevChangelog,
            after: data.data,
            label: `Edit "${data.data.title}"`,
          });
        }
        showNotification(`Updated changelog "${data.data.title}"`);
      } else {
        setChangelog((prev) => [data.data, ...prev]);
        recordUndo({
          kind: "changelog",
          op: "create",
          itemId: data.data.id,
          after: data.data,
          label: `Add "${data.data.title}"`,
        });
        showNotification(`Added changelog "${data.data.title}"`);
      }
      notifyChangelogSync();

      setChangelogModalOpen(false);
      setEditingChangelog(null);
      router.refresh();
    } catch (err: unknown) {
      showNotification(
        err instanceof Error ? err.message : "Network error while saving changelog",
        "error"
      );
    } finally {
      setIsSaving(false);
    }
  };

  // -------------------------
  // Banner Card Management Handlers
  // -------------------------
  const handleBannerImageUpload = async (file: File) => {
    if (!file) return;
    setBannerUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.url) {
        setBanner((prev) => ({ ...prev, image_url: data.url }));
        showNotification("Banner image uploaded successfully");
      } else {
        showNotification(data.error || "Failed to upload banner image", "error");
      }
    } catch {
      showNotification("Upload failed", "error");
    } finally {
      setBannerUploading(false);
    }
  };

  const handleSaveBanner = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setBannerSaving(true);
    try {
      const res = await fetch("/api/changelog-banner", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(banner),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        const prevBanner = savedBannerRef.current;
        setBanner(data.data);
        savedBannerRef.current = data.data;
        recordUndo({
          kind: "banner",
          op: "update",
          before: prevBanner,
          after: data.data,
          label: "Update Sidebar Banner",
        });
        showNotification("Saved sidebar banner");
        notifyBannerSync();
        router.refresh();
      } else {
        showNotification(data.error || "Failed to save banner settings", "error");
      }
    } catch {
      showNotification("Failed to save banner settings", "error");
    } finally {
      setBannerSaving(false);
    }
  };

  // Filter items in active tab based on search query (Optimized with React 19 Concurrent useDeferredValue & activeTab isolation)
  const filteredDocs = useMemo(() => {
    if (activeTab !== "docs" && deferredSearch) return docsEntries;
    const q = deferredSearch.toLowerCase().trim();
    if (!q) return docsEntries;
    return docsEntries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.tags?.some((t) => t.toLowerCase().includes(q))
    );
  }, [docsEntries, deferredSearch, activeTab]);

  const filteredApps = useMemo(() => {
    if (activeTab !== "apps" && deferredSearch) return apps;
    const q = deferredSearch.toLowerCase().trim();
    if (!q) return apps;
    return apps.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        (a.category && a.category.toLowerCase().includes(q)) ||
        (a.description && a.description.toLowerCase().includes(q)) ||
        a.tech_stack?.some((t) => t.toLowerCase().includes(q))
    );
  }, [apps, deferredSearch, activeTab]);

  const filteredIdeas = useMemo(() => {
    if (activeTab !== "ideas" && deferredSearch) return ideasEntries;
    const q = deferredSearch.toLowerCase().trim();
    if (!q) return ideasEntries;
    return ideasEntries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.tags?.some((t) => t.toLowerCase().includes(q))
    );
  }, [ideasEntries, deferredSearch, activeTab]);

  const filteredResources = useMemo(() => {
    if (activeTab !== "resources" && deferredSearch) return resourcesEntries;
    const q = deferredSearch.toLowerCase().trim();
    if (!q) return resourcesEntries;
    return resourcesEntries.filter((e) => {
      if (e.title.toLowerCase().includes(q)) return true;
      if (e.summary && e.summary.toLowerCase().includes(q)) return true;
      if (e.tags?.some((t) => t.toLowerCase().includes(q))) return true;

      // Multi-keyword comma search (e.g. user types "react, web")
      const searchTerms = q.split(",").map((s) => s.trim()).filter(Boolean);
      if (searchTerms.length > 1) {
        return searchTerms.some(
          (term) =>
            e.title.toLowerCase().includes(term) ||
            (e.summary && e.summary.toLowerCase().includes(term)) ||
            e.tags?.some((t) => t.toLowerCase().includes(term))
        );
      }
      return false;
    });
  }, [resourcesEntries, deferredSearch, activeTab]);

  const filteredCourses = useMemo(() => {
    if (activeTab !== "courses" && deferredSearch) return coursesEntries;
    const q = deferredSearch.toLowerCase().trim();
    if (!q) return coursesEntries;
    return coursesEntries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.tags?.some((t) => t.toLowerCase().includes(q))
    );
  }, [coursesEntries, deferredSearch, activeTab]);

  const filteredChangelog = useMemo(() => {
    if (activeTab !== "changelog" && deferredSearch) return changelog;
    const q = deferredSearch.toLowerCase().trim();
    if (!q) return changelog;
    return changelog.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q)) ||
        (c.version_tag && c.version_tag.toLowerCase().includes(q)) ||
        (c.category && c.category.toLowerCase().includes(q))
    );
  }, [changelog, deferredSearch, activeTab]);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {message && (
        <div
          className={`fixed bottom-5 right-5 z-[100] px-4 py-2.5 text-xs font-mono rounded-[6px] shadow-2xl flex items-center space-x-2 max-w-md animate-in fade-in slide-in-from-bottom-2 ${
            message.type === "error"
              ? "bg-red-700 text-white border border-red-500"
              : "bg-black text-white"
          }`}
        >
          {message.type === "error" ? (
            <AlertCircle className="w-4 h-4 text-red-200 shrink-0" />
          ) : (
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* ── Content Studio Category Switcher ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-bg-subtle border border-border rounded-[6px] max-w-full">
          <button
            onClick={() => {
              setActiveTab("docs");
              setSearchQuery("");
            }}
            className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-[4px] text-xs font-mono transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "docs"
                ? "bg-bg-raised text-fg font-semibold shadow-xs border border-border"
                : "text-fg-subtle hover:text-fg"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span>Notes & Docs</span>
            <span className="text-[10px] opacity-75 font-mono ml-0.5">
              ({docsEntries.length})
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab("apps");
              setSearchQuery("");
            }}
            className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-[4px] text-xs font-mono transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "apps"
                ? "bg-bg-raised text-fg font-semibold shadow-xs border border-border"
                : "text-fg-subtle hover:text-fg"
            }`}
          >
            <Box className="w-3.5 h-3.5 shrink-0" />
            <span>Projects</span>
            <span className="text-[10px] opacity-75 font-mono ml-0.5">
              ({apps.length})
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab("ideas");
              setSearchQuery("");
            }}
            className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-[4px] text-xs font-mono transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "ideas"
                ? "bg-bg-raised text-fg font-semibold shadow-xs border border-border"
                : "text-fg-subtle hover:text-fg"
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5 shrink-0" />
            <span>Ideas & Logs</span>
            <span className="text-[10px] opacity-75 font-mono ml-0.5">
              ({ideasEntries.length})
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab("resources");
              setSearchQuery("");
            }}
            className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-[4px] text-xs font-mono transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "resources"
                ? "bg-bg-raised text-fg font-semibold shadow-xs border border-border"
                : "text-fg-subtle hover:text-fg"
            }`}
          >
            <Link2 className="w-3.5 h-3.5 shrink-0" />
            <span>Helpful Links</span>
            <span className="text-[10px] opacity-75 font-mono ml-0.5">
              ({resourcesEntries.length})
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab("courses");
              setSearchQuery("");
            }}
            className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-[4px] text-xs font-mono transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "courses"
                ? "bg-bg-raised text-fg font-semibold shadow-xs border border-border"
                : "text-fg-subtle hover:text-fg"
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span>Courses</span>
            <span className="text-[10px] opacity-75 font-mono ml-0.5">
              ({coursesEntries.length})
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab("changelog");
              setSearchQuery("");
            }}
            className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-[4px] text-xs font-mono transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "changelog"
                ? "bg-bg-raised text-fg font-semibold shadow-xs border border-border"
                : "text-fg-subtle hover:text-fg"
            }`}
          >
            <GitCommit className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            <span>Changelog</span>
            <span className="text-[10px] opacity-75 font-mono ml-0.5">
              ({changelog.length})
            </span>
          </button>
        </div>

        {/* Tab Specific Quick Create Button */}
        <div className="shrink-0 self-start sm:self-auto">
          {activeTab === "docs" && (
            <Button
              size="sm"
              onClick={handleOpenNewDoc}
              className="h-9 px-3.5 text-xs font-medium rounded-[4px] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5 stroke-[2.25]" />
              <span>New Note</span>
            </Button>
          )}
          {activeTab === "apps" && (
            <Button
              size="sm"
              onClick={handleOpenNewApp}
              className="h-9 px-3.5 text-xs font-medium rounded-[4px] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5 stroke-[2.25]" />
              <span>Add Project</span>
            </Button>
          )}
          {activeTab === "ideas" && (
            <Button
              size="sm"
              onClick={handleOpenNewIdea}
              className="h-9 px-3.5 text-xs font-medium rounded-[4px] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5 stroke-[2.25]" />
              <span>New Idea</span>
            </Button>
          )}
          {activeTab === "resources" && (
            <Button
              size="sm"
              onClick={handleOpenNewResource}
              className="h-9 px-3.5 text-xs font-medium rounded-[4px] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5 stroke-[2.25]" />
              <span>Add Link</span>
            </Button>
          )}
          {activeTab === "courses" && (
            <Button
              size="sm"
              onClick={handleOpenNewCourse}
              className="h-9 px-3.5 text-xs font-medium rounded-[4px] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5 stroke-[2.25]" />
              <span>Add Course</span>
            </Button>
          )}
          {activeTab === "changelog" && (
            <Button
              size="sm"
              onClick={handleOpenNewChangelog}
              className="h-9 px-3.5 text-xs font-medium rounded-[4px] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5 stroke-[2.25]" />
              <span>Add Entry</span>
            </Button>
          )}
        </div>
      </div>

      {/* ── Search Toolbar for the Active Tab ── */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          {isSearching ? (
            <Loader2 className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-fg animate-spin" />
          ) : (
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
          )}
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Filter ${activeTab}...`}
            className="w-full bg-bg-raised border border-border pl-8 pr-8 py-1.5 text-xs font-mono text-fg placeholder:text-fg-subtle focus:outline-none focus:border-fg rounded-[6px]"
          />
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-fg-subtle hover:text-fg transition-colors cursor-pointer"
              aria-label="Clear filter"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
              <kbd className="hidden sm:inline-block font-mono text-[9px] text-fg-subtle bg-bg border border-border px-1 py-0.5 rounded">
                /
              </kbd>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-2 shrink-0">
          <div className="flex items-center space-x-1">
            <button
              type="button"
              onClick={handleUndo}
              disabled={isHistoryBusy || undoStack.length === 0}
              title={
                undoStack.length > 0
                  ? `Undo: ${undoStack[undoStack.length - 1].label} (Ctrl+Z)`
                  : "Nothing to undo"
              }
              className="inline-flex items-center space-x-1 px-2.5 py-1.5 text-xs font-mono border border-border rounded-[6px] bg-bg-raised text-fg hover:bg-bg-hover disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Undo</span>
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={isHistoryBusy || redoStack.length === 0}
              title={
                redoStack.length > 0
                  ? `Redo: ${redoStack[redoStack.length - 1].label} (Ctrl+Shift+Z)`
                  : "Nothing to redo"
              }
              className="inline-flex items-center space-x-1 px-2.5 py-1.5 text-xs font-mono border border-border rounded-[6px] bg-bg-raised text-fg hover:bg-bg-hover disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <Redo2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Redo</span>
            </button>
          </div>
          {(() => {
            const count =
              activeTab === "docs"
                ? filteredDocs.length
                : activeTab === "apps"
                ? filteredApps.length
                : activeTab === "ideas"
                ? filteredIdeas.length
                : activeTab === "resources"
                ? filteredResources.length
                : activeTab === "courses"
                ? filteredCourses.length
                : filteredChangelog.length;
            return (
              <div className="text-xs font-mono text-fg-subtle shrink-0">
                <span className="font-semibold text-fg">{count}</span>{" "}
                {count === 1 ? "item" : "items"}
              </div>
            );
          })()}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* TAB 1: NOTES & DOCS (Social Feed Posts on /home/docs) */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {activeTab === "docs" && (
        <div className="space-y-3">
          {filteredDocs.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-border rounded-[8px] text-xs font-mono text-fg-subtle">
              No notes or announcements found. Click &quot;+ New Note&quot; to publish one.
            </div>
          ) : (
            filteredDocs.map((item) => (
              <div
                key={item.id}
                className="border border-border bg-bg-raised p-4 rounded-[8px] hover:border-black/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-2">
                    {item.is_pinned && (
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-[4px] bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-mono font-medium">
                        <Pin className="w-2.5 h-2.5 fill-sky-700" />
                        <span>Pinned</span>
                      </span>
                    )}
                    {!item.is_published && (
                      <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-[4px] bg-neutral-200 text-neutral-700 text-[10px] font-mono">
                        <EyeOff className="w-2.5 h-2.5" />
                        <span>Draft</span>
                      </span>
                    )}
                    <span className="font-medium text-sm text-fg tracking-tight truncate">
                      {item.title}
                    </span>
                    <span className="text-[10px] font-mono text-fg-subtle">
                      {formatDate(item.created_at)}
                    </span>
                  </div>

                  {item.content && (
                    <p className="text-xs text-fg-muted line-clamp-2">{item.content}</p>
                  )}

                  <div className="flex items-center flex-wrap gap-2 pt-0.5 text-[10px] font-mono text-fg-subtle">
                    {item.media_items && item.media_items.length > 0 && (
                      <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-[4px] bg-bg border border-border">
                        <ImageIcon className="w-3 h-3 text-fg-subtle" />
                        <span>{item.media_items.length} photo{item.media_items.length > 1 ? "s" : ""}</span>
                      </span>
                    )}
                    {item.video_url && (
                      <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-[4px] bg-bg border border-border">
                        <Video className="w-3 h-3 text-fg-subtle" />
                        <span>Video attached</span>
                      </span>
                    )}
                    {item.attached_files && item.attached_files.length > 0 && (
                      <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-[4px] bg-bg border border-border">
                        <Paperclip className="w-3 h-3 text-fg-subtle" />
                        <span>{item.attached_files.length} file{item.attached_files.length > 1 ? "s" : ""}</span>
                      </span>
                    )}
                    {item.tags?.map((t) => (
                      <span key={t} className="text-neutral-500 font-sans">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <Link
                    href={`/home/docs#${item.slug}`}
                    target="_blank"
                    className="flex items-center space-x-1 px-2.5 py-1 text-xs font-mono text-fg-subtle hover:text-fg border border-border hover:border-black/30 rounded-[6px] transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>View</span>
                  </Link>
                  <button
                    onClick={() => handleOpenEditDoc(item)}
                    className="p-1.5 text-fg-subtle hover:text-fg border border-border hover:border-black/30 rounded-[6px] transition-colors cursor-pointer"
                    title="Edit Note"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteEntry(item.id, item.title)}
                    className="p-1.5 text-fg-subtle hover:text-red-600 border border-border hover:border-red-200 rounded-[6px] transition-colors cursor-pointer"
                    title="Delete Note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* TAB 2: PROJECTS (Showcase Apps on /home/apps) */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {activeTab === "apps" && (
        <div className="space-y-3">
          {filteredApps.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-border rounded-[8px] text-xs font-mono text-fg-subtle">
              No projects found. Click &quot;+ Add Project&quot; to showcase one.
            </div>
          ) : (
            filteredApps.map((app) => (
              <div
                key={app.id}
                className="border border-border bg-bg-raised p-4 rounded-[8px] hover:border-black/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center space-x-2 flex-wrap">
                    <span className="font-medium text-sm text-fg tracking-tight">{app.title}</span>
                    <Badge variant="subtle" className="text-[10px] rounded-[4px]">
                      {app.category}
                    </Badge>
                  </div>

                  {app.description && (
                    <p className="text-xs text-fg-muted line-clamp-1">
                      {app.description.replace(/[#*`_]/g, "").slice(0, 120)}
                    </p>
                  )}

                  <div className="flex items-center flex-wrap gap-1.5 text-[10px] font-mono text-fg-subtle pt-0.5">
                    {app.carousel_images && app.carousel_images.length > 0 && (
                      <span className="px-1.5 py-0.5 rounded-[4px] bg-bg border border-border">
                        {app.carousel_images.length} frame{app.carousel_images.length > 1 ? "s" : ""}
                      </span>
                    )}
                    {app.tech_stack?.slice(0, 3).map((tech) => (
                      <span key={tech} className="px-1.5 py-0.5 rounded-[4px] bg-bg border border-border">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <Link
                    href={`/home/apps/${app.slug}`}
                    target="_blank"
                    className="flex items-center space-x-1 px-2.5 py-1 text-xs font-mono text-fg-subtle hover:text-fg border border-border hover:border-black/30 rounded-[6px] transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>View</span>
                  </Link>
                  <button
                    onClick={() => handleOpenEditApp(app)}
                    className="p-1.5 text-fg-subtle hover:text-fg border border-border hover:border-black/30 rounded-[6px] transition-colors cursor-pointer"
                    title="Edit Project"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteApp(app.id, app.title)}
                    className="p-1.5 text-fg-subtle hover:text-red-600 border border-border hover:border-red-200 rounded-[6px] transition-colors cursor-pointer"
                    title="Delete Project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* TAB 3: IDEAS & LOGS (Raw Brainstorms on /home/ideas) */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {activeTab === "ideas" && (
        <div className="space-y-3">
          {filteredIdeas.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-border rounded-[8px] text-xs font-mono text-fg-subtle">
              No ideas or dev logs found. Click &quot;+ New Idea&quot; to log a thought.
            </div>
          ) : (
            filteredIdeas.map((idea) => (
              <div
                key={idea.id}
                className="border border-border bg-bg-raised p-4 rounded-[8px] hover:border-black/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center space-x-2 flex-wrap">
                    <span className="font-medium text-sm text-fg tracking-tight">{idea.title}</span>
                    <span className="text-[10px] font-mono text-fg-subtle">
                      {formatDate(idea.created_at)}
                    </span>
                  </div>

                  <p className="text-xs text-fg-muted line-clamp-2">
                    {idea.summary || idea.content?.slice(0, 140)}
                  </p>

                  <div className="flex items-center flex-wrap gap-1.5 text-[10px] font-mono text-fg-subtle pt-0.5">
                    {idea.tags?.map((t) => (
                      <span key={t} className="text-neutral-500 font-sans">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <Link
                    href={`/home/ideas`}
                    target="_blank"
                    className="flex items-center space-x-1 px-2.5 py-1 text-xs font-mono text-fg-subtle hover:text-fg border border-border hover:border-black/30 rounded-[6px] transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>View</span>
                  </Link>
                  <button
                    onClick={() => handleOpenEditIdea(idea)}
                    className="p-1.5 text-fg-subtle hover:text-fg border border-border hover:border-black/30 rounded-[6px] transition-colors cursor-pointer"
                    title="Edit Idea"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteEntry(idea.id, idea.title)}
                    className="p-1.5 text-fg-subtle hover:text-red-600 border border-border hover:border-red-200 rounded-[6px] transition-colors cursor-pointer"
                    title="Delete Idea"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* TAB 4: USEFUL LINKS (Bookmarks on /home/resources) */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {activeTab === "resources" && (
        <div className="space-y-3">
          {filteredResources.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-border rounded-[8px] text-xs font-mono text-fg-subtle">
              No helpful links found. Click &quot;+ Add Link&quot; to save a bookmark.
            </div>
          ) : (
            filteredResources.map((resItem) => (
              <div
                key={resItem.id}
                className="border border-border bg-bg-raised p-4 rounded-[8px] hover:border-black/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center space-x-2 flex-wrap">
                    {resItem.is_pinned && (
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-[4px] bg-[#041a24] text-white text-[10px] font-mono font-medium shadow-2xs">
                        <Pin className="w-2.5 h-2.5 fill-white rotate-45" />
                        <span>Pinned</span>
                      </span>
                    )}
                    <span className="font-medium text-sm text-fg tracking-tight">
                      {resItem.title}
                    </span>
                    {resItem.external_url && (
                      <span className="text-[10px] font-mono text-fg-subtle truncate max-w-xs">
                        ({resItem.external_url})
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-fg-muted line-clamp-2">
                    {resItem.summary || resItem.content}
                  </p>

                  <div className="flex items-center flex-wrap gap-1.5 text-[10px] font-mono text-fg-subtle pt-0.5">
                    {resItem.tags?.map((t) => (
                      <span key={t} className="text-neutral-500 font-sans">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  {resItem.external_url ? (
                    <a
                      href={resItem.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-1 px-2.5 py-1 text-xs font-mono text-fg-subtle hover:text-fg border border-border hover:border-black/30 rounded-[6px] transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Open</span>
                    </a>
                  ) : (
                    <Link
                      href={`/home/resources`}
                      target="_blank"
                      className="flex items-center space-x-1 px-2.5 py-1 text-xs font-mono text-fg-subtle hover:text-fg border border-border hover:border-black/30 rounded-[6px] transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>View</span>
                    </Link>
                  )}
                  <button
                    onClick={() => handleOpenEditResource(resItem)}
                    className="p-1.5 text-fg-subtle hover:text-fg border border-border hover:border-black/30 rounded-[6px] transition-colors cursor-pointer"
                    title="Edit Resource"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteEntry(resItem.id, resItem.title)}
                    className="p-1.5 text-fg-subtle hover:text-red-600 border border-border hover:border-red-200 rounded-[6px] transition-colors cursor-pointer"
                    title="Delete Resource"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* TAB 5: COURSES (Course Guides on /home/courses) */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {activeTab === "courses" && (
        <div className="space-y-3">
          {filteredCourses.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-border rounded-[8px] text-xs font-mono text-fg-subtle">
              No courses found. Click &quot;+ Add Course&quot; to add a course syllabus.
            </div>
          ) : (
            filteredCourses.map((course) => (
              <div
                key={course.id}
                className="border border-border bg-bg-raised p-4 rounded-[8px] hover:border-black/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center space-x-2 flex-wrap">
                    <span className="font-medium text-sm text-fg tracking-tight">
                      {course.title}
                    </span>
                    {course.is_pinned && (
                      <span className="inline-flex items-center space-x-1 text-[10px] font-mono text-sky-700 bg-sky-50 border border-sky-200 px-1.5 py-0.5 rounded-[4px]">
                        <Pin className="w-2.5 h-2.5 fill-sky-700" />
                        <span>Pinned</span>
                      </span>
                    )}
                    <span className="text-[10px] font-mono text-fg-subtle">
                      {formatDate(course.created_at)}
                    </span>
                  </div>

                  <p className="text-xs text-fg-muted line-clamp-2">
                    {course.summary || course.content?.slice(0, 140)}
                  </p>

                  <div className="flex items-center flex-wrap gap-1.5 text-[10px] font-mono text-fg-subtle pt-0.5">
                    {course.tags?.map((t) => (
                      <span key={t} className="text-neutral-500 font-sans">
                        #{t}
                      </span>
                    ))}
                    {course.attached_files && course.attached_files.length > 0 && (
                      <span className="inline-flex items-center space-x-1 text-[10px] text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-[4px]">
                        <Paperclip className="w-2.5 h-2.5" />
                        <span>{course.attached_files.length} doc{course.attached_files.length > 1 ? "s" : ""}</span>
                      </span>
                    )}
                    {course.media_items && course.media_items.length > 0 && (
                      <span className="inline-flex items-center space-x-1 text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-[4px]">
                        <ImageIcon className="w-2.5 h-2.5" />
                        <span>{course.media_items.length} slide{course.media_items.length > 1 ? "s" : ""}</span>
                      </span>
                    )}
                    {course.external_url && (
                      <span className="inline-flex items-center space-x-1 text-[10px] text-neutral-600 bg-neutral-100 border border-neutral-200 px-1.5 py-0.5 rounded-[4px]">
                        <ExternalLink className="w-2.5 h-2.5" />
                        <span>Portal</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <Link
                    href={`/home/courses`}
                    target="_blank"
                    className="flex items-center space-x-1 px-2.5 py-1 text-xs font-mono text-fg-subtle hover:text-fg border border-border hover:border-black/30 rounded-[6px] transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>View</span>
                  </Link>
                  <button
                    onClick={() => handleOpenEditCourse(course)}
                    className="p-1.5 text-fg-subtle hover:text-fg border border-border hover:border-black/30 rounded-[6px] transition-colors cursor-pointer"
                    title="Edit Course"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteEntry(course.id, course.title)}
                    className="p-1.5 text-fg-subtle hover:text-red-600 border border-border hover:border-red-200 rounded-[6px] transition-colors cursor-pointer"
                    title="Delete Course"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* TAB 6: CHANGELOG (Right Floating Panel Entries) */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {activeTab === "changelog" && (
        <div className="space-y-4">
          {/* ── Banner Card Editor ── */}
          <div className="border border-border bg-bg-raised rounded-[10px] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-border gap-2">
              <div>
                <h3 className="font-semibold text-sm text-fg tracking-tight">
                  Sidebar Banner
                </h3>
                <p className="text-xs text-fg-muted mt-0.5">
                  Shown above the changelog on public pages.
                </p>
              </div>

              {/* Active Toggle & Live Link */}
              <div className="flex items-center space-x-3 self-start sm:self-auto">
                <Link
                  href="/home"
                  target="_blank"
                  className="inline-flex items-center space-x-1 font-mono text-[11px] text-fg-subtle hover:text-fg transition-colors"
                >
                  <span>Preview</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
                <span className="text-xs font-mono text-fg-subtle">
                  {banner.is_active ? "Visible" : "Hidden"}
                </span>
                <button
                  type="button"
                  onClick={() => setBanner((prev) => ({ ...prev, is_active: !prev.is_active }))}
                  className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out ${
                    banner.is_active ? "bg-emerald-500" : "bg-neutral-300"
                  }`}
                  title="Toggle banner visibility"
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                      banner.is_active ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Form Inputs (7 cols on lg) */}
              <div className="lg:col-span-7 space-y-3.5">
                {/* Image Upload / Input */}
                <div>
                  <label className="block text-xs font-mono font-semibold text-fg mb-1">
                    Image URL
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={banner.image_url}
                      onChange={(e) => setBanner((prev) => ({ ...prev, image_url: e.target.value }))}
                      placeholder="https://... or upload an image"
                      className="flex-1 px-3 py-1.5 text-xs font-mono border border-border rounded-[6px] bg-bg focus:outline-none focus:border-black"
                    />
                    <button
                      type="button"
                      onClick={() => bannerFileInputRef.current?.click()}
                      disabled={bannerUploading}
                      className="px-3 py-1.5 text-xs font-medium rounded-[6px] border border-border hover:bg-neutral-100 flex items-center space-x-1 cursor-pointer transition-colors shrink-0"
                    >
                      {bannerUploading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>Upload</span>
                    </button>
                    <input
                      ref={bannerFileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleBannerImageUpload(file);
                        e.target.value = "";
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-semibold text-fg mb-1">
                    Button Text
                  </label>
                  <input
                    type="text"
                    value={banner.cta_text}
                    onChange={(e) => setBanner((prev) => ({ ...prev, cta_text: e.target.value }))}
                    placeholder="e.g. Save your seat / Explore"
                    className="w-full px-3 py-1.5 text-xs border border-border rounded-[6px] bg-bg focus:outline-none focus:border-black font-sans"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-semibold text-fg mb-1">
                    Caption
                  </label>
                  <textarea
                    rows={2}
                    value={banner.subtitle}
                    onChange={(e) => setBanner((prev) => ({ ...prev, subtitle: e.target.value }))}
                    placeholder="Short announcement or callout..."
                    className="w-full px-3 py-1.5 text-xs border border-border rounded-[6px] bg-bg focus:outline-none focus:border-black font-sans resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-semibold text-fg mb-1">
                    Link URL
                  </label>
                  <input
                    type="text"
                    value={banner.link_url}
                    onChange={(e) => setBanner((prev) => ({ ...prev, link_url: e.target.value }))}
                    placeholder="e.g. /home/apps or https://github.com/..."
                    className="w-full px-3 py-1.5 text-xs border border-border rounded-[6px] bg-bg focus:outline-none focus:border-black font-mono"
                  />
                </div>

                <div className="pt-1 flex items-center justify-end">
                  <Button
                    type="button"
                    onClick={() => handleSaveBanner()}
                    disabled={bannerSaving}
                    className="h-9 px-4 text-xs font-semibold bg-[#041a24] hover:bg-[#062432] text-white shadow-xs cursor-pointer"
                  >
                    {bannerSaving ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5 mr-1.5" />
                        <span>Save Banner</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Live Preview Card (5 cols on lg) */}
              <div className="lg:col-span-5 space-y-2">
                <div className="text-[11px] font-mono font-semibold text-fg-subtle">
                  Preview
                </div>

                {/* The preview card styled in #041a24 */}
                <div className="rounded-[10px] border border-white/10 bg-[#041a24] text-white overflow-hidden shadow-md max-w-[270px] mx-auto select-none">
                  {banner.image_url ? (
                    <div className="relative w-full h-[130px] bg-[#062432] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={banner.image_url}
                        alt="Banner Preview"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 right-2 p-1 rounded-full bg-black/60 text-white/70 text-[10px] leading-none">
                        ✕
                      </span>
                    </div>
                  ) : (
                    <div className="w-full h-[130px] bg-gradient-to-tr from-[#021017] to-[#0a3547] flex items-center justify-center text-[10px] font-mono text-white/40">
                      No image set
                    </div>
                  )}

                  <div className="p-3 space-y-2">
                    {banner.subtitle && (
                      <p className="text-[11px] text-white/75 font-sans leading-snug line-clamp-2">
                        {banner.subtitle}
                      </p>
                    )}

                    <button
                      type="button"
                      className="w-full h-8 rounded-md bg-white text-[#041a24] font-semibold text-xs flex items-center justify-center space-x-1 shadow-xs cursor-pointer"
                    >
                      <span>{banner.cta_text || "Learn More"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section Divider & Entries Header */}
          <div className="pt-2 flex items-center justify-between">
            <h4 className="text-xs font-mono uppercase text-fg-subtle font-semibold tracking-wider">
              Entries ({filteredChangelog.length})
            </h4>
          </div>

          {filteredChangelog.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-border rounded-[8px] text-xs font-mono text-fg-subtle">
              No changelog entries found. Click &quot;+ Add Entry&quot; to publish your first milestone.
            </div>
          ) : (
            filteredChangelog.map((log) => (
              <div
                key={log.id}
                className="border border-border bg-bg-raised p-4 rounded-[8px] hover:border-black/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center space-x-2 flex-wrap">
                    {log.version_tag && (
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[3px] bg-[#041a24] text-white">
                        {log.version_tag}
                      </span>
                    )}
                    <span className="font-medium text-sm text-fg tracking-tight">
                      {log.title}
                    </span>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded-[3px] bg-neutral-200 text-neutral-700 font-semibold">
                      {log.category}
                    </span>
                    <span className="text-[10px] font-mono text-fg-subtle">
                      {log.timestamp}
                    </span>
                  </div>

                  <p className="text-xs text-fg-muted line-clamp-2">
                    {log.description}
                  </p>

                  {log.href && (
                    <div className="text-[10px] font-mono text-fg-subtle pt-0.5">
                      Target Link: <span className="text-neutral-500">{log.href}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    onClick={() => handleOpenEditChangelog(log)}
                    className="p-1.5 text-fg-subtle hover:text-fg border border-border hover:border-black/30 rounded-[6px] transition-colors cursor-pointer"
                    title="Edit Changelog Entry"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteChangelog(log.id, log.title)}
                    className="p-1.5 text-fg-subtle hover:text-red-600 border border-border hover:border-red-200 rounded-[6px] transition-colors cursor-pointer"
                    title="Delete Changelog Entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 1. DEDICATED FACEBOOK-STYLE POST MODAL: NOTES & DOCS */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <Modal open={docModalOpen} onOpenChange={setDocModalOpen}>
        <ModalContent
          className="max-w-xl p-0 overflow-hidden rounded-[14px] bg-white border border-neutral-300 shadow-2xl"
          title={editingDoc?.id ? "Edit post" : "Create post"}
          headerActions={
            <div className="relative">
              <button
                type="button"
                onClick={() => setSettingsMenuOpen(!settingsMenuOpen)}
                className="p-1.5 rounded-full hover:bg-neutral-100 text-neutral-600 hover:text-black transition-colors cursor-pointer"
                title="Post settings (Pin, Visibility, Slug)"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>

              {/* Three-Dot Settings Popover */}
              {settingsMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setSettingsMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-9 w-64 bg-white border border-neutral-200 shadow-xl rounded-[10px] p-3 z-50 space-y-3 animate-in fade-in zoom-in-95">
                    <div className="font-mono text-[10px] uppercase text-neutral-500 font-semibold tracking-wider">
                      Post Settings
                    </div>

                    {/* Pin Toggle */}
                    <label className="flex items-center justify-between text-xs font-sans cursor-pointer py-1 hover:text-black">
                      <div className="flex items-center space-x-2">
                        <Pin className="w-3.5 h-3.5 text-sky-600" />
                        <span>Pin to top of feed</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={editingDoc?.is_pinned || false}
                        onChange={(e) =>
                          setEditingDoc((prev) => (prev ? { ...prev, is_pinned: e.target.checked } : null))
                        }
                        className="rounded-[3px] accent-black"
                      />
                    </label>

                    {/* Visibility Toggle */}
                    <label className="flex items-center justify-between text-xs font-sans cursor-pointer py-1 border-t border-neutral-100 pt-2 hover:text-black">
                      <div className="flex items-center space-x-2">
                        <Globe className="w-3.5 h-3.5 text-neutral-500" />
                        <span>Published publicly</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={editingDoc?.is_published !== false}
                        onChange={(e) =>
                          setEditingDoc((prev) => (prev ? { ...prev, is_published: e.target.checked } : null))
                        }
                        className="rounded-[3px] accent-black"
                      />
                    </label>

                    {/* URL Slug */}
                    <div className="border-t border-neutral-100 pt-2 space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 uppercase">
                        <span>Custom URL Slug</span>
                      </div>
                      <input
                        type="text"
                        value={editingDoc?.slug || ""}
                        onChange={(e) =>
                          setEditingDoc((prev) => (prev ? { ...prev, slug: e.target.value } : null))
                        }
                        placeholder="auto-generated-from-title"
                        className="w-full bg-neutral-50 border border-neutral-200 px-2.5 py-1 text-xs font-mono rounded-[4px] focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          }
        >
          {editingDoc && (
            <form
              onSubmit={handleSaveDoc}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className="flex flex-col max-h-[82vh] relative"
            >
              {/* Drag & Drop Visual Overlay */}
              {isDragging && (
                <div className="absolute inset-0 z-30 bg-sky-500/10 border-2 border-dashed border-sky-500 backdrop-blur-2xs rounded-[12px] flex flex-col items-center justify-center pointer-events-none animate-in fade-in duration-150">
                  <Upload className="w-10 h-10 text-sky-600 animate-bounce mb-2" />
                  <span className="font-semibold text-sm text-sky-800">
                    Drop photos, videos, or documents here
                  </span>
                  <span className="text-xs text-sky-600 mt-1">
                    Auto-attaches directly to your post
                  </span>
                </div>
              )}

              {/* Scrollable Post Content Body */}
              <div className="overflow-y-auto px-5 py-3 space-y-3 flex-1">
                {/* Author row (FB style) */}
                <div className="flex items-center space-x-3 pt-1">
                  <div className="w-10 h-10 rounded-full overflow-hidden shadow-xs shrink-0 ring-1 ring-black/10 select-none">
                    <NextImage
                      src="/avatar.png"
                      alt="Jeptah Ildefonso"
                      width={40}
                      height={40}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-[#041a24] leading-tight">
                      Jeptah Ildefonso
                    </div>
                    <div className="flex items-center space-x-1.5 mt-0.5">
                      <span className="inline-flex items-center space-x-1 text-[11px] font-mono text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded-[4px]">
                        <Globe className="w-3 h-3 text-neutral-500" />
                        <span>Public Feed</span>
                      </span>
                      {editingDoc.is_pinned && (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-mono text-sky-700 bg-sky-50 border border-sky-200 px-1.5 py-0.5 rounded-[4px]">
                          <Pin className="w-2.5 h-2.5 fill-sky-700" />
                          <span>Pinned</span>
                        </span>
                      )}
                      {!editingDoc.is_published && (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-mono text-neutral-600 bg-neutral-200 px-1.5 py-0.5 rounded-[4px]">
                          <EyeOff className="w-2.5 h-2.5" />
                          <span>Draft</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Optional Headline / Title Input */}
                <input
                  type="text"
                  value={editingDoc.title || ""}
                  onChange={(e) => setEditingDoc({ ...editingDoc, title: e.target.value })}
                  placeholder="Post title or headline (optional)..."
                  className="w-full text-base font-semibold text-[#041a24] placeholder:text-neutral-400 border-none bg-transparent px-0 py-1 focus:outline-none focus:ring-0"
                />

                {/* Primary Post Textarea (What's on your mind?) */}
                <textarea
                  rows={4}
                  value={editingDoc.content || ""}
                  onChange={(e) => setEditingDoc({ ...editingDoc, content: e.target.value })}
                  placeholder="What's on your mind, Jeptah? Write an announcement, note, or dev log..."
                  className="w-full text-sm text-[#041a24] placeholder:text-neutral-400 border-none bg-transparent px-0 py-1 focus:outline-none focus:ring-0 resize-none font-sans leading-relaxed"
                />

                {/* Attached Media Previews (Photos Mosaic - Full Uncropped View) */}
                {editingDoc.media_items && editingDoc.media_items.length > 0 && (
                  <div className="pt-2">
                    <div
                      className={`grid gap-2.5 ${
                        editingDoc.media_items.length === 1
                          ? "grid-cols-1"
                          : editingDoc.media_items.length === 2
                          ? "grid-cols-2"
                          : "grid-cols-3"
                      }`}
                    >
                      {editingDoc.media_items.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="relative group rounded-[10px] overflow-hidden border border-neutral-200 bg-neutral-100/60 flex items-center justify-center p-1"
                        >
                          <img
                            src={item.url}
                            alt={item.caption || "Attached photo"}
                            className="w-full h-auto max-h-[460px] object-contain rounded-[6px] block"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setEditingDoc((prev) => ({
                                ...prev,
                                media_items: (prev?.media_items || []).filter((_, i) => i !== idx),
                              }));
                            }}
                            className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/75 hover:bg-red-600 text-white shadow-md transition-all cursor-pointer"
                            title="Remove photo"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Attached Video Preview */}
                {editingDoc.video_url && (
                  <div className="flex items-center justify-between p-2.5 bg-neutral-50 border border-neutral-200 rounded-[8px] text-xs font-mono">
                    <div className="flex items-center space-x-2 truncate">
                      <Video className="w-4 h-4 text-rose-500 shrink-0" />
                      <span className="truncate text-neutral-700">{editingDoc.video_url}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingDoc({ ...editingDoc, video_url: "" })}
                      className="p-1 text-neutral-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="Remove video"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Attached Document Files Preview (PDF, Word, etc.) */}
                {editingDoc.attached_files && editingDoc.attached_files.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {editingDoc.attached_files.map((file, idx) => (
                      <div
                        key={file.id || idx}
                        className="flex items-center justify-between p-2.5 bg-neutral-50 border border-neutral-200 rounded-[8px] text-xs font-mono"
                      >
                        <div className="flex items-center space-x-2.5 truncate">
                          <span
                            className={`uppercase font-bold px-1.5 py-0.5 rounded text-[10px] ${
                              file.type === "pdf" || file.name.endsWith(".pdf")
                                ? "bg-red-100 text-red-700"
                                : file.type === "word" || file.name.endsWith(".docx") || file.name.endsWith(".doc")
                                ? "bg-blue-100 text-blue-700"
                                : file.type === "markdown" || file.name.endsWith(".md") || file.name.endsWith(".markdown")
                                ? "bg-purple-100 text-purple-700"
                                : file.type === "csv" || file.name.endsWith(".csv")
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-neutral-200 text-neutral-700"
                            }`}
                          >
                            {file.name.split(".").pop() || file.type}
                          </span>
                          <span className="truncate font-sans font-medium text-black">
                            {file.name}
                          </span>
                          {file.size && <span className="text-neutral-500">({file.size})</span>}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDoc((prev) => ({
                              ...prev,
                              attached_files: (prev?.attached_files || []).filter((_, i) => i !== idx),
                            }));
                          }}
                          className="p-1 text-neutral-400 hover:text-red-600 transition-colors cursor-pointer"
                          title="Remove file"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Optional Inline Video Link Input */}
                {showVideoInput && (
                  <div className="flex items-center gap-2 p-2 bg-neutral-100 rounded-[8px] animate-in fade-in">
                    <Video className="w-4 h-4 text-rose-500 shrink-0" />
                    <input
                      type="url"
                      value={editingDoc.video_url || ""}
                      onChange={(e) => setEditingDoc({ ...editingDoc, video_url: e.target.value })}
                      placeholder="Paste MP4 video or YouTube URL..."
                      className="flex-1 bg-transparent text-xs font-mono focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowVideoInput(false)}
                      className="text-neutral-400 hover:text-black cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Optional Inline Hashtags Input */}
                {showTagInput && (
                  <div className="flex items-center gap-2 p-2 bg-neutral-100 rounded-[8px] animate-in fade-in">
                    <Hash className="w-4 h-4 text-amber-600 shrink-0" />
                    <input
                      type="text"
                      value={editingDoc.tags?.join(", ") || ""}
                      onChange={(e) =>
                        setEditingDoc({
                          ...editingDoc,
                          tags: e.target.value
                            .split(",")
                            .map((s) => s.trim().replace(/^#/, ""))
                            .filter(Boolean),
                        })
                      }
                      placeholder="Hashtags separated by comma (e.g. Algorithms, DistributedSystems)..."
                      className="flex-1 bg-transparent text-xs font-mono focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowTagInput(false)}
                      className="text-neutral-400 hover:text-black cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* ── Facebook-style "Add to your post" toolbar ── */}
              <div className="px-5 py-2.5 border-t border-neutral-200 bg-neutral-50/70 flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-700">Add to your note</span>

                <div className="flex items-center space-x-1">
                  {/* Photo / Video upload trigger */}
                  <button
                    type="button"
                    onClick={() => photoFileInputRef.current?.click()}
                    title="Photo / Video"
                    className="p-2 rounded-full hover:bg-neutral-200/80 text-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </button>
                  <input
                    ref={photoFileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      processFiles(files);
                      e.target.value = "";
                    }}
                  />

                  {/* Document / File attachment trigger */}
                  <button
                    type="button"
                    onClick={() => docFileInputRef.current?.click()}
                    title="Attach Files (Markdown, CSV, PDF, Documents, Code, etc.)"
                    className="p-2 rounded-full hover:bg-neutral-200/80 text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    <Paperclip className="w-5 h-5" />
                  </button>
                  <input
                    ref={docFileInputRef}
                    type="file"
                    accept="*/*"
                    multiple
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      processFiles(files);
                      e.target.value = "";
                    }}
                  />

                  {/* Video URL Link trigger */}
                  <button
                    type="button"
                    onClick={() => setShowVideoInput(!showVideoInput)}
                    title="Add Video Link"
                    className="p-2 rounded-full hover:bg-neutral-200/80 text-rose-500 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <Video className="w-5 h-5" />
                  </button>

                  {/* Hashtags trigger */}
                  <button
                    type="button"
                    onClick={() => setShowTagInput(!showTagInput)}
                    title="Add Hashtags"
                    className="p-2 rounded-full hover:bg-neutral-200/80 text-amber-600 hover:text-amber-700 transition-colors cursor-pointer"
                  >
                    <Hash className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Bottom Post Button */}
              <div className="p-4 bg-white border-t border-neutral-100">
                <button
                  type="submit"
                  disabled={
                    uploading ||
                    isSaving ||
                    (!editingDoc.content && !editingDoc.title && !editingDoc.media_items?.length)
                  }
                  className="w-full py-2.5 rounded-[8px] bg-black text-white text-sm font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm cursor-pointer flex items-center justify-center space-x-2"
                >
                  {uploading || isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                      <span>{isSaving ? "Saving..." : "Uploading..."}</span>
                    </>
                  ) : (
                    <>
                      <Database className="w-4 h-4 mr-1.5 text-emerald-400" />
                      <span>{editingDoc.id ? "Save Note" : "Create Note"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </ModalContent>
      </Modal>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 2. DEDICATED MODAL: PROJECTS / SHOWCASE APPS */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <Modal open={appModalOpen} onOpenChange={setAppModalOpen}>
        <ModalContent
          className="max-w-2xl p-0 overflow-hidden rounded-[14px] bg-white border border-neutral-300 shadow-2xl"
          title={editingApp?.id ? "Edit Project" : "Add Project"}
        >
          {editingApp && (
            <form onSubmit={handleSaveApp} className="space-y-4 p-5 max-h-[85vh] overflow-y-auto">
              {/* Structured Details Box */}
              <div className="space-y-1.5">
                <label className="block font-mono text-[11px] uppercase text-fg font-medium">
                  Project Details *
                </label>
                <textarea
                  rows={7}
                  required
                  value={appCombinedText}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAppCombinedText(val);
                    const parsed = parseAppSingleBox(val);
                    setEditingApp((prev) =>
                      prev
                        ? {
                            ...prev,
                            title: parsed.title,
                            category: parsed.category,
                            description: parsed.description,
                          }
                        : null
                    );
                  }}
                  placeholder={"Title: VibeAlarm\nCategory: Desktop App\nDescription:\nA lightweight desktop app for reminders and calendar alerts."}
                  className="w-full bg-bg border border-border px-3 py-2.5 text-xs text-fg rounded-[6px] focus:outline-none focus:border-black/50 font-sans leading-relaxed resize-y min-h-[140px]"
                />
                <p className="text-[11px] text-fg-subtle font-sans">
                  Format: <code className="font-mono text-[10px] bg-neutral-100 px-1 py-0.5 rounded">Title:</code>,{" "}
                  <code className="font-mono text-[10px] bg-neutral-100 px-1 py-0.5 rounded">Category:</code>,{" "}
                  <code className="font-mono text-[10px] bg-neutral-100 px-1 py-0.5 rounded">Description:</code> (or one section per line).
                </p>
              </div>

              {/* Compact Parsed Confirmation */}
              {appCombinedText.trim() && (
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono px-3 py-2 rounded-[6px] border border-border bg-neutral-50">
                  <span className="text-fg-subtle text-[10px]">Parsed:</span>
                  <span className="font-semibold text-fg">
                    {parseAppSingleBox(appCombinedText).title || "Untitled"}
                  </span>
                  <span className="text-fg-subtle">·</span>
                  <span className="text-fg-muted">{parseAppSingleBox(appCombinedText).category}</span>
                </div>
              )}

              {/* Links (GitHub & GDrive) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-mono text-[11px] uppercase text-fg font-medium">GitHub URL</label>
                  <input
                    type="url"
                    value={editingApp.repo_url || ""}
                    onChange={(e) => setEditingApp({ ...editingApp, repo_url: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full bg-bg border border-border px-3 py-2 text-xs font-mono text-fg rounded-[6px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-mono text-[11px] uppercase text-fg font-medium">Download URL (Google Drive)</label>
                  <input
                    type="url"
                    value={editingApp.gdrive_url || ""}
                    onChange={(e) => setEditingApp({ ...editingApp, gdrive_url: e.target.value })}
                    placeholder="https://drive.google.com/..."
                    className="w-full bg-bg border border-border px-3 py-2 text-xs font-mono text-fg rounded-[6px]"
                  />
                </div>
              </div>

              {/* Tech Stack (optional) */}
              <div className="space-y-1">
                <label className="font-mono text-[11px] uppercase text-fg font-medium">
                  Tech Stack
                </label>
                <input
                  type="text"
                  value={editingApp.tech_stack?.join(", ") || ""}
                  onChange={(e) =>
                    setEditingApp({
                      ...editingApp,
                      tech_stack: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  placeholder="Comma separated, e.g. React, Rust, SQLite"
                  className="w-full bg-bg border border-border px-3 py-2 text-xs font-mono text-fg rounded-[6px]"
                />
              </div>

              {/* Screenshot Upload Zone */}
              <div className="space-y-3 p-4 bg-neutral-50/80 border border-dashed border-neutral-300 hover:border-black/40 rounded-[10px] transition-all">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-2">
                    <ImageIcon className="w-4 h-4 text-black" />
                    <span className="font-mono text-xs uppercase text-fg font-semibold tracking-wider">
                      Screenshots ({editingApp.carousel_images?.length || 0})
                    </span>
                  </div>

                  <label className="inline-flex items-center justify-center space-x-2 px-3.5 py-1.5 text-xs font-mono font-medium bg-black text-white hover:opacity-90 rounded-[6px] cursor-pointer transition-opacity shadow-2xs shrink-0">
                    {uploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{uploading ? "Uploading..." : "Upload Screenshots"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      disabled={uploading}
                      onChange={async (e) => {
                        const files = Array.from(e.target.files || []);
                        if (files.length > 0) {
                          setUploading(true);
                          try {
                            for (const file of files) {
                              const formData = new FormData();
                              formData.append("file", file);
                              const res = await fetch("/api/upload", { method: "POST", body: formData });
                              const data = await res.json().catch(() => ({}));
                              if (res.ok && data.success && data.url) {
                                setEditingApp((prev) => ({
                                  ...prev,
                                  carousel_images: [
                                    ...(prev?.carousel_images || []),
                                    {
                                      url: data.url,
                                      caption: file.name.replace(/\.[^/.]+$/, ""),
                                    },
                                  ],
                                }));
                              } else {
                                showNotification(
                                  data.error || `Failed to upload "${file.name}"`,
                                  "error"
                                );
                              }
                            }
                          } catch (uploadErr: unknown) {
                            showNotification(
                              uploadErr instanceof Error ? uploadErr.message : "Upload failed",
                              "error"
                            );
                          } finally {
                            setUploading(false);
                          }
                        }
                      }}
                    />
                  </label>
                </div>

                {editingApp.carousel_images && editingApp.carousel_images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-neutral-200">
                    {editingApp.carousel_images.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative group border border-neutral-200 rounded-[8px] overflow-hidden bg-white shadow-2xs p-1"
                      >
                        <img
                          src={img.url}
                          alt={img.caption || `Frame ${idx + 1}`}
                          className="w-full h-24 object-contain rounded-[4px] bg-neutral-50"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setEditingApp((prev) => ({
                              ...prev,
                              carousel_images: (prev?.carousel_images || []).filter((_, i) => i !== idx),
                            }));
                          }}
                          className="absolute top-2 right-2 p-1 bg-black/75 text-white rounded-[4px] hover:bg-red-600 transition-colors cursor-pointer"
                          title="Remove screenshot"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <span className="block text-[10px] font-mono text-neutral-500 truncate px-1 pt-1">
                          {img.caption || `Frame ${idx + 1}`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-border pt-4 flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setAppModalOpen(false)}
                  className="rounded-[6px] cursor-pointer"
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={isSaving} className="rounded-[6px] cursor-pointer flex items-center space-x-1.5">
                  {isSaving ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Database className="w-3.5 h-3.5 mr-1 text-emerald-400" />}
                  <span>{isSaving ? "Saving..." : editingApp.id ? "Save Project" : "Add Project"}</span>
                </Button>
              </div>
            </form>
          )}
        </ModalContent>
      </Modal>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 3. DEDICATED MODAL: IDEAS & LOGS */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <Modal open={ideaModalOpen} onOpenChange={setIdeaModalOpen}>
        <ModalContent
          className="max-w-lg p-0 overflow-hidden rounded-[14px] bg-white border border-neutral-300 shadow-2xl"
          title={editingIdea?.id ? "Edit Idea" : "New Idea"}
        >
          {editingIdea && (
            <form onSubmit={handleSaveIdea} className="space-y-4 p-5 max-h-[80vh] overflow-y-auto">
              <div className="space-y-1">
                <label className="font-mono text-[11px] uppercase text-fg font-medium">Title *</label>
                <input
                  type="text"
                  required
                  value={editingIdea.title || ""}
                  onChange={(e) => setEditingIdea({ ...editingIdea, title: e.target.value })}
                  placeholder="e.g. Peer-to-Peer Academic Syllabus Vault"
                  className="w-full bg-bg border border-border px-3 py-2 text-sm text-fg rounded-[6px]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[11px] uppercase text-fg font-medium">
                  Notes *
                </label>
                <textarea
                  rows={6}
                  required
                  value={editingIdea.content || ""}
                  onChange={(e) => setEditingIdea({ ...editingIdea, content: e.target.value })}
                  placeholder="Outline the idea, problem, or next steps..."
                  className="w-full bg-bg border border-border px-3 py-2 text-sm text-fg rounded-[6px] font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[11px] uppercase text-fg font-medium">
                  Tags
                </label>
                <input
                  type="text"
                  value={editingIdea.tags?.join(", ") || ""}
                  onChange={(e) =>
                    setEditingIdea({
                      ...editingIdea,
                      tags: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  placeholder="Comma separated, e.g. P2P, OpenSource, Idea"
                  className="w-full bg-bg border border-border px-3 py-1.5 text-xs font-mono text-fg rounded-[6px]"
                />
              </div>

              <div className="border-t border-border pt-4 flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIdeaModalOpen(false)}
                  className="rounded-[6px] cursor-pointer"
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={isSaving} className="rounded-[6px] cursor-pointer flex items-center space-x-1.5">
                  {isSaving ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Database className="w-3.5 h-3.5 mr-1 text-emerald-400" />}
                  <span>{isSaving ? "Saving..." : editingIdea.id ? "Save Idea" : "Create Idea"}</span>
                </Button>
              </div>
            </form>
          )}
        </ModalContent>
      </Modal>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 4. DEDICATED MODAL: USEFUL LINKS */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <Modal open={resourceModalOpen} onOpenChange={setResourceModalOpen}>
        <ModalContent
          className="max-w-lg p-0 overflow-hidden rounded-[14px] bg-white border border-neutral-300 shadow-2xl"
          title={editingResource?.id ? "Edit Link" : "Add Link"}
        >
          {editingResource && (
            <form onSubmit={handleSaveResource} className="space-y-4 p-5 max-h-[85vh] overflow-y-auto">
              <div className="space-y-1">
                <label className="font-mono text-[11px] uppercase text-fg font-medium block">
                  URL *
                </label>
                <input
                  type="url"
                  required
                  value={editingResource.external_url || ""}
                  onChange={(e) =>
                    setEditingResource({ ...editingResource, external_url: e.target.value })
                  }
                  placeholder="https://github.com/..."
                  className="w-full bg-bg border border-border px-3 py-2 text-xs font-mono text-fg rounded-[6px] focus:outline-none focus:border-black/50"
                />
              </div>

              {/* Combined Title & Description */}
              <div className="space-y-1.5">
                <label className="block font-mono text-[11px] uppercase text-fg font-medium">
                  Title &amp; Summary *
                </label>
                <textarea
                  rows={5}
                  required
                  value={resourceCombinedText}
                  onChange={(e) => {
                    const val = e.target.value;
                    setResourceCombinedText(val);
                    const parsed = parseResourceSingleBox(val);
                    setEditingResource((prev) =>
                      prev
                        ? {
                            ...prev,
                            title: parsed.title,
                            tags: parsed.tags,
                            summary: parsed.summary,
                            content: parsed.summary,
                          }
                        : null
                    );
                  }}
                  placeholder={"React 19, Documentation, Web Dev\nOfficial documentation and interactive guides."}
                  className="w-full bg-bg border border-border px-3 py-2.5 text-xs text-fg rounded-[6px] focus:outline-none focus:border-black/50 font-sans leading-relaxed resize-y min-h-[120px]"
                />
                <p className="text-[11px] text-fg-subtle font-sans">
                  Line 1: comma-separated title keywords. Next lines: summary.
                </p>
              </div>

              {/* Compact Parsed Tags Strip */}
              {resourceCombinedText.trim() && (
                <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-[6px] border border-border bg-neutral-50 text-xs">
                  <span className="font-mono text-[10px] text-fg-subtle">
                    Tags ({parseResourceSingleBox(resourceCombinedText).tags.length}):
                  </span>
                  {parseResourceSingleBox(resourceCombinedText).tags.map((tag, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center px-1.5 py-0.5 rounded-[4px] text-[10px] font-mono bg-white border border-border text-fg"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Pin link toggle */}
              <div className="flex items-center justify-between p-2.5 bg-neutral-50 border border-neutral-200 rounded-[6px] text-xs font-mono">
                <label className="flex items-center space-x-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={Boolean(editingResource.is_pinned)}
                    onChange={(e) =>
                      setEditingResource({ ...editingResource, is_pinned: e.target.checked })
                    }
                    className="rounded accent-black cursor-pointer"
                  />
                  <span className="text-fg font-medium">Pin link to top</span>
                </label>
                {editingResource.is_pinned && (
                  <span className="inline-flex items-center space-x-1 text-[10px] font-mono text-white bg-[#041a24] px-1.5 py-0.5 rounded-[4px]">
                    <Pin className="w-2.5 h-2.5 fill-white rotate-45" />
                    <span>Pinned</span>
                  </span>
                )}
              </div>

              <div className="border-t border-border pt-4 flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setResourceModalOpen(false)}
                  className="rounded-[6px] cursor-pointer"
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={isSaving} className="rounded-[6px] cursor-pointer flex items-center space-x-1.5">
                  {isSaving ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Database className="w-3.5 h-3.5 mr-1 text-emerald-400" />}
                  <span>{isSaving ? "Saving..." : editingResource.id ? "Save Link" : "Add Link"}</span>
                </Button>
              </div>
            </form>
          )}
        </ModalContent>
      </Modal>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 5. DEDICATED MODAL: COURSES (Academic Syllabus & Curriculum) */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <Modal open={courseModalOpen} onOpenChange={setCourseModalOpen}>
        <ModalContent
          className="max-w-xl p-0 overflow-hidden rounded-[14px] bg-white border border-neutral-300 shadow-2xl"
          title={editingCourse?.id ? "Edit Course" : "Add Course"}
          headerActions={
            <div className="relative flex items-center space-x-1">
              <button
                type="button"
                onClick={() => setCourseSettingsMenuOpen(!courseSettingsMenuOpen)}
                className="p-1.5 rounded-full hover:bg-neutral-100 text-neutral-600 hover:text-black transition-colors cursor-pointer"
                title="Course Settings (Pin, Publish, Slug)"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {/* Course Settings Popover */}
              {courseSettingsMenuOpen && editingCourse && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setCourseSettingsMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-8 z-50 w-64 bg-white border border-neutral-200 rounded-[10px] shadow-xl p-3 space-y-3 animate-in fade-in zoom-in-95">
                    <div className="font-mono text-[10px] uppercase font-bold text-neutral-400 tracking-wider">
                      Course Guide Settings
                    </div>

                    {/* Pin to top */}
                    <label className="flex items-center justify-between text-xs cursor-pointer hover:bg-neutral-50 p-1.5 rounded-[6px]">
                      <span className="flex items-center space-x-2 font-medium text-black">
                        <Pin className="w-3.5 h-3.5 text-sky-600" />
                        <span>Pin to top of Curricula</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={Boolean(editingCourse.is_pinned)}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, is_pinned: e.target.checked })
                        }
                        className="rounded border-neutral-300 text-black focus:ring-black"
                      />
                    </label>

                    {/* Published status */}
                    <label className="flex items-center justify-between text-xs cursor-pointer hover:bg-neutral-50 p-1.5 rounded-[6px]">
                      <span className="flex items-center space-x-2 font-medium text-black">
                        <Globe className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Published Publicly</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={editingCourse.is_published !== false}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, is_published: e.target.checked })
                        }
                        className="rounded border-neutral-300 text-black focus:ring-black"
                      />
                    </label>

                    {/* Custom slug */}
                    <div className="pt-2 border-t border-neutral-100 space-y-1">
                      <label className="font-mono text-[10px] text-neutral-500 uppercase">
                        Custom URL Slug
                      </label>
                      <input
                        type="text"
                        value={editingCourse.slug || ""}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, slug: e.target.value })
                        }
                        placeholder="e.g. cs162-operating-systems"
                        className="w-full bg-neutral-50 border border-neutral-200 px-2 py-1 text-xs font-mono rounded-[4px] focus:outline-none focus:bg-white"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          }
        >
          {editingCourse && (
            <form
              onSubmit={handleSaveCourse}
              onDragOver={handleCourseDragOver}
              onDragLeave={handleCourseDragLeave}
              onDrop={handleCourseDrop}
              className="flex flex-col max-h-[82vh] relative"
            >
              {/* Drag & Drop Visual Overlay */}
              {isCourseDragging && (
                <div className="absolute inset-0 z-30 bg-sky-500/10 border-2 border-dashed border-sky-500 backdrop-blur-2xs rounded-[12px] flex flex-col items-center justify-center pointer-events-none animate-in fade-in duration-150">
                  <Upload className="w-10 h-10 text-sky-600 animate-bounce mb-2" />
                  <span className="font-semibold text-sm text-sky-800">
                    Drop course slides, syllabus PDFs, or materials here
                  </span>
                  <span className="text-xs text-sky-600 mt-1">
                    Auto-attaches directly to this curriculum guide
                  </span>
                </div>
              )}

              {/* Scrollable Course Content Body */}
              <div className="overflow-y-auto px-5 py-3 space-y-3 flex-1">
                {/* Academic Instructor Banner */}
                <div className="flex items-center space-x-3 pt-1">
                  <div className="w-10 h-10 rounded-full overflow-hidden shadow-xs shrink-0 ring-1 ring-black/10 select-none">
                    <NextImage
                      src="/avatar.png"
                      alt="Jeptah Ildefonso"
                      width={40}
                      height={40}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-[#041a24] leading-tight">
                      Jeptah Ildefonso
                    </div>
                    <div className="flex items-center space-x-1.5 mt-0.5">
                      <span className="inline-flex items-center space-x-1 text-[11px] font-mono text-neutral-700 bg-neutral-100 px-2 py-0.5 rounded-[4px]">
                        <BookOpen className="w-3 h-3 text-neutral-600" />
                        <span>CS Curriculum</span>
                      </span>
                      {editingCourse.is_pinned && (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-mono text-sky-700 bg-sky-50 border border-sky-200 px-1.5 py-0.5 rounded-[4px]">
                          <Pin className="w-2.5 h-2.5 fill-sky-700" />
                          <span>Pinned</span>
                        </span>
                      )}
                      {!editingCourse.is_published && (
                        <span className="inline-flex items-center space-x-1 text-[10px] font-mono text-neutral-600 bg-neutral-200 px-1.5 py-0.5 rounded-[4px]">
                          <EyeOff className="w-2.5 h-2.5" />
                          <span>Draft</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Course Code & Title Headline Input */}
                <input
                  type="text"
                  required
                  value={editingCourse.title || ""}
                  onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                  placeholder="Course Code & Title (e.g. CS 162: Operating Systems & System Programming)..."
                  className="w-full text-base font-semibold text-[#041a24] placeholder:text-neutral-400 border-none bg-transparent px-0 py-1 focus:outline-none focus:ring-0"
                />

                {/* Syllabus / Curriculum Roadmaps Body */}
                <textarea
                  rows={4}
                  value={editingCourse.content || ""}
                  onChange={(e) => setEditingCourse({ ...editingCourse, content: e.target.value })}
                  placeholder="Syllabus overview, core lecture roadmaps, recommended textbooks, prerequisite concepts, and study notes (Markdown supported)..."
                  className="w-full text-sm text-[#041a24] placeholder:text-neutral-400 border-none bg-transparent px-0 py-1 focus:outline-none focus:ring-0 resize-none font-sans leading-relaxed"
                />

                {/* Attached Diagrams / Lecture Slides Preview Mosaic (Uncropped) */}
                {editingCourse.media_items && editingCourse.media_items.length > 0 && (
                  <div className="pt-2">
                    <div
                      className={`grid gap-2.5 ${
                        editingCourse.media_items.length === 1
                          ? "grid-cols-1"
                          : editingCourse.media_items.length === 2
                          ? "grid-cols-2"
                          : "grid-cols-3"
                      }`}
                    >
                      {editingCourse.media_items.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="relative group rounded-[10px] overflow-hidden border border-neutral-200 bg-neutral-100/60 flex items-center justify-center p-1"
                        >
                          <img
                            src={item.url}
                            alt={item.caption || "Course diagram/slide"}
                            className="w-full h-auto max-h-[460px] object-contain rounded-[6px] block"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCourse((prev) => ({
                                ...prev,
                                media_items: (prev?.media_items || []).filter((_, i) => i !== idx),
                              }));
                            }}
                            className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/75 hover:bg-red-600 text-white shadow-md transition-all cursor-pointer"
                            title="Remove slide"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Attached Course Documents Preview (PDF, Word, Zip) */}
                {editingCourse.attached_files && editingCourse.attached_files.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {editingCourse.attached_files.map((file, idx) => (
                      <div
                        key={file.id || idx}
                        className="flex items-center justify-between p-2.5 bg-neutral-50 border border-neutral-200 rounded-[8px] text-xs font-mono"
                      >
                        <div className="flex items-center space-x-2.5 truncate">
                          <span
                            className={`uppercase font-bold px-1.5 py-0.5 rounded text-[10px] ${
                              file.type === "pdf" || file.name.endsWith(".pdf")
                                ? "bg-red-100 text-red-700"
                                : file.type === "word" || file.name.endsWith(".docx") || file.name.endsWith(".doc")
                                ? "bg-blue-100 text-blue-700"
                                : file.type === "markdown" || file.name.endsWith(".md") || file.name.endsWith(".markdown")
                                ? "bg-purple-100 text-purple-700"
                                : file.type === "csv" || file.name.endsWith(".csv")
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-neutral-200 text-neutral-700"
                            }`}
                          >
                            {file.name.split(".").pop() || file.type}
                          </span>
                          <span className="truncate font-sans font-medium text-black">
                            {file.name}
                          </span>
                          {file.size && <span className="text-neutral-500">({file.size})</span>}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCourse((prev) => ({
                              ...prev,
                              attached_files: (prev?.attached_files || []).filter((_, i) => i !== idx),
                            }));
                          }}
                          className="p-1 text-neutral-400 hover:text-red-600 transition-colors cursor-pointer"
                          title="Remove file"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Optional External Course Portal / Video Link Input */}
                {showCourseVideoInput && (
                  <div className="flex items-center gap-2 p-2 bg-neutral-100 rounded-[8px] animate-in fade-in">
                    <ExternalLink className="w-4 h-4 text-blue-600 shrink-0" />
                    <input
                      type="url"
                      value={editingCourse.external_url || ""}
                      onChange={(e) => setEditingCourse({ ...editingCourse, external_url: e.target.value })}
                      placeholder="External course portal or syllabus URL (e.g. https://cs162.org)..."
                      className="flex-1 bg-transparent text-xs font-mono focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCourseVideoInput(false)}
                      className="text-neutral-400 hover:text-black cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Optional Course Tags / Topic Codes Input */}
                {showCourseTagInput && (
                  <div className="flex items-center gap-2 p-2 bg-neutral-100 rounded-[8px] animate-in fade-in">
                    <Hash className="w-4 h-4 text-amber-600 shrink-0" />
                    <input
                      type="text"
                      value={editingCourse.tags?.join(", ") || ""}
                      onChange={(e) =>
                        setEditingCourse({
                          ...editingCourse,
                          tags: e.target.value
                            .split(",")
                            .map((s) => s.trim().replace(/^#/, ""))
                            .filter(Boolean),
                        })
                      }
                      placeholder="Course tags & topics (e.g. CS162, OperatingSystems, Concurrency, C)..."
                      className="flex-1 bg-transparent text-xs font-mono focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCourseTagInput(false)}
                      className="text-neutral-400 hover:text-black cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* ── Toolbar: "Add course materials" ── */}
              <div className="px-5 py-2.5 border-t border-neutral-200 bg-neutral-50/70 flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-700">Add course materials</span>

                <div className="flex items-center space-x-1">
                  {/* Diagram / Slide trigger */}
                  <button
                    type="button"
                    onClick={() => coursePhotoFileInputRef.current?.click()}
                    title="Upload Lecture Slides / Diagrams"
                    className="p-2 rounded-full hover:bg-neutral-200/80 text-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </button>
                  <input
                    ref={coursePhotoFileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      processFiles(files);
                      e.target.value = "";
                    }}
                  />

                  {/* Document / Syllabus attachment trigger */}
                  <button
                    type="button"
                    onClick={() => courseDocFileInputRef.current?.click()}
                    title="Attach Syllabus / Files (Markdown, CSV, PDF, etc.)"
                    className="p-2 rounded-full hover:bg-neutral-200/80 text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    <Paperclip className="w-5 h-5" />
                  </button>
                  <input
                    ref={courseDocFileInputRef}
                    type="file"
                    accept="*/*"
                    multiple
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      processFiles(files);
                      e.target.value = "";
                    }}
                  />

                  {/* Course Portal Link trigger */}
                  <button
                    type="button"
                    onClick={() => setShowCourseVideoInput(!showCourseVideoInput)}
                    title="Add Course Portal Link"
                    className="p-2 rounded-full hover:bg-neutral-200/80 text-indigo-600 hover:text-indigo-700 transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </button>

                  {/* Course Codes & Topic Tags trigger */}
                  <button
                    type="button"
                    onClick={() => setShowCourseTagInput(!showCourseTagInput)}
                    title="Add Course Codes & Topics"
                    className="p-2 rounded-full hover:bg-neutral-200/80 text-amber-600 hover:text-amber-700 transition-colors cursor-pointer"
                  >
                    <Hash className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Bottom Post Button */}
              <div className="p-4 bg-white border-t border-neutral-100">
                <button
                  type="submit"
                  disabled={uploading || isSaving || (!editingCourse.title && !editingCourse.content)}
                  className="w-full py-2.5 rounded-[8px] bg-black text-white text-sm font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm cursor-pointer flex items-center justify-center space-x-2"
                >
                  {uploading || isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                      <span>{isSaving ? "Saving..." : "Uploading..."}</span>
                    </>
                  ) : (
                    <>
                      <Database className="w-4 h-4 mr-1.5 text-emerald-400" />
                      <span>{editingCourse.id ? "Save Course" : "Add Course"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </ModalContent>
      </Modal>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 6. DEDICATED CHANGELOG ENTRY MODAL */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <Modal open={changelogModalOpen} onOpenChange={setChangelogModalOpen}>
        <ModalContent
          className="max-w-lg p-0 overflow-hidden rounded-[14px] bg-white border border-neutral-300 shadow-2xl"
          title={editingChangelog?.id ? "Edit Entry" : "New Entry"}
        >
          <form onSubmit={handleSaveChangelog} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-mono font-semibold text-neutral-700 mb-1">
                Headline / Title *
              </label>
              <input
                type="text"
                required
                value={changelogForm.title}
                onChange={(e) =>
                  setChangelogForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g. Unified GitHub profile avatar across platform"
                className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-[6px] focus:outline-none focus:border-black font-sans"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono font-semibold text-neutral-700 mb-1">
                  Version / Tag
                </label>
                <input
                  type="text"
                  value={changelogForm.version_tag}
                  onChange={(e) =>
                    setChangelogForm((prev) => ({ ...prev, version_tag: e.target.value }))
                  }
                  placeholder="e.g. v1.2.5 or FEATURE"
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-[6px] focus:outline-none focus:border-black font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-neutral-700 mb-1">
                  Category
                </label>
                <select
                  value={changelogForm.category}
                  onChange={(e) =>
                    setChangelogForm((prev) => ({
                      ...prev,
                      category: e.target.value as ChangelogItem["category"],
                    }))
                  }
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-[6px] focus:outline-none focus:border-black font-mono bg-white cursor-pointer"
                >
                  <option value="feature">Feature</option>
                  <option value="release">Release</option>
                  <option value="fix">Fix</option>
                  <option value="doc">Documentation</option>
                  <option value="system">System</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono font-semibold text-neutral-700 mb-1">
                  Date Label
                </label>
                <input
                  type="text"
                  value={changelogForm.timestamp}
                  onChange={(e) =>
                    setChangelogForm((prev) => ({ ...prev, timestamp: e.target.value }))
                  }
                  placeholder="e.g. Today, Oct 23, 8 hours ago"
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-[6px] focus:outline-none focus:border-black font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-neutral-700 mb-1">
                  Link (Optional)
                </label>
                <input
                  type="text"
                  value={changelogForm.href}
                  onChange={(e) =>
                    setChangelogForm((prev) => ({ ...prev, href: e.target.value }))
                  }
                  placeholder="e.g. /home/docs"
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-[6px] focus:outline-none focus:border-black font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold text-neutral-700 mb-1">
                Summary
              </label>
              <textarea
                rows={3}
                value={changelogForm.description}
                onChange={(e) =>
                  setChangelogForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Briefly describe what changed..."
                className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-[6px] focus:outline-none focus:border-black font-sans resize-none"
              />
            </div>

            <div className="pt-3 border-t border-neutral-100 flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setChangelogModalOpen(false)}
                className="px-3.5 py-2 text-xs font-mono rounded-[6px] border border-neutral-300 hover:bg-neutral-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 text-xs font-semibold rounded-[6px] bg-[#041a24] text-white hover:bg-[#062432] transition-colors cursor-pointer shadow-xs flex items-center space-x-1.5 disabled:opacity-40"
              >
                {isSaving ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Database className="w-3.5 h-3.5 mr-1 text-emerald-400" />}
                <span>{isSaving ? "Saving..." : editingChangelog?.id ? "Save Entry" : "Add Entry"}</span>
              </button>
            </div>
          </form>
        </ModalContent>
      </Modal>

      {/* Accessible In-App Delete Confirmation Modal (Theme-Cohesive Raw Luxury Design) */}
      <Modal open={Boolean(deleteTarget)} onOpenChange={(open) => !open && !isDeleting && setDeleteTarget(null)}>
        <ModalContent className="max-w-md p-6 bg-bg-raised border border-border rounded-[8px] shadow-2xl">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-red-50 border border-red-200 flex items-center justify-center shrink-0 mt-0.5">
                <Trash2 className="w-4 h-4 text-red-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-fg font-sans">
                  Delete {deleteTarget?.type === "app" ? "Project" : deleteTarget?.type === "changelog" ? "Changelog Entry" : "Item"}?
                </h3>
                <p className="text-xs text-fg-muted">
                  Delete <span className="font-semibold text-fg">&ldquo;{deleteTarget?.title}&rdquo;</span>? This cannot be undone.
                </p>
              </div>
            </div>

            <div className="pt-3 flex items-center justify-end space-x-2 border-t border-border">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-mono font-medium rounded-[6px] border border-border bg-bg hover:bg-bg-hover text-fg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmExecuteDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-mono font-semibold rounded-[6px] bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer flex items-center space-x-1.5 shadow-xs"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </ModalContent>
      </Modal>
    </div>
  );
}
