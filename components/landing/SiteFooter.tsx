export function SiteFooter() {
  return (
    <footer className="bg-malim-dark py-16 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-3 gap-12 mb-12">
          {/* Left */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-white flex items-center justify-center font-bold text-sm text-malim-black">M</div>
              <span className="font-sans font-medium text-sm text-white">MALIM AI Labs Social Enterprise</span>
            </div>
            <p className="font-sans font-light text-white/40 text-sm leading-[1.75]">
              Building the knowledge layer Malaysia deserves.
            </p>
          </div>

          {/* Center */}
          <div className="flex flex-col gap-3">
            <p className="font-sans text-xs font-medium tracking-wider uppercase text-white/30 mb-1">Links</p>
            {[
              { label: "malim.my", href: "https://malim.my" },
              { label: "ailabs.malim.my", href: "https://ailabs.malim.my" },
              { label: "member.malim.my", href: "https://member.malim.my" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-sans font-light text-white/50 text-sm hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right */}
          <div>
            <p className="font-sans text-xs font-medium tracking-wider uppercase text-white/30 mb-3">Registration</p>
            <p className="font-sans font-light text-white/40 text-sm leading-[1.75]">
              SSM 202603050296
              <br />
              © 2026 MALIM AI Labs
            </p>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-white/10 pt-8">
          <p className="font-sans font-light text-white/20 text-xs text-center">Built in Malaysia.</p>
        </div>
      </div>
    </footer>
  );
}
