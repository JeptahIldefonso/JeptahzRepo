import fs from "fs";
import path from "path";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import mockArchiveData from "./seeds/mock-archive.json";

export class DatabaseUnavailableError extends Error {
  statusCode = 503;
  constructor(message: string) {
    super(message);
    this.name = "DatabaseUnavailableError";
  }
}

export function getContentMode(): "live" | "static" {
  return process.env.CONTENT_MODE?.trim().toLowerCase() === "static"
    ? "static"
    : "live";
}

function getFirestoreOrNull() {
  const { db, error } = getFirebaseAdmin();
  return { db, error };
}

function requireFirestoreDb() {
  const { db, error } = getFirestoreOrNull();
  if (!db) {
    throw new DatabaseUnavailableError(
      error ||
        "Firebase Firestore is not connected. Verify FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY."
    );
  }
  return db;
}

/**
 * Strips top-level undefined properties because Firestore rejects `undefined` values.
 */
function sanitizeFirestoreFields<T extends object>(obj: T): T {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      clean[key] = value;
    }
  }
  return clean as T;
}

/**
 * Translates legacy local `/uploads/1792751363403-illustrado_portrait.jpg`
 * paths (gitignored on Vercel) to the tracked static asset `/banner-portrait.jpg`.
 */
function normalizeBannerImageUrl(url?: string | null): string {
  if (!url) return "/banner-portrait.jpg";
  if (url === "/uploads/1792751363403-illustrado_portrait.jpg") {
    return "/banner-portrait.jpg";
  }
  return url;
}

export interface AppType {
  id: string;
  title: string;
  slug: string;
  tagline?: string | null;
  description: string | null;
  version?: string | null;
  badge?: string | null;
  category: string;
  carousel_images: Array<{ url: string; caption?: string }>;
  repo_url: string | null;
  gdrive_url: string | null;
  demo_url?: string | null;
  install_instructions: string | null;
  tech_stack: string[];
  sort_order: number;
  is_featured: boolean;
  created_at: string;
}

export interface EntryMediaItem {
  id: string;
  type: "image" | "video";
  url: string;
  caption?: string;
  file_size?: number;
}

export interface EntryAttachedFile {
  id: string;
  name: string;
  size?: string;
  type: "pdf" | "word" | "doc" | "archive" | "file" | "markdown" | "csv" | "code" | string;
  url: string;
}

export interface EntryType {
  id: string;
  title: string;
  slug: string;
  type: "text" | "file" | "link" | "course" | "image" | "idea" | "doc";
  topic_slug: string | null;
  summary: string | null;
  content: string | null;
  file_url?: string | null;
  file_name?: string | null;
  file_size?: number | null;
  external_url?: string | null;
  cover_image_url?: string | null;
  gallery_images?: string[];
  media_items?: EntryMediaItem[];
  attached_files?: EntryAttachedFile[];
  video_url?: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  metadata?: Record<string, any>;
  tags: string[];
  access_level?: string;
  price_usd?: number;
  is_private?: boolean;
  is_pinned?: boolean;
  is_published?: boolean;
  view_count?: number;
  likes_count?: number;
  created_at: string;
}

export interface TopicType {
  slug: string;
  name: string;
  description: string;
  icon?: string;
  sort_order: number;
  is_visible: boolean;
}

export interface SiteSettingsType {
  site_title: string;
  site_tagline: string;
  intro_heading: string;
  intro_subtext: string;
  about_markdown: string;
  contact_email: string;
  social_links: Record<string, string>;
  changelog_banner_image_url?: string | null;
  changelog_banner_title?: string | null;
  changelog_banner_subtitle?: string | null;
  changelog_banner_link_url?: string | null;
  changelog_banner_cta_text?: string | null;
  changelog_banner_is_active?: boolean;
}

export interface ChangelogBannerType {
  image_url: string;
  title: string;
  subtitle: string;
  link_url: string;
  cta_text: string;
  is_active: boolean;
}

export interface ChangelogItem {
  id: string;
  version_tag?: string;
  category: "feature" | "release" | "fix" | "doc" | "system";
  title: string;
  description: string;
  timestamp: string;
  href?: string;
  sort_order: number;
  created_at: string;
}

interface SnapshotShape {
  apps: AppType[];
  entries: EntryType[];
  topics: TopicType[];
  site_settings: SiteSettingsType;
  changelog_items: ChangelogItem[];
}

