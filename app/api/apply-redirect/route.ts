import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getInternByEmail, upsertIntern, isAdmin } from "@/lib/cosmos";

export async function GET() {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    return NextResponse.redirect(new URL("/login", process.env.NEXT_PUBLIC_APP_URL));
  }

  // Check if admin
  const admin = await isAdmin(email);
  if (admin) {
    return NextResponse.redirect(new URL("/admin", process.env.NEXT_PUBLIC_APP_URL));
  }

  const intern = await getInternByEmail(email);

  if (intern) {
    if (intern.status === "active" || intern.status === "completed") {
      return NextResponse.redirect(new URL("/intern", process.env.NEXT_PUBLIC_APP_URL));
    }
    if (intern.status === "onboarding") {
      return NextResponse.redirect(new URL("/onboarding", process.env.NEXT_PUBLIC_APP_URL));
    }
    if (intern.status === "pending_review") {
      return NextResponse.redirect(new URL("/onboarding/submitted", process.env.NEXT_PUBLIC_APP_URL));
    }
    if (intern.status === "rejected") {
      return NextResponse.redirect(new URL("/access-denied?reason=rejected", process.env.NEXT_PUBLIC_APP_URL));
    }
    if (intern.status === "withdrawn") {
      return NextResponse.redirect(new URL("/access-denied?reason=withdrawn", process.env.NEXT_PUBLIC_APP_URL));
    }
  }

  // New applicant — create onboarding record
  await upsertIntern({
    email,
    fullName: session.user?.name || "",
    status: "onboarding",
    reportStatus: "not_submitted",
    currentWeek: 1,
    agreedToTerms: false,
  });

  return NextResponse.redirect(new URL("/onboarding", process.env.NEXT_PUBLIC_APP_URL));
}
