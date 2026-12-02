import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/rbac";
import {
  processFileUpload,
  UploadValidationError,
} from "@/lib/storage/upload-handler";

export const dynamic = "force-dynamic";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB limit

export async function POST(request: NextRequest) {
  try {
    await requireRole("editor");
  } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const altText = (formData.get("alt") as string | null) || "";

    const result = await processFileUpload({
      file,
      maxBytes: MAX_FILE_SIZE_BYTES,
      altText,
    });

    return NextResponse.json({ ...result, alt: altText });
  } catch (error: unknown) {
    if (error instanceof UploadValidationError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("[admin_upload_error]", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to process upload",
      },
      { status: 500 }
    );
  }
}
