import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  getChangelogItems,
  createChangelogItem,
  DatabaseUnavailableError,
} from "@/db/data-provider";
import { writeAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await getChangelogItems();
    return NextResponse.json({ success: true, count: items.length, data: items });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to fetch changelog",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.title || !body.title.trim()) {
      return NextResponse.json(
        { success: false, error: "Changelog title is required." },
        { status: 400 }
      );
    }

    const newItem = await createChangelogItem({
      title: body.title.trim(),
      description: body.description?.trim() || "",
      timestamp: body.timestamp?.trim() || "Just now",
      category: body.category || "feature",
      version_tag: body.version_tag?.trim() || "v1.0.0",
      href: body.href?.trim() || "/home/docs",
      sort_order: typeof body.sort_order === "number" ? body.sort_order : 0,
    });

    await writeAudit({
      action: "changelog.create",
      entity: "changelog",
      entityId: newItem.id,
      meta: { title: newItem.title, version_tag: newItem.version_tag },
    });

    revalidatePath("/admin", "page");
    revalidatePath("/home", "layout");

    return NextResponse.json({ success: true, data: newItem }, { status: 201 });
  } catch (error: unknown) {
    const status = error instanceof DatabaseUnavailableError ? 503 : 500;
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to create changelog item",
      },
      { status }
    );
  }
}
