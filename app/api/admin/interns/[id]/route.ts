import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { upsertIntern, deleteIntern } from "@/lib/cosmos";

export async function PATCH(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard instanceof NextResponse) return guard;

  const body = await req.json();
  const { email, currentWeek, status } = body;
  if (!email) return NextResponse.json({ error: "Missing email" }, { status: 400 });

  const updated = await upsertIntern({ email, currentWeek, status });
  return NextResponse.json({ intern: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if (guard instanceof NextResponse) return guard;

  const { id } = await params;
  const body = await req.json();
  const { email } = body;
  if (!email) return NextResponse.json({ error: "Missing email" }, { status: 400 });

  await deleteIntern(id, email);
  return NextResponse.json({ ok: true });
}
