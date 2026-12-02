import { NextResponse } from "next/server";
import { readUploadedFileFromFirestore } from "@/lib/storage/upload-handler";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; filename: string }> }
) {
  try {
    const { id } = await params;
    const file = await readUploadedFileFromFirestore(id);
    if (!file) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const safeName = file.filename.replace(/["\r\n]/g, "_");
    const headers: Record<string, string> = {
      "Content-Type": file.isActiveContent
        ? "text/plain; charset=utf-8"
        : file.contentType,
      "Content-Disposition": file.isActiveContent
        ? `attachment; filename="${safeName}"`
        : `inline; filename="${safeName}"`,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    };

    if (file.isActiveContent) {
      headers["Content-Security-Policy"] = "sandbox";
    }

    return new NextResponse(new Uint8Array(file.buffer), { status: 200, headers });
  } catch (err: unknown) {
    console.error("[serve_uploaded_file_error]", err);
    return NextResponse.json({ error: "Failed to load file" }, { status: 500 });
  }
}
