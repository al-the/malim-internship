import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getInternByEmail, upsertIntern } from "@/lib/cosmos";
import { sendReportTitleNotification } from "@/lib/email";

async function getActiveIntern(email: string) {
  const intern = await getInternByEmail(email);
  if (!intern || (intern.status !== "active" && intern.status !== "completed")) return null;
  return intern;
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const intern = await getActiveIntern(email);
  if (!intern) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { reportTitle, reportYear, reportCategory, reportUrl, reportReason } = body;

  if (!reportTitle || !reportYear || !reportCategory || !reportUrl || !reportReason) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (!reportUrl.includes("dosm.gov.my")) {
    return NextResponse.json({ error: "Report URL must be from dosm.gov.my" }, { status: 400 });
  }

  const updated = await upsertIntern({ email, reportTitle, reportYear, reportCategory, reportUrl, reportReason, reportStatus: "pending", reportFeedback: null });

  try { await sendReportTitleNotification(updated); } catch (err) { console.error(err); }

  return NextResponse.json({ intern: updated });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const intern = await getActiveIntern(email);
  if (!intern) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (intern.reportStatus !== "rejected") {
    return NextResponse.json({ error: "Can only resubmit a rejected title" }, { status: 400 });
  }

  const body = await req.json();
  const { reportTitle, reportYear, reportCategory, reportUrl, reportReason } = body;
  if (!reportTitle || !reportYear || !reportCategory || !reportUrl || !reportReason) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (!reportUrl.includes("dosm.gov.my")) {
    return NextResponse.json({ error: "Report URL must be from dosm.gov.my" }, { status: 400 });
  }

  const updated = await upsertIntern({ email, reportTitle, reportYear, reportCategory, reportUrl, reportReason, reportStatus: "pending", reportFeedback: null });
  try { await sendReportTitleNotification(updated); } catch (err) { console.error(err); }

  return NextResponse.json({ intern: updated });
}
