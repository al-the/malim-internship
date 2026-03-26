"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

export function HeroSection() {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.style.opacity = "1";
      el.style.transform = "translateY(0)";
    });
  }, []);

  return (
    <section className="relative min-h-screen bg-malim-dark flex flex-col justify-center px-6 md:px-12">
      <div
        ref={contentRef}
        className="max-w-3xl mx-auto pt-24 pb-20 transition-all duration-700"
        style={{ opacity: 0, transform: "translateY(24px)" }}
      >
        {/* Eyebrow */}
        <p className="font-sans text-xs font-medium tracking-[0.2em] uppercase text-white/60 mb-8">
          MALIM AI Labs &nbsp;·&nbsp; Cohort 1, 2026
        </p>

        {/* H1 */}
        <h1 className="font-display text-[clamp(2.5rem,8vw,4.5rem)] font-normal leading-[1.1] text-white mb-8">
          Build the knowledge layer{" "}
          <em className="italic">Malaysia</em> deserves.
        </h1>

        {/* Body */}
        <p className="font-sans font-light text-white/75 text-lg leading-[1.8] max-w-xl mb-12">
          A 90-day virtual internship for Malaysian university students. Research government data. Contribute to Malaysia&rsquo;s AI knowledge base. Leave something that lasts.
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap gap-4 items-center">
          <Link
            href="/apply"
            className="font-sans font-medium text-sm px-6 py-3 bg-white text-malim-black hover:bg-white/90 transition-colors"
          >
            Apply now
          </Link>
          <a
            href="#about"
            className="font-sans font-light text-sm text-white/60 hover:text-white transition-colors"
          >
            Learn more ↓
          </a>
        </div>
      </div>

      {/* Bottom divider */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-white/20" />
    </section>
  );
}
