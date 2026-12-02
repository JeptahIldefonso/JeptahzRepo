import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  getApps,
  createApp,
  DatabaseUnavailableError,
} from "@/db/data-provider";
import { writeAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const apps = await getApps();
    return NextResponse.json({ success: true, count: apps.length, data: apps });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch applications";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.title) {
      return NextResponse.json(
        { success: false, error: "Project title is required." },
        { status: 400 }
      );
    }

    const newApp = await createApp({
      title: body.title,
      slug:
        body.slug ||
        body.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      tagline: body.tagline || "",
      description: body.description || "",
      version: body.version || "",
      badge: body.badge || "",
      category: body.category || "Desktop App",
      carousel_images: body.carousel_images || [],
      repo_url: body.repo_url || null,
      gdrive_url: body.gdrive_url || null,
      demo_url: body.demo_url || null,
      install_instructions: body.install_instructions || "",
      tech_stack: body.tech_stack || [],
      sort_order: body.sort_order || 0,
      is_featured: Boolean(body.is_featured),
    });

    await writeAudit({
      action: "app.create",
      entity: "app",
      entityId: newApp.id,
      meta: { title: newApp.title, slug: newApp.slug },
    });

    revalidatePath("/admin", "page");
    revalidatePath("/home", "layout");
    revalidatePath("/home/apps", "page");
    if (newApp.slug) {
      revalidatePath(`/home/apps/${newApp.slug}`, "page");
    }

    return NextResponse.json({ success: true, data: newApp }, { status: 201 });
  } catch (error: unknown) {
    const status = error instanceof DatabaseUnavailableError ? 503 : 500;
    const msg =
      error instanceof Error ? error.message : "Failed to create application";
    return NextResponse.json({ success: false, error: msg }, { status });
  }
}
