import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { getInternByEmail, upsertIntern } from "@/lib/cosmos";
import { sendReportApprovedEmail, sendReportRejectedEmail } from "@/lib/email";

export async function PATCH(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard instanceof NextResponse) return guard;

  const body = await req.json();
  const { email, action, feedback } = body;

  if (!email || !action) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  if (action === "reject" && !feedback?.trim()) {
    return NextResponse.json({ error: "Rejection note required" }, { status: 400 });
  }

  const intern = await getInternByEmail(email);
  if (!intern) return NextResponse.json({ error: "Intern not found" }, { status: 404 });

  const updated = await upsertIntern({
    email,
    reportStatus: action === "approve" ? "approved" : "rejected",
    reportFeedback: action === "reject" ? feedback : null,
  });

  try {
    if (action === "approve") {
      await sendReportApprovedEmail(updated);
    } else {
      await sendReportRejectedEmail(updated, feedback);
    }
  } catch (err) {
    console.error("Email send error:", err);
  }

  return NextResponse.json({ ok: true });
}