function readStaticSnapshot(): SnapshotShape {
  try {
    const customPath = process.env.SNAPSHOT_PATH;
    const targetPath = customPath
      ? path.isAbsolute(customPath)
        ? customPath
        : path.join(process.cwd(), customPath)
      : path.join(process.cwd(), "src", "db", "seeds", "mock-archive.json");

    if (fs.existsSync(targetPath)) {
      const raw = fs.readFileSync(targetPath, "utf-8");
      const parsed = JSON.parse(raw) as Partial<SnapshotShape>;
      return {
        apps: (parsed.apps || []) as AppType[],
        entries: (parsed.entries || []) as EntryType[],
        topics: (parsed.topics || []) as TopicType[],
        site_settings: (parsed.site_settings || mockArchiveData.site_settings) as SiteSettingsType,
        changelog_items: (parsed.changelog_items || []) as ChangelogItem[],
      };
    }
  } catch (err) {
    console.warn("[STATIC_SNAPSHOT_READ_WARN]", err);
  }

  return {
    apps: (mockArchiveData.apps || []) as unknown as AppType[],
    entries: (mockArchiveData.entries || []) as unknown as EntryType[],
    topics: (mockArchiveData.topics || []) as unknown as TopicType[],
    site_settings: mockArchiveData.site_settings as unknown as SiteSettingsType,
    changelog_items: ((mockArchiveData as unknown as SnapshotShape).changelog_items || []) as ChangelogItem[],
  };
}

let seedInitPromise: Promise<void> | null = null;

/**
 * Ensures a brand-new empty Firestore instance is seeded once from mock-archive.json.
 * Once `_meta/seed_state` exists, deletions in Firestore stay authoritative and never resurrect seeds.
 */
async function ensureFirestoreInitialized(db: FirebaseFirestore.Firestore): Promise<void> {
  if (!seedInitPromise) {
    seedInitPromise = (async () => {
      try {
        const metaRef = db.collection("_meta").doc("seed_state");
        const metaSnap = await metaRef.get();
        if (metaSnap.exists) return;

        const seed = readStaticSnapshot();
        const batch = db.batch();

        const [appsSnap, entriesSnap, topicsSnap, changelogSnap, settingsSnap] =
          await Promise.all([
            db.collection("apps").limit(1).get(),
            db.collection("entries").limit(1).get(),
            db.collection("topics").limit(1).get(),
            db.collection("changelog_items").limit(1).get(),
            db.collection("site_settings").doc("global").get(),
          ]);

        if (appsSnap.empty) {
          for (const app of seed.apps) {
            batch.set(db.collection("apps").doc(app.id), sanitizeFirestoreFields({ ...app }));
          }
        }
        if (entriesSnap.empty) {
          for (const entry of seed.entries) {
            batch.set(db.collection("entries").doc(entry.id), sanitizeFirestoreFields({ ...entry }));
          }
        }
        if (topicsSnap.empty) {
          for (const topic of seed.topics) {
            batch.set(db.collection("topics").doc(topic.slug), sanitizeFirestoreFields({ ...topic }));
          }
        }
        if (changelogSnap.empty) {
          for (const log of seed.changelog_items) {
            batch.set(
              db.collection("changelog_items").doc(log.id),
              sanitizeFirestoreFields({ ...log })
            );
          }
        }
        if (!settingsSnap.exists) {
          batch.set(
            db.collection("site_settings").doc("global"),
            sanitizeFirestoreFields({
              ...seed.site_settings,
              changelog_banner_image_url: normalizeBannerImageUrl(
                seed.site_settings.changelog_banner_image_url
              ),
            })
          );
        }

        batch.set(metaRef, {
          seededAt: new Date().toISOString(),
          version: 2,
          provider: "firebase-firestore",
        });

        await batch.commit();
      } catch (err) {
        seedInitPromise = null;
        throw err;
      }
    })();
  }
  return seedInitPromise;
}

// ============================================================================
// PRIMARY FIREBASE FIRESTORE READERS (Used by Admin Studio, APIs & Publish)
// ============================================================================

