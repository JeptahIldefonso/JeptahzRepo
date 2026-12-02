import { NextResponse } from "next/server";
import { getFirebaseHealth } from "@/lib/firebase/admin";
import { getContentMode } from "@/db/data-provider";

export const dynamic = "force-dynamic";

export async function GET() {
  const firebase = await getFirebaseHealth();
  return NextResponse.json({
    firebase,
    contentMode: getContentMode(),
  });
}
