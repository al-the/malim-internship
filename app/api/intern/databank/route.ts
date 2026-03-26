import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getInternByEmail, getDatabankEntryByInternId, upsertDatabankEntry } from "@/lib/cosmos";

export async function GET() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const intern = await getInternByEmail(email);
  if (!intern) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const entry = await getDatabankEntryByInternId(intern.id);
  return NextResponse.json({ entry: entry || null });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const intern = await getInternByEmail(email);
  if (!intern || intern.status !== "active") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (intern.reportStatus !== "approved") {
    return NextResponse.json({ error: "Report title must be approved first" }, { status: 403 });
  }

  const body = await req.json();
  const entry = await upsertDatabankEntry({
    internId: intern.id,
    internEmail: email,
    internName: intern.fullName,
    cohort: intern.cohort,
    reportTitle: intern.reportTitle!,
    publicationYear: intern.reportYear!,
    dosomCategory: intern.reportCategory!,
    sourceUrl: intern.reportUrl!,
    ...body,
  });

  return NextResponse.json({ entry });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const intern = await getInternByEmail(email);
  if (!intern) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const existing = await getDatabankEntryByInternId(intern.id);
  if (existing && (existing.status === "submitted" || existing.status === "approved")) {
    return NextResponse.json({ error: "Cannot edit a submitted or approved entry" }, { status: 403 });
  }

  const body = await req.json();
  const entry = await upsertDatabankEntry({
    internId: intern.id,
    internEmail: email,
    internName: intern.fullName,
    cohort: intern.cohort,
    reportTitle: intern.reportTitle!,
    publicationYear: intern.reportYear!,
    dosomCategory: intern.reportCategory!,
    ...body,
  });

  return NextResponse.json({ entry });
}
