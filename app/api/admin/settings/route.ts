import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { getSettings, upsertSettings } from "@/lib/cosmos";

export async function GET() {
  const guard = await requireAdmin();
  if (guard instanceof NextResponse) return guard;

  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard instanceof NextResponse) return guard;

  const body = await req.json();
  const { cohortName, weekTasks } = body;

  const updated = await upsertSettings({ cohortName, weekTasks });
  return NextResponse.json({ settings: updated });
}
