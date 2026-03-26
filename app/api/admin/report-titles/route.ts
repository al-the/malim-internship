import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { getInterns } from "@/lib/cosmos";

export async function GET() {
  const guard = await requireAdmin();
  if (guard instanceof NextResponse) return guard;

  const interns = await getInterns();
  // Return all interns that have submitted a report title
  return NextResponse.json({ interns });
}
