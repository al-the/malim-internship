import Link from "next/link";
import { RevealWrapper } from "./RevealWrapper";

export function ApplyCTASection() {
  return (
    <section className="bg-malim-dark py-32 md:py-44 px-6 md:px-12 text-center">
      <div className="max-w-2xl mx-auto">
        <RevealWrapper>
          <h2 className="font-display text-[clamp(2.5rem,7vw,4rem)] font-normal leading-[1.1] text-white mb-6">
            Ready to contribute?
          </h2>
          <p className="font-sans font-light text-white/60 text-lg leading-[1.8] mb-12">
            Applications for Cohort 1 — 2026 are open now.
          </p>
          <Link
            href="/apply"
            className="inline-block font-sans font-medium text-base px-10 py-4 bg-white text-malim-black hover:bg-white/90 transition-colors mb-8"
          >
            Apply now
          </Link>
          <p className="font-sans font-light text-white/40 text-sm">
            Already have an account?{" "}
            <Link href="/login" className="text-white/60 hover:text-white transition-colors underline">
              Sign in →
            </Link>
          </p>
        </RevealWrapper>
      </div>
    </section>
  );
}
