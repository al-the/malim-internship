import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { upsertDatabankEntry, getInternByEmail } from "@/lib/cosmos";
import { sendDatabankApprovedEmail } from "@/lib/email";

export async function PATCH(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard instanceof NextResponse) return guard;

  const body = await req.json();
  const { internId, action, feedback, internEmail } = body;

  if (!internId || !action) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  if (action === "reject" && !feedback?.trim()) {
    return NextResponse.json({ error: "Feedback required for rejection" }, { status: 400 });
  }

  const updated = await upsertDatabankEntry({
    internId,
    status: action === "approve" ? "approved" : "rejected",
    feedback: action === "reject" ? feedback : null,
    approvedAt: action === "approve" ? new Date().toISOString() : null,
  });

  if (action === "approve" && internEmail) {
    const intern = await getInternByEmail(internEmail);
    if (intern) {
      try {
        await sendDatabankApprovedEmail(intern);
      } catch (err) {
        console.error("Email error:", err);
      }
    }
  }

  return NextResponse.json({ ok: true, entry: updated });
}
