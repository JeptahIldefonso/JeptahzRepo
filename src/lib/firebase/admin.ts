import crypto from "crypto";
import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import { getStorage, getDownloadURL, Storage } from "firebase-admin/storage";

let app: App | null = null;
let db: Firestore | null = null;
let storage: Storage | null = null;
let lastInitError: string | null = null;

function stripWrappingQuotes(value: string | undefined): string {
  if (!value) return "";
  let trimmed = value.trim();
  // Strip trailing comma if copied verbatim from a JSON line ("private_key": "...",)
  if (trimmed.endsWith(",")) {
    const withoutComma = trimmed.slice(0, -1).trim();
    if (
      (withoutComma.startsWith('"') && withoutComma.endsWith('"')) ||
      (withoutComma.startsWith("'") && withoutComma.endsWith("'"))
    ) {
      trimmed = withoutComma;
    }
  }
  while (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function normalizePrivateKey(rawKey: string | undefined): string {
  if (!rawKey) return "";
  let input = rawKey.trim();

  // Handle copying a whole JSON field line like `"private_key": "-----BEGIN ...",`
  if (/^"?private_key"?\s*:/i.test(input)) {
    input = input.replace(/^"?private_key"?\s*:\s*/i, "");
  }

  let cleaned = stripWrappingQuotes(input);
  if (!cleaned) return "";

  // Support pasting the entire Firebase Service Account JSON into FIREBASE_PRIVATE_KEY
  if (cleaned.startsWith("{")) {
    try {
      const parsed = JSON.parse(cleaned) as { private_key?: unknown };
      if (typeof parsed.private_key === "string") {
        cleaned = stripWrappingQuotes(parsed.private_key);
      }
    } catch {
      // Ignore invalid JSON and continue PEM checks
    }
  }

  // Support Base64-encoded PEM strings (common in Vercel env vars)
  if (!cleaned.includes("BEGIN") && /^[A-Za-z0-9+/=\s]+$/.test(cleaned) && cleaned.length > 64) {
    try {
      const decoded = Buffer.from(cleaned.replace(/\s+/g, ""), "base64").toString("utf8");
      if (decoded.includes("-----BEGIN") && decoded.includes("PRIVATE KEY")) {
        cleaned = stripWrappingQuotes(decoded);
      }
    } catch {
      // Fall through to normal error reporting
    }
  }

  // Support double-escaped newlines (`\\n`) and single-escaped (`\n`) from Vercel UI
  cleaned = cleaned.replace(/\\\\n/g, "\n").replace(/\\n/g, "\n").replace(/\r\n/g, "\n");

  // Support unwrapped PKCS#8 base64 bodies (missing BEGIN/END headers)
  const compact = cleaned.replace(/\s+/g, "");
  if (!cleaned.includes("BEGIN") && compact.startsWith("MII") && /^[A-Za-z0-9+/=]+$/.test(compact) && compact.length > 800) {
    const lines = compact.match(/.{1,64}/g) || [compact];
    cleaned = `-----BEGIN PRIVATE KEY-----\n${lines.join("\n")}\n-----END PRIVATE KEY-----\n`;
  }

  return cleaned;
}

function getInvalidPemMessage(cleanedKey: string): string {
  if (cleanedKey.startsWith("AIza")) {
    return "FIREBASE_PRIVATE_KEY looks like a Firebase Web API Key (AIza...), not a Service Account private_key. Paste the private_key from Firebase Console > Project Settings > Service accounts > Generate new private key.";
  }
  if (/^[a-f0-9]{40}$/i.test(cleanedKey)) {
    return "FIREBASE_PRIVATE_KEY looks like a 40-char private_key_id rather than the private_key PEM block.";
  }
  if (cleanedKey.toLowerCase().includes("your") || cleanedKey.includes("...")) {
    return "FIREBASE_PRIVATE_KEY still contains a placeholder value in Vercel Environment Variables. Paste the real private_key from your Firebase Service Account JSON and redeploy.";
  }
  return `FIREBASE_PRIVATE_KEY is not a valid PEM private key (length=${cleanedKey.length}). In Vercel > Settings > Environment Variables, set it to the exact private_key string (starting with -----BEGIN PRIVATE KEY-----) from your local .env.local and Redeploy.`;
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

  if (!privateKey.includes("-----BEGIN") || !privateKey.includes("PRIVATE KEY")) {
    lastInitError = getInvalidPemMessage(privateKey);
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

/**
 * Uploads a buffer to Firebase Storage using a Firebase download token instead of
 * legacy object ACLs (`public: true`), ensuring compatibility with Uniform Bucket-Level Access.
 */
export async function uploadToFirebaseStorage(
  objectPath: string,
  buffer: Buffer,
  contentType: string,
  extraMetadata?: Record<string, string>
): Promise<{ url: string; bucketName: string }> {
  const { storage: fbStorage, error } = getFirebaseAdmin();
  if (!fbStorage) {
    throw new Error(error || "Firebase Storage is not initialized.");
  }

  const projectId = stripWrappingQuotes(process.env.FIREBASE_PROJECT_ID);
  const configuredBucket = stripWrappingQuotes(process.env.FIREBASE_STORAGE_BUCKET);
  const candidates = Array.from(
    new Set(
      [
        configuredBucket,
        projectId ? `${projectId}.firebasestorage.app` : "",
        projectId ? `${projectId}.appspot.com` : "",
      ].filter(Boolean)
    )
  );

  let activeBucket: ReturnType<Storage["bucket"]> | null = null;
  for (const name of candidates) {
    const candidate = fbStorage.bucket(name);
    try {
      const [exists] = await candidate.exists();
      if (exists) {
        activeBucket = candidate;
        break;
      }
    } catch {
      // Try next candidate bucket
    }
  }

  if (!activeBucket) {
    throw new Error(
      `No Firebase Storage bucket exists yet for "${projectId || "this project"}". Open Firebase Console > Build > Storage > Get started to create it.`
    );
  }

  const downloadToken = crypto.randomUUID();
  const fileRef = activeBucket.file(objectPath);
  await fileRef.save(buffer, {
    metadata: {
      contentType: contentType || "application/octet-stream",
      metadata: {
        ...(extraMetadata || {}),
        firebaseStorageDownloadTokens: downloadToken,
      },
    },
  });

  try {
    const url = await getDownloadURL(fileRef);
    return { url, bucketName: activeBucket.name };
  } catch {
    const url = `https://firebasestorage.googleapis.com/v0/b/${activeBucket.name}/o/${encodeURIComponent(objectPath)}?alt=media&token=${downloadToken}`;
    return { url, bucketName: activeBucket.name };
  }
}
