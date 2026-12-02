import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import { getStorage, Storage } from "firebase-admin/storage";

let app: App | null = null;
let db: Firestore | null = null;
let storage: Storage | null = null;
let lastInitError: string | null = null;

function stripWrappingQuotes(value: string | undefined): string {
  if (!value) return "";
  let trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function normalizePrivateKey(rawKey: string | undefined): string {
  let cleaned = stripWrappingQuotes(rawKey);
  if (!cleaned) return "";
  // Support double-escaped newlines (`\\n`) and single-escaped (`\n`) from Vercel UI
  cleaned = cleaned.replace(/\\\\n/g, "\n").replace(/\\n/g, "\n").replace(/\r\n/g, "\n");
  return cleaned;
}

export interface FirebaseHealthStatus {
  configured: boolean;
  connected: boolean;
  projectId: string | null;
  storageBucket: string | null;
  error: string | null;
}

export function getFirebaseAdmin() {
  const projectId = stripWrappingQuotes(process.env.FIREBASE_PROJECT_ID);
  const clientEmail = stripWrappingQuotes(process.env.FIREBASE_CLIENT_EMAIL);
  const privateKey = normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY);
  const storageBucket = stripWrappingQuotes(process.env.FIREBASE_STORAGE_BUCKET);

  if (!projectId || !clientEmail || !privateKey) {
    const missing = [
      !projectId ? "FIREBASE_PROJECT_ID" : null,
      !clientEmail ? "FIREBASE_CLIENT_EMAIL" : null,
      !privateKey ? "FIREBASE_PRIVATE_KEY" : null,
    ].filter(Boolean);
    lastInitError = `Missing environment variables: ${missing.join(", ")}`;
    return { app: null, db: null, storage: null, bucket: null, error: lastInitError };
  }

  if (!privateKey.includes("BEGIN PRIVATE KEY")) {
    lastInitError = "FIREBASE_PRIVATE_KEY does not appear to be a valid PEM private key.";
    return { app: null, db: null, storage: null, bucket: null, error: lastInitError };
  }

  if (!getApps().length) {
    try {
      app = initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
        storageBucket: storageBucket || undefined,
      });
      lastInitError = null;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      lastInitError = `Firebase initialization error: ${msg}`;
      console.error("[FIREBASE_ADMIN_INIT_ERROR]", msg);
      return { app: null, db: null, storage: null, bucket: null, error: lastInitError };
    }
  } else {
    app = getApps()[0];
  }

  try {
    db = getFirestore(app);
    storage = getStorage(app);
    const bucket = storageBucket ? storage.bucket(storageBucket) : null;
    return { app, db, storage, bucket, error: null };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    lastInitError = `Firebase service error: ${msg}`;
    console.error("[FIREBASE_ADMIN_SERVICE_ERROR]", msg);
    return { app: null, db: null, storage: null, bucket: null, error: lastInitError };
  }
}

export async function getFirebaseHealth(): Promise<FirebaseHealthStatus> {
  const projectId = stripWrappingQuotes(process.env.FIREBASE_PROJECT_ID) || null;
  const storageBucket = stripWrappingQuotes(process.env.FIREBASE_STORAGE_BUCKET) || null;
  const { db: firestoreDb, error } = getFirebaseAdmin();

  if (!firestoreDb) {
    return {
      configured: Boolean(projectId),
      connected: false,
      projectId,
      storageBucket,
      error: error || lastInitError || "Firebase Firestore is not configured.",
    };
  }

  try {
    await firestoreDb.collection("site_settings").limit(1).get();
    return {
      configured: true,
      connected: true,
      projectId,
      storageBucket,
      error: null,
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      configured: true,
      connected: false,
      projectId,
      storageBucket,
      error: `Firestore connection failed: ${msg}`,
    };
  }
}
