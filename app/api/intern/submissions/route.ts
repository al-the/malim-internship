import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getInternByEmail, getSubmissions, getSubmissionByInternWeek, upsertSubmission } from "@/lib/cosmos";

export async function GET(req: NextRequest) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const intern = await getInternByEmail(email);
  if (!intern) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { searchParams } = new URL(req.url);
  const week = searchParams.get("week");

  if (week) {
    const submission = await getSubmissionByInternWeek(intern.id, Number(week));
    return NextResponse.json({ submission: submission || null });
  }

  const submissions = await getSubmissions(intern.id);
  return NextResponse.json({ submissions });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const intern = await getInternByEmail(email);
  if (!intern || intern.status !== "active") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { title, description, fileUrl, notes, week } = body;
  const targetWeek = week || intern.currentWeek;

  // Check 409 — already submitted
  const existing = await getSubmissionByInternWeek(intern.id, targetWeek);
  if (existing) return NextResponse.json({ error: "Already submitted for this week" }, { status: 409 });

  if (!title || !description) {
    return NextResponse.json({ error: "Title and description required" }, { status: 400 });
  }

  const submission = await upsertSubmission({
    internId: intern.id,
    internEmail: email,
    week: targetWeek,
    title,
    description,
    fileUrl: fileUrl || null,
    notes: notes || null,
    status: "submitted",
    submittedAt: new Date().toISOString(),
  });

  return NextResponse.json({ submission });
}
