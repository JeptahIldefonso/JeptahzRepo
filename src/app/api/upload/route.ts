import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { verifySessionToken, ADMIN_COOKIE_NAME } from "@/lib/auth";
import { getFirebaseAdmin } from "@/lib/firebase/admin";

export const dynamic = "force-dynamic";

// Dangerous executable formats blocked for security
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

// Maximum file size supported by Vercel serverless request body
const MAX_FILE_SIZE_BYTES = Math.floor(4.5 * 1024 * 1024); // 4.5 MB

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    const isAuthed = await verifySessionToken(token);
    if (!isAuthed) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Admin session required" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file uploaded" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "File size exceeds 4.5MB limit" },
        { status: 400 }
      );
    }

    const originalName = file.name || "upload";
    const rawExt = path.extname(originalName).toLowerCase();
    if (BLOCKED_EXTENSIONS.has(rawExt)) {
      return NextResponse.json(
        {
          success: false,
          error: `Executable file type "${rawExt}" is restricted for security.`,
        },
        { status: 400 }
      );
    }

    const safeExt = rawExt && /^\.[a-z0-9_-]{1,12}$/i.test(rawExt) ? rawExt : "";
    const randomId = crypto.randomUUID();
    const secureFileName = safeExt ? `${randomId}${safeExt}` : `${randomId}.bin`;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 1. Primary: Firebase Storage
    let firebaseStorageError: string | null = null;
    try {
      const { bucket, error } = getFirebaseAdmin();
      if (bucket) {
        const fileRef = bucket.file(`uploads/${secureFileName}`);
        await fileRef.save(buffer, {
          metadata: { contentType: file.type || "application/octet-stream" },
          public: true,
        });

        const publicUrl = `https://storage.googleapis.com/${bucket.name}/uploads/${secureFileName}`;
        return NextResponse.json({
          success: true,
          url: publicUrl,
          filename: secureFileName,
          originalName: file.name,
          size: file.size,
          mimeType: file.type || "application/octet-stream",
          storage: "firebase",
        });
      } else {
        firebaseStorageError = error || "FIREBASE_STORAGE_BUCKET is not configured.";
      }
    } catch (fbErr: unknown) {
      firebaseStorageError = fbErr instanceof Error ? fbErr.message : String(fbErr);
      console.warn("[upload_firebase_fallback]", firebaseStorageError);
    }

    // 2. Local development fallback only (Vercel filesystem is read-only)
    if (!process.env.VERCEL) {
      try {
        const uploadDir = path.join(process.cwd(), "public", "uploads");
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
        const filePath = path.join(uploadDir, secureFileName);
        fs.writeFileSync(filePath, buffer);

        const localUrl = `/uploads/${secureFileName}`;
        return NextResponse.json({
          success: true,
          url: localUrl,
          filename: secureFileName,
          originalName: file.name,
          size: file.size,
          mimeType: file.type || "application/octet-stream",
          storage: "local",
        });
      } catch (fsErr: unknown) {
        console.warn("[upload_local_fs_error]", fsErr);
      }
    }

    return NextResponse.json(
      {
        success: false,
        error: firebaseStorageError
          ? `Firebase Storage upload failed (${firebaseStorageError}). Ensure Storage is enabled in Firebase Console, or paste a direct image URL.`
          : "Storage backend unavailable in this environment.",
      },
      { status: 503 }
    );
  } catch (error: unknown) {
    console.error("Upload error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to process upload",
      },
      { status: 500 }
    );
  }
}
