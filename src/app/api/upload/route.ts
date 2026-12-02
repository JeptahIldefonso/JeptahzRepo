import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, ADMIN_COOKIE_NAME } from "@/lib/auth";
import {
  processFileUpload,
  UploadValidationError,
} from "@/lib/storage/upload-handler";

export const dynamic = "force-dynamic";

const MAX_FILE_SIZE_BYTES = Math.floor(4.5 * 1024 * 1024); // 4.5 MB Vercel body limit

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

    const result = await processFileUpload({
      file,
      maxBytes: MAX_FILE_SIZE_BYTES,
    });

    return NextResponse.json(result);
  } catch (error: unknown) {
    if (error instanceof UploadValidationError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: error.statusCode }
      );
    }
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
