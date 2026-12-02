import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  getChangelogBanner,
  updateChangelogBanner,
  DatabaseUnavailableError,
} from "@/db/data-provider";
import { writeAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const banner = await getChangelogBanner();
    return NextResponse.json({ success: true, data: banner });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch changelog banner",
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();

    const updated = await updateChangelogBanner({
      image_url:
        body.image_url !== undefined ? String(body.image_url) : undefined,
      title: body.title !== undefined ? String(body.title) : undefined,
      subtitle:
        body.subtitle !== undefined ? String(body.subtitle) : undefined,
      link_url:
        body.link_url !== undefined ? String(body.link_url) : undefined,
      cta_text:
        body.cta_text !== undefined ? String(body.cta_text) : undefined,
      is_active:
        body.is_active !== undefined ? Boolean(body.is_active) : undefined,
    });

    await writeAudit({
      action: "banner.update",
      entity: "site_settings",
      entityId: "global",
      meta: { cta_text: updated.cta_text, is_active: updated.is_active },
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
            : "Failed to update changelog banner",
      },
      { status }
    );
  }
}
