import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getInternByEmail } from "@/lib/cosmos";

export async function GET() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const intern = await getInternByEmail(email);
  if (!intern) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ intern });
}