export async function getSiteSettings(): Promise<SiteSettingsType> {
  const seed = readStaticSnapshot();
  const { db } = getFirestoreOrNull();

  if (!db) {
    return {
      ...seed.site_settings,
      changelog_banner_image_url: normalizeBannerImageUrl(
        seed.site_settings.changelog_banner_image_url
      ),
    };
  }

  await ensureFirestoreInitialized(db);
  const snap = await db.collection("site_settings").doc("global").get();
  if (snap.exists) {
    const data = snap.data() as Partial<SiteSettingsType>;
    return {
      site_title: data.site_title || seed.site_settings.site_title,
      site_tagline: data.site_tagline || seed.site_settings.site_tagline,
      intro_heading: data.intro_heading || seed.site_settings.intro_heading,
      intro_subtext: data.intro_subtext || seed.site_settings.intro_subtext,
      about_markdown: data.about_markdown || seed.site_settings.about_markdown,
      contact_email: data.contact_email || seed.site_settings.contact_email,
      social_links: data.social_links || seed.site_settings.social_links,
      changelog_banner_image_url: normalizeBannerImageUrl(
        data.changelog_banner_image_url ?? seed.site_settings.changelog_banner_image_url
      ),
      changelog_banner_title:
        data.changelog_banner_title ?? seed.site_settings.changelog_banner_title,
      changelog_banner_subtitle:
        data.changelog_banner_subtitle ?? seed.site_settings.changelog_banner_subtitle,
      changelog_banner_link_url:
        data.changelog_banner_link_url ?? seed.site_settings.changelog_banner_link_url,
      changelog_banner_cta_text:
        data.changelog_banner_cta_text ?? seed.site_settings.changelog_banner_cta_text,
      changelog_banner_is_active:
        data.changelog_banner_is_active ?? seed.site_settings.changelog_banner_is_active,
    };
  }

  return {
    ...seed.site_settings,
    changelog_banner_image_url: normalizeBannerImageUrl(
      seed.site_settings.changelog_banner_image_url
    ),
  };
}

export async function getChangelogBanner(): Promise<ChangelogBannerType> {
  const settings = await getSiteSettings();
  return {
    image_url: normalizeBannerImageUrl(settings.changelog_banner_image_url),
    title: settings.changelog_banner_title || "DEV LOGS 2026",
    subtitle:
      settings.changelog_banner_subtitle ||
      "Explore student software builds & open-source tools.",
    link_url: settings.changelog_banner_link_url || "/home/apps",
    cta_text: settings.changelog_banner_cta_text || "Explore Projects",
    is_active: settings.changelog_banner_is_active !== false,
  };
}

export async function updateChangelogBanner(
  updates: Partial<ChangelogBannerType>
): Promise<ChangelogBannerType> {
  const db = requireFirestoreDb();
  const current = await getChangelogBanner();
  const next: ChangelogBannerType = {
    image_url:
      updates.image_url !== undefined
        ? normalizeBannerImageUrl(updates.image_url)
        : current.image_url,
    title: updates.title !== undefined ? updates.title : current.title,
    subtitle: updates.subtitle !== undefined ? updates.subtitle : current.subtitle,
    link_url: updates.link_url !== undefined ? updates.link_url : current.link_url,
    cta_text: updates.cta_text !== undefined ? updates.cta_text : current.cta_text,
    is_active: updates.is_active !== undefined ? updates.is_active : current.is_active,
  };

  const dbUpdates = {
    changelog_banner_image_url: next.image_url,
    changelog_banner_title: next.title,
    changelog_banner_subtitle: next.subtitle,
    changelog_banner_link_url: next.link_url,
    changelog_banner_cta_text: next.cta_text,
    changelog_banner_is_active: next.is_active,
    updated_at: new Date().toISOString(),
  };

  await db.collection("site_settings").doc("global").set(dbUpdates, { merge: true });
  return next;
}

export async function getTopics(): Promise<TopicType[]> {
  const { db } = getFirestoreOrNull();
  if (!db) {
    return readStaticSnapshot().topics.filter((t) => t.is_visible !== false);
  }

  await ensureFirestoreInitialized(db);
  const snap = await db.collection("topics").orderBy("sort_order", "asc").get();
  return snap.docs
    .map((doc) => doc.data() as TopicType)
    .filter((t) => t.is_visible !== false);
}

