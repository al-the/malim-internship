import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getInternByEmail, upsertIntern } from "@/lib/cosmos";
import { sendOnboardingNotification } from "@/lib/email";

export async function PATCH(req: NextRequest) {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { step } = body;

  const intern = await getInternByEmail(email);
  if (!intern) {
    return NextResponse.json({ error: "Intern record not found" }, { status: 404 });
  }

  if (step === 1) {
    const { fullName, university, course, year } = body;
    if (!fullName || !university || !course || !year) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    await upsertIntern({ email, fullName, university, course, year });
    return NextResponse.json({ ok: true });
  }

  if (step === 2) {
    const { agreedToTerms } = body;
    if (!agreedToTerms) {
      return NextResponse.json({ error: "Must agree to terms" }, { status: 400 });
    }
    await upsertIntern({ email, agreedToTerms: true });
    return NextResponse.json({ ok: true });
  }

  if (step === 3) {
    const { reportTitle, reportYear, reportCategory, reportUrl, reportReason } = body;
    if (!reportTitle || !reportYear || !reportCategory || !reportUrl || !reportReason) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!reportUrl.includes("dosm.gov.my")) {
      return NextResponse.json({ error: "Report URL must be from dosm.gov.my" }, { status: 400 });
    }

    const updated = await upsertIntern({
      email,
      reportTitle,
      reportYear,
      reportCategory,
      reportUrl,
      reportReason,
      reportStatus: "pending",
      status: "pending_review",
      onboardingCompletedAt: new Date().toISOString(),
    });

    // Notify admin
    try {
      await sendOnboardingNotification(updated);
    } catch (err) {
      console.error("Failed to send admin notification:", err);
    }

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid step" }, { status: 400 });
}
