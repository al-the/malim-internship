import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { upsertIntern, getSettings } from "@/lib/cosmos";
import { sendInviteEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard instanceof NextResponse) return guard;

  const body = await req.json();
  const { interns } = body as {
    interns: { fullName: string; email: string; university: string; course: string }[];
  };

  if (!interns || !Array.isArray(interns) || interns.length === 0) {
    return NextResponse.json({ error: "No interns provided" }, { status: 400 });
  }

  const settings = await getSettings();
  let count = 0;

  for (const row of interns) {
    if (!row.email?.includes("@") || !row.fullName) continue;
    const intern = await upsertIntern({
      email: row.email,
      fullName: row.fullName,
      university: row.university || "",
      course: row.course || "",
      status: "active",
      currentWeek: 1,
      cohort: settings.cohortName,
      reportStatus: "not_submitted",
      agreedToTerms: true,
      startDate: new Date().toISOString().split("T")[0],
      inviteSentAt: new Date().toISOString(),
    });
    try {
      await sendInviteEmail(intern);
    } catch (err) {
      console.error(`Failed to send invite to ${row.email}:`, err);
    }
    count++;
  }

  return NextResponse.json({ ok: true, count });
}
