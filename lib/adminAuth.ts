import { auth } from "./auth";
import { isAdmin } from "./cosmos";
import { NextResponse } from "next/server";

export async function requireAdmin(): Promise<{ email: string } | NextResponse> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const admin = await isAdmin(email);
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return { email };
}

export async function requireIntern(): Promise<{ email: string } | NextResponse> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return { email };
}
