"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    if (menuOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white border-b border-malim-border"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div
              className={`w-8 h-8 flex items-center justify-center font-bold text-sm ${
                scrolled ? "bg-malim-black text-white" : "bg-white text-malim-black"
              }`}
            >
              M
            </div>
            <span
              className={`font-sans font-medium text-sm tracking-wide ${
                scrolled ? "text-malim-black" : "text-white"
              }`}
            >
              MALIM Internship
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/login"
              className={`font-sans text-sm font-medium transition-colors ${
                scrolled
                  ? "text-malim-secondary hover:text-malim-black"
                  : "text-white/70 hover:text-white"
              }`}
            >
              Sign in
            </Link>
            <Link
              href="/apply"
              className={`font-sans text-sm font-medium px-4 py-2 transition-colors ${
                scrolled
                  ? "bg-malim-black text-white hover:bg-[#2C2C2A]"
                  : "bg-white text-malim-black hover:bg-white/90"
              }`}
            >
              Apply
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className={`md:hidden p-1 ${scrolled ? "text-malim-black" : "text-white"}`}
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile full-screen overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60] bg-malim-dark flex flex-col">
          <div className="flex items-center justify-between px-6 h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white flex items-center justify-center font-bold text-sm text-malim-black">M</div>
              <span className="text-white font-sans font-medium text-sm">MALIM Internship</span>
            </div>
            <button
              className="text-white/70 hover:text-white p-1"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
          <div className="flex flex-col gap-8 px-6 mt-16">
            <Link
              href="/login"
              className="text-white/70 font-sans text-2xl font-medium hover:text-white transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              Sign in
            </Link>
            <Link
              href="/apply"
              className="text-white font-sans text-2xl font-medium hover:text-white/80 transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              Apply now
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
