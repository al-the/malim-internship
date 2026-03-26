import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { upsertSubmission, getInternByEmail } from "@/lib/cosmos";
import { sendWeeklyFeedbackEmail } from "@/lib/email";

export async function PATCH(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard instanceof NextResponse) return guard;

  const body = await req.json();
  const { internId, feedback, week, title, internEmail, internName } = body;

  if (!internId) return NextResponse.json({ error: "Missing internId" }, { status: 400 });

  const updated = await upsertSubmission({
    internId,
    week,
    internEmail,
    status: "reviewed",
    feedback: feedback || null,
    reviewedAt: new Date().toISOString(),
  });

  if (feedback && internEmail) {
    try {
      await sendWeeklyFeedbackEmail(internEmail, internName || internEmail, week, title || "", feedback);
    } catch (err) {
      console.error("Email send error:", err);
    }
  }

  return NextResponse.json({ ok: true, submission: updated });
}
