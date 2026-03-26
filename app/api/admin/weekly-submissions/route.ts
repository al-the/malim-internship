import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { getSubmissions } from "@/lib/cosmos";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard instanceof NextResponse) return guard;

  const { searchParams } = new URL(req.url);
  const internId = searchParams.get("internId") || undefined;
  const submissions = await getSubmissions(internId);

  // Apply week/status filters
  const week = searchParams.get("week");
  const status = searchParams.get("status");
  let filtered = submissions;
  if (week) filtered = filtered.filter((s) => s.week === Number(week));
  if (status && status !== "all") filtered = filtered.filter((s) => s.status === status);

  return NextResponse.json({ submissions: filtered });
}
