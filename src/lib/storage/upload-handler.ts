import crypto from "crypto";
import fs from "fs";
import path from "path";
import { put } from "@vercel/blob";
import { getFirebaseAdmin, uploadToFirebaseStorage } from "@/lib/firebase/admin";

const BLOCKED_EXTENSIONS = new Set([
  ".exe",
  ".bat",
  ".cmd",
  ".msi",
  ".vbs",
  ".pif",
  ".com",
  ".scr",
  ".gadget",
]);

// Keep raw payload <= 700 KB so base64 encoding (~935 KB) fits safely under Firestore's 1 MiB document cap.
export const FIRESTORE_MAX_FILE_BYTES = 700 * 1024;

export interface UploadResult {
  success: true;
  url: string;
  filename: string;
  originalName: string;
  size: number;
  mimeType: string;
  storage: "vercel-blob" | "firebase-storage" | "firestore" | "local";
}

export class UploadValidationError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

function resolveMimeType(file: File, ext: string): string {
  if (ext === ".md" || ext === ".markdown") {
    return "text/markdown; charset=utf-8";
  }
  if (ext === ".txt") {
    return "text/plain; charset=utf-8";
  }
  if (file.type && file.type.trim().length > 0) {
    return file.type;
  }
  return "application/octet-stream";
}

function getVercelBlobToken(): string | null {
  const token = (process.env.BLOB_READ_WRITE_TOKEN || "").trim().replace(/^["']|["']$/g, "");
  if (!token || token.includes("vercel_blob_rw_token_here")) {
    return null;
  }
  return token;
}

/**
 * Persists an uploaded file using free tiers first:
 * 1. Vercel Blob (when BLOB_READ_WRITE_TOKEN is set — free on Vercel Hobby)
 * 2. Firebase Storage bucket (only if already created in Firebase Console)
 * 3. Firebase Firestore `uploaded_files` (<= 700 KB, works 100% free on Spark plan)
 * 4. Local `public/uploads/` disk fallback (dev only when !process.env.VERCEL)
 */
export async function processFileUpload(options: {
  file: File | null;
  maxBytes: number;
  altText?: string;
}): Promise<UploadResult> {
  const { file, maxBytes, altText } = options;

  if (!file) {
    throw new UploadValidationError("No file uploaded", 400);
  }

  if (file.size > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(1);
    throw new UploadValidationError(`File size exceeds ${maxMb} MB limit`, 400);
  }

  const originalName = file.name || "upload";
  const rawExt = path.extname(originalName).toLowerCase();
  if (BLOCKED_EXTENSIONS.has(rawExt)) {
    throw new UploadValidationError(
      `Executable file type "${rawExt}" is restricted for security.`,
      400
    );
  }

  const safeExt = rawExt && /^\.[a-z0-9_-]{1,12}$/i.test(rawExt) ? rawExt : "";
  const randomId = crypto.randomUUID();
  const secureFileName = safeExt ? `${randomId}${safeExt}` : `${randomId}.bin`;
  const mimeType = resolveMimeType(file, safeExt);

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // 1. Vercel Blob (free on Hobby when connected)
  const blobToken = getVercelBlobToken();
  if (blobToken) {
    try {
      const blob = await put(`uploads/${secureFileName}`, buffer, {
        access: "public",
        contentType: mimeType,
        token: blobToken,
      });
      return {
        success: true,
        url: blob.url,
        filename: secureFileName,
        originalName,
        size: file.size,
        mimeType,
        storage: "vercel-blob",
      };
    } catch (blobErr: unknown) {
      console.warn(
        "[upload_vercel_blob_fallback]",
        blobErr instanceof Error ? blobErr.message : String(blobErr)
      );
    }
  }

  // 2. Firebase Storage (only if user has a bucket enabled)
  let storageErrMsg: string | null = null;
  try {
    const { url } = await uploadToFirebaseStorage(
      `uploads/${secureFileName}`,
      buffer,
      mimeType,
      altText ? { alt: altText } : undefined
    );
    return {
      success: true,
      url,
      filename: secureFileName,
      originalName,
      size: file.size,
      mimeType,
      storage: "firebase-storage",
    };
  } catch (fbErr: unknown) {
    storageErrMsg = fbErr instanceof Error ? fbErr.message : String(fbErr);
  }

  // 3. Free Firebase Spark Plan Firestore storage (<= 700 KB)
  if (buffer.byteLength <= FIRESTORE_MAX_FILE_BYTES) {
    const { db, error } = getFirebaseAdmin();
    if (db) {
      const docId = `file-${Date.now()}-${randomId.slice(0, 8)}`;
      await db.collection("uploaded_files").doc(docId).set({
        id: docId,
        filename: secureFileName,
        originalName,
        contentType: mimeType,
        size: file.size,
        alt: altText || "",
        dataBase64: buffer.toString("base64"),
        createdAt: new Date().toISOString(),
      });

      return {
        success: true,
        url: `/api/files/${docId}/${encodeURIComponent(secureFileName)}`,
        filename: secureFileName,
        originalName,
        size: file.size,
        mimeType,
        storage: "firestore",
      };
    } else if (error) {
      storageErrMsg = error;
    }
  }

  // 4. Local development disk fallback for oversized files (!process.env.VERCEL)
  if (!process.env.VERCEL) {
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    fs.writeFileSync(path.join(uploadDir, secureFileName), buffer);
    return {
      success: true,
      url: `/uploads/${secureFileName}`,
      filename: secureFileName,
      originalName,
      size: file.size,
      mimeType,
      storage: "local",
    };
  }

  if (buffer.byteLength > FIRESTORE_MAX_FILE_BYTES) {
    const sizeMb = (buffer.byteLength / (1024 * 1024)).toFixed(2);
    throw new UploadValidationError(
      `File is ${sizeMb} MB. Free Firebase Spark uploads support up to 700 KB directly. For larger files (up to 4.5 MB) free without a Firebase card, connect a free Vercel Blob Store in Vercel Dashboard > Storage.`,
      413
    );
  }

  throw new UploadValidationError(
    storageErrMsg || "Upload failed: Firebase Firestore is unavailable.",
    503
  );
}

export async function readUploadedFileFromFirestore(id: string): Promise<{
  buffer: Buffer;
  contentType: string;
  filename: string;
  isActiveContent: boolean;
} | null> {
  const { db } = getFirebaseAdmin();
  if (!db) return null;

  const snap = await db.collection("uploaded_files").doc(id).get();
  if (!snap.exists) return null;

  const data = snap.data() as {
    dataBase64?: string;
    contentType?: string;
    filename?: string;
    originalName?: string;
  };
  if (!data?.dataBase64) return null;

  const filename = data.originalName || data.filename || "download";
  const contentType = data.contentType || "application/octet-stream";
  const lower = `${contentType} ${filename}`.toLowerCase();
  const isActiveContent =
    lower.includes("html") || lower.includes("svg") || lower.includes("xml");

  return {
    buffer: Buffer.from(data.dataBase64, "base64"),
    contentType,
    filename,
    isActiveContent,
  };
}
