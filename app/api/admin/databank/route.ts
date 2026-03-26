import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { getDatabankEntries } from "@/lib/cosmos";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard instanceof NextResponse) return guard;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || undefined;
  const entries = await getDatabankEntries(status);
  return NextResponse.json({ entries });
}
