import Link from "next/link";
import { signOut } from "@/lib/auth";

export const metadata = { title: "Access Denied — MALIM Internship" };

export default async function AccessDeniedPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const params = await searchParams;

  const messages: Record<string, { heading: string; body: string }> = {
    rejected: {
      heading: "Your application wasn't approved this time.",
      body: "Thank you for applying to the MALIM Virtual Internship. Unfortunately we weren't able to approve your application for Cohort 1. We encourage you to apply again for Cohort 2 — keep exploring DOSM and follow MALIM on LinkedIn for updates.",
    },
    withdrawn: {
      heading: "Your access has been withdrawn.",
      body: "Your intern account has been marked as withdrawn. If you believe this is an error, please reach out to us at hello@malim.my.",
    },
    default: {
      heading: "Access denied.",
      body: "Your account doesn't have access to the MALIM Internship Portal. If you'd like to apply, sign up below.",
    },
  };

  const content = messages[params.reason || "default"] || messages.default;

  return (
    <main className="min-h-screen bg-malim-bg flex items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        <div className="flex items-center justify-center gap-3 mb-12">
          <div className="w-9 h-9 bg-malim-black flex items-center justify-center font-bold text-sm text-white">M</div>
        </div>

        <h1 className="font-display text-2xl font-normal text-malim-black mb-4">{content.heading}</h1>
        <p className="font-sans font-light text-malim-secondary text-sm leading-relaxed mb-10">
          {content.body}
        </p>

        <div className="flex flex-col gap-3">
          <Link
            href="/apply"
            className="w-full text-center bg-malim-black text-white font-sans font-medium text-sm py-3 px-4 hover:bg-[#2C2C2A] transition-colors"
          >
            Apply for Cohort 2
          </Link>
          <a
            href="https://malim.my"
            className="w-full text-center border border-malim-border bg-white text-malim-black font-sans font-medium text-sm py-3 px-4 hover:bg-malim-hover transition-colors rounded-lg"
          >
            Back to malim.my
          </a>
        </div>

        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
          className="mt-6"
        >
          <button
            type="submit"
            className="font-sans font-light text-malim-subtle text-sm hover:text-malim-secondary transition-colors"
          >
            Sign out
          </button>
        </form>
      </div>
    </main>
  );
}
