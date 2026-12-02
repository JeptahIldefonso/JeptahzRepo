import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  updateEntry,
  deleteEntry,
  getEntryById,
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
    const entry = await getEntryById(id);

    if (!entry) {
      return NextResponse.json(
        { success: false, error: "Entry not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: entry });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch entry";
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
    const updated = await updateEntry(id, body);

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Entry not found in Firebase Firestore" },
        { status: 404 }
      );
    }

    await writeAudit({
      action: "entry.update",
      entity: updated.topic_slug || updated.type,
      entityId: updated.id,
      meta: { title: updated.title, slug: updated.slug },
    });

    revalidatePath("/admin", "page");
    revalidatePath("/home", "layout");
    revalidatePath("/home/docs", "page");
    revalidatePath("/home/courses", "page");
    revalidatePath("/home/projects", "page");
    revalidatePath("/home/ideas", "page");
    revalidatePath("/home/resources", "page");
    if (updated.slug) {
      revalidatePath(`/home/docs/${updated.slug}`, "page");
      revalidatePath(`/home/courses/${updated.slug}`, "page");
      revalidatePath(`/home/projects/${updated.slug}`, "page");
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    const status = error instanceof DatabaseUnavailableError ? 503 : 500;
    const msg = error instanceof Error ? error.message : "Failed to update entry";
    return NextResponse.json({ success: false, error: msg }, { status });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existing = await getEntryById(id);
    const deleted = await deleteEntry(id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Entry not found in Firebase Firestore" },
        { status: 404 }
      );
    }

    await writeAudit({
      action: "entry.delete",
      entity: existing?.topic_slug || existing?.type || "entry",
      entityId: id,
      meta: { title: existing?.title, slug: existing?.slug },
    });

    revalidatePath("/admin", "page");
    revalidatePath("/home", "layout");
    revalidatePath("/home/docs", "page");
    revalidatePath("/home/courses", "page");
    revalidatePath("/home/projects", "page");
    revalidatePath("/home/ideas", "page");
    revalidatePath("/home/resources", "page");
    if (existing?.slug) {
      revalidatePath(`/home/docs/${existing.slug}`, "page");
      revalidatePath(`/home/courses/${existing.slug}`, "page");
      revalidatePath(`/home/projects/${existing.slug}`, "page");
    }

    return NextResponse.json({
      success: true,
      message: "Entry successfully deleted",
    });
  } catch (error: unknown) {
    const status = error instanceof DatabaseUnavailableError ? 503 : 500;
    const msg = error instanceof Error ? error.message : "Failed to delete entry";
    return NextResponse.json({ success: false, error: msg }, { status });
  }
}
