import Link from "next/link";
import { signOut } from "@/lib/auth";

export const metadata = { title: "Application Submitted — MALIM Internship" };

export default function SubmittedPage() {
  return (
    <main className="min-h-screen bg-malim-bg flex items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        <div className="flex items-center justify-center gap-3 mb-12">
          <div className="w-9 h-9 bg-malim-black flex items-center justify-center font-bold text-sm text-white">M</div>
        </div>

        <h1 className="font-display text-2xl font-normal text-malim-black mb-4">You&rsquo;re in the queue.</h1>
        <p className="font-sans font-light text-malim-secondary text-sm leading-relaxed mb-4">
          We&rsquo;ve received your application and report title. We review every submission personally and will get back to you within 3–5 working days.
        </p>
        <p className="font-sans font-light text-malim-subtle text-sm leading-relaxed mb-10">
          Once approved, you&rsquo;ll receive an email and can log in to start your journey.
        </p>

        <div className="flex flex-col gap-3">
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