export async function getApps(options?: {
  featuredOnly?: boolean;
  liveOnly?: boolean;
}): Promise<AppType[]> {
  const { db } = getFirestoreOrNull();
  if (!db) {
    if (options?.liveOnly) return [];
    let list = [...readStaticSnapshot().apps];
    if (options?.featuredOnly) {
      list = list.filter((a) => a.is_featured);
    }
    return list.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }

  await ensureFirestoreInitialized(db);
  const snap = await db.collection("apps").get();
  let apps = snap.docs.map((doc) => ({ ...doc.data(), id: doc.id } as AppType));
  if (options?.featuredOnly) {
    apps = apps.filter((a) => a.is_featured);
  }
  apps.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  return apps;
}

export async function getAppBySlug(slug: string): Promise<AppType | null> {
  const { db } = getFirestoreOrNull();
  if (!db) {
    return readStaticSnapshot().apps.find((a) => a.slug === slug) || null;
  }

  await ensureFirestoreInitialized(db);
  const snap = await db.collection("apps").where("slug", "==", slug).limit(1).get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { ...doc.data(), id: doc.id } as AppType;
}

export async function getEntries(options?: {
  topicSlug?: string;
  type?: string;
  query?: string;
  includeUnpublished?: boolean;
  limit?: number;
  liveOnly?: boolean;
}): Promise<EntryType[]> {
  const { db } = getFirestoreOrNull();
  let list: EntryType[];

  if (!db) {
    if (options?.liveOnly) return [];
    list = [...readStaticSnapshot().entries];
  } else {
    await ensureFirestoreInitialized(db);
    const snap = await db.collection("entries").get();
    list = snap.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    })) as EntryType[];
  }

  if (!options?.includeUnpublished) {
    list = list.filter((e) => e.is_published !== false);
  }
  if (options?.type) {
    list = list.filter((e) => e.type === options.type);
  }
  if (options?.topicSlug) {
    list = list.filter((e) => e.topic_slug === options.topicSlug);
  }
  if (options?.query) {
    const q = options.query.toLowerCase();
    list = list.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        (e.summary && e.summary.toLowerCase().includes(q)) ||
        (e.tags && e.tags.some((t: string) => t.toLowerCase().includes(q)))
    );
  }

  list.sort((a, b) => {
    if (a.is_pinned && !b.is_pinned) return -1;
    if (!a.is_pinned && b.is_pinned) return 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  if (options?.limit) {
    list = list.slice(0, options.limit);
  }

  return list;
}

export async function getEntryBySlug(slug: string): Promise<EntryType | null> {
  const { db } = getFirestoreOrNull();
  if (!db) {
    return (
      readStaticSnapshot().entries.find(
        (e) => e.slug === slug && e.is_published !== false
      ) || null
    );
  }

  await ensureFirestoreInitialized(db);
  const snap = await db.collection("entries").where("slug", "==", slug).limit(1).get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  const entry = { ...doc.data(), id: doc.id } as EntryType;
  if (entry.is_published === false) return null;
  return entry;
}

export async function getEntryById(id: string): Promise<EntryType | null> {
  const { db } = getFirestoreOrNull();
  if (!db) {
    return readStaticSnapshot().entries.find((e) => e.id === id) || null;
  }

  await ensureFirestoreInitialized(db);
  const snap = await db.collection("entries").doc(id).get();
  if (!snap.exists) return null;
  return { ...snap.data(), id: snap.id } as EntryType;
}

export async function getAppById(id: string): Promise<AppType | null> {
  const { db } = getFirestoreOrNull();
  if (!db) {
    return readStaticSnapshot().apps.find((a) => a.id === id) || null;
  }

  await ensureFirestoreInitialized(db);
  const snap = await db.collection("apps").doc(id).get();
  if (!snap.exists) return null;
  return { ...snap.data(), id: snap.id } as AppType;
}

export async function getChangelogItems(options?: {
  liveOnly?: boolean;
}): Promise<ChangelogItem[]> {
  const { db } = getFirestoreOrNull();
  let items: ChangelogItem[];

  if (!db) {
    if (options?.liveOnly) return [];
    items = [...readStaticSnapshot().changelog_items];
  } else {
    await ensureFirestoreInitialized(db);
    const snap = await db.collection("changelog_items").get();
    items = snap.docs.map(
      (doc) => ({ ...doc.data(), id: doc.id } as ChangelogItem)
    );
  }

  return items.sort(
    (a, b) =>
      (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

// ============================================================================
// PUBLIC MODE-AWARE READERS (Switch cleanly between Static Snapshot & Live Firebase)
// ============================================================================

export async function getPublicSiteSettings(): Promise<SiteSettingsType> {
  if (getContentMode() === "static") {
    const settings = readStaticSnapshot().site_settings;
    return {
      ...settings,
      changelog_banner_image_url: normalizeBannerImageUrl(
        settings.changelog_banner_image_url
      ),
    };
  }
  return getSiteSettings();
}

export async function getPublicChangelogBanner(): Promise<ChangelogBannerType> {
  if (getContentMode() === "static") {
    const settings = await getPublicSiteSettings();
    return {
      image_url: normalizeBannerImageUrl(settings.changelog_banner_image_url),
      title: settings.changelog_banner_title || "DEV LOGS 2026",
      subtitle:
        settings.changelog_banner_subtitle ||
        "Explore student software builds & open-source tools.",
      link_url: settings.changelog_banner_link_url || "/home/apps",
      cta_text: settings.changelog_banner_cta_text || "Explore Projects",
      is_active: settings.changelog_banner_is_active !== false,
    };
  }
  return getChangelogBanner();
}

export async function getPublicApps(options?: { featuredOnly?: boolean }): Promise<AppType[]> {
  if (getContentMode() === "static") {
    let list = [...readStaticSnapshot().apps];
    if (options?.featuredOnly) {
      list = list.filter((a) => a.is_featured);
    }
    return list.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }
  return getApps(options);
}

export async function getPublicAppBySlug(slug: string): Promise<AppType | null> {
  if (getContentMode() === "static") {
    return readStaticSnapshot().apps.find((a) => a.slug === slug) || null;
  }
  return getAppBySlug(slug);
}

export async function getPublicEntries(options?: {
  topicSlug?: string;
  type?: string;
  query?: string;
  limit?: number;
}): Promise<EntryType[]> {
  if (getContentMode() === "static") {
    let list = readStaticSnapshot().entries.filter((e) => e.is_published !== false);
    if (options?.type) list = list.filter((e) => e.type === options.type);
    if (options?.topicSlug) list = list.filter((e) => e.topic_slug === options.topicSlug);
    if (options?.query) {
      const q = options.query.toLowerCase();
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          (e.summary && e.summary.toLowerCase().includes(q)) ||
          (e.tags && e.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }
    list.sort((a, b) => {
      if (a.is_pinned && !b.is_pinned) return -1;
      if (!a.is_pinned && b.is_pinned) return 1;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
    if (options?.limit) list = list.slice(0, options.limit);
    return list;
  }
  return getEntries({ ...options, includeUnpublished: false });
}

export async function getPublicEntryBySlug(slug: string): Promise<EntryType | null> {
  if (getContentMode() === "static") {
    return (
      readStaticSnapshot().entries.find(
        (e) => e.slug === slug && e.is_published !== false
      ) || null
    );
  }
  return getEntryBySlug(slug);
}

export async function getPublicChangelogItems(): Promise<ChangelogItem[]> {
  if (getContentMode() === "static") {
    return [...readStaticSnapshot().changelog_items].sort(
      (a, b) =>
        (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }
  return getChangelogItems();
}

// ============================================================================
// STRICT FIREBASE MUTATIONS (Zero silent failures / zero RAM-only writes)
// ============================================================================

export async function createEntry(
  entry: Omit<EntryType, "id" | "created_at">
): Promise<EntryType> {
  const db = requireFirestoreDb();
  await ensureFirestoreInitialized(db);

  const baseSlug = entry.slug || `entry-${Date.now()}`;
  let finalSlug = baseSlug;
  const existingSlugSnap = await db
    .collection("entries")
    .where("slug", "==", baseSlug)
    .limit(1)
    .get();
  if (!existingSlugSnap.empty) {
    finalSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  }

  const newId = `entry-${Date.now()}`;
  const newEntry = sanitizeFirestoreFields<EntryType>({
    ...entry,
    id: newId,
    slug: finalSlug,
    created_at: new Date().toISOString(),
    view_count: 0,
    likes_count: 0,
  });

  await db.collection("entries").doc(newId).set(newEntry);
  return newEntry;
}

export async function updateEntry(
  id: string,
  updates: Partial<EntryType>
): Promise<EntryType | null> {
  const db = requireFirestoreDb();
  await ensureFirestoreInitialized(db);

  const docRef = db.collection("entries").doc(id);
  const existing = await docRef.get();
  if (!existing.exists) {
    return null;
  }

  const { id: _ignoreId, ...restUpdates } = updates as Record<string, unknown>;
  const safeUpdates = sanitizeFirestoreFields({
    ...restUpdates,
    updated_at: new Date().toISOString(),
  });

  await docRef.set(safeUpdates, { merge: true });
  const updatedSnap = await docRef.get();
  return { id: updatedSnap.id, ...updatedSnap.data() } as EntryType;
}

export async function deleteEntry(id: string): Promise<boolean> {
  const db = requireFirestoreDb();
  await ensureFirestoreInitialized(db);

  const docRef = db.collection("entries").doc(id);
  const existing = await docRef.get();
  if (!existing.exists) {
    return false;
  }

  await docRef.delete();
  return true;
}

export async function createApp(
  app: Omit<AppType, "id" | "created_at">
): Promise<AppType> {
  const db = requireFirestoreDb();
  await ensureFirestoreInitialized(db);

  const baseSlug = app.slug || `app-${Date.now()}`;
  let finalSlug = baseSlug;
  const existingSlugSnap = await db
    .collection("apps")
    .where("slug", "==", baseSlug)
    .limit(1)
    .get();
  if (!existingSlugSnap.empty) {
    finalSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  }

  const newId = `app-${Date.now()}`;
  const newApp = sanitizeFirestoreFields<AppType>({
    ...app,
    id: newId,
    slug: finalSlug,
    created_at: new Date().toISOString(),
  });

  await db.collection("apps").doc(newId).set(newApp);
  return newApp;
}

export async function updateApp(
  id: string,
  updates: Partial<AppType>
): Promise<AppType | null> {
  const db = requireFirestoreDb();
  await ensureFirestoreInitialized(db);

  const docRef = db.collection("apps").doc(id);
  const existing = await docRef.get();
  if (!existing.exists) {
    return null;
  }

  const { id: _ignoreId, ...restUpdates } = updates as Record<string, unknown>;
  const safeUpdates = sanitizeFirestoreFields({
    ...restUpdates,
    updated_at: new Date().toISOString(),
  });

  await docRef.set(safeUpdates, { merge: true });
  const updatedSnap = await docRef.get();
  return { id: updatedSnap.id, ...updatedSnap.data() } as AppType;
}

export async function deleteApp(id: string): Promise<boolean> {
  const db = requireFirestoreDb();
  await ensureFirestoreInitialized(db);

  const docRef = db.collection("apps").doc(id);
  const existing = await docRef.get();
  if (!existing.exists) {
    return false;
  }

  await docRef.delete();
  return true;
}

export async function createChangelogItem(
  item: Omit<ChangelogItem, "id" | "created_at">
): Promise<ChangelogItem> {
  const db = requireFirestoreDb();
  await ensureFirestoreInitialized(db);

  const newId = `log-${Date.now()}`;
  const newItem = sanitizeFirestoreFields<ChangelogItem>({
    ...item,
    id: newId,
    sort_order: item.sort_order ?? 0,
    created_at: new Date().toISOString(),
  });

  await db.collection("changelog_items").doc(newId).set(newItem);
  return newItem;
}

export async function updateChangelogItem(
  id: string,
  updates: Partial<ChangelogItem>
): Promise<ChangelogItem | null> {
  const db = requireFirestoreDb();
  await ensureFirestoreInitialized(db);

  const docRef = db.collection("changelog_items").doc(id);
  const existing = await docRef.get();
  if (!existing.exists) {
    return null;
  }

  const { id: _ignoreId, ...restUpdates } = updates as Record<string, unknown>;
  const safeUpdates = sanitizeFirestoreFields({
    ...restUpdates,
    updated_at: new Date().toISOString(),
  });

  await docRef.set(safeUpdates, { merge: true });
  const updatedSnap = await docRef.get();
  return { id: updatedSnap.id, ...updatedSnap.data() } as ChangelogItem;
}

export async function deleteChangelogItem(id: string): Promise<boolean> {
  const db = requireFirestoreDb();
  await ensureFirestoreInitialized(db);

  const docRef = db.collection("changelog_items").doc(id);
  const existing = await docRef.get();
  if (!existing.exists) {
    return false;
  }

  await docRef.delete();
  return true;
}
