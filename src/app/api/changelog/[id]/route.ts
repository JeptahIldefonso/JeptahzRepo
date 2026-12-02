import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  updateChangelogItem,
  deleteChangelogItem,
  getChangelogItems,
  DatabaseUnavailableError,
} from "@/db/data-provider";
import { writeAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const items = await getChangelogItems();
    const item = items.find((c) => c.id === id);

    if (!item) {
      return NextResponse.json(
        { success: false, error: "Changelog entry not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: item });
  } catch (error: unknown) {
    const msg =
      error instanceof Error
        ? error.message
        : "Failed to fetch changelog entry";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const updated = await updateChangelogItem(id, body);

    if (!updated) {
      return NextResponse.json(
        {
          success: false,
          error: "Changelog entry not found in Firebase Firestore",
        },
        { status: 404 }
      );
    }

    await writeAudit({
      action: "changelog.update",
      entity: "changelog",
      entityId: updated.id,
      meta: { title: updated.title },
    });

    revalidatePath("/admin", "page");
    revalidatePath("/home", "layout");

    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    const status = error instanceof DatabaseUnavailableError ? 503 : 500;
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update changelog entry",
      },
      { status }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const items = await getChangelogItems();
    const existing = items.find((c) => c.id === id);
    const deleted = await deleteChangelogItem(id);

    if (!deleted) {
      return NextResponse.json(
        {
          success: false,
          error: "Changelog entry not found in Firebase Firestore",
        },
        { status: 404 }
      );
    }

    await writeAudit({
      action: "changelog.delete",
      entity: "changelog",
      entityId: id,
      meta: existing ? { title: existing.title, version_tag: existing.version_tag } : {},
    });

    revalidatePath("/admin", "page");
    revalidatePath("/home", "layout");

    return NextResponse.json({
      success: true,
      message: "Changelog entry successfully deleted",
    });
  } catch (error: unknown) {
    const status = error instanceof DatabaseUnavailableError ? 503 : 500;
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete changelog entry",
      },
      { status }
    );
  }
}
