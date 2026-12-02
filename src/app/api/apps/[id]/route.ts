import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  updateApp,
  deleteApp,
  getAppById,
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
    const app = await getAppById(id);

    if (!app) {
      return NextResponse.json(
        { success: false, error: "App not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: app });
  } catch (error: unknown) {
    const msg =
      error instanceof Error ? error.message : "Failed to fetch application";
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
    const updated = await updateApp(id, body);

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Project not found in Firebase Firestore" },
        { status: 404 }
      );
    }

    await writeAudit({
      action: "app.update",
      entity: "app",
      entityId: updated.id,
      meta: { title: updated.title, slug: updated.slug },
    });

    revalidatePath("/admin", "page");
    revalidatePath("/home", "layout");
    revalidatePath("/home/apps", "page");
    if (updated.slug) {
      revalidatePath(`/home/apps/${updated.slug}`, "page");
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    const status = error instanceof DatabaseUnavailableError ? 503 : 500;
    const msg =
      error instanceof Error ? error.message : "Failed to update application";
    return NextResponse.json({ success: false, error: msg }, { status });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existing = await getAppById(id);
    const deleted = await deleteApp(id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Project not found in Firebase Firestore" },
        { status: 404 }
      );
    }

    await writeAudit({
      action: "app.delete",
      entity: "app",
      entityId: id,
      meta: { title: existing?.title, slug: existing?.slug },
    });

    revalidatePath("/admin", "page");
    revalidatePath("/home", "layout");
    revalidatePath("/home/apps", "page");
    if (existing?.slug) {
      revalidatePath(`/home/apps/${existing.slug}`, "page");
    }

    return NextResponse.json({
      success: true,
      message: "Application successfully deleted",
    });
  } catch (error: unknown) {
    const status = error instanceof DatabaseUnavailableError ? 503 : 500;
    const msg =
      error instanceof Error ? error.message : "Failed to delete application";
    return NextResponse.json({ success: false, error: msg }, { status });
  }
}
