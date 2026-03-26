import { RevealWrapper } from "./RevealWrapper";

const criteria = [
  "You're a Malaysian university student.",
  "You're curious about data, AI, or public policy.",
  "You can commit 5–8 hours per week for 13 weeks.",
  "You want to build something real, not just a certificate.",
];

export function WhoShouldApplySection() {
  return (
    <section className="bg-malim-bg py-24 md:py-36 px-6 md:px-12 border-t border-malim-border">
      <div className="max-w-7xl mx-auto max-w-3xl">
        <RevealWrapper>
          <h2 className="font-display text-[clamp(2rem,5vw,3rem)] font-normal leading-[1.15] text-malim-black mb-16">
            This is for you if—
          </h2>
        </RevealWrapper>

        <div className="space-y-6">
          {criteria.map((c, i) => (
            <RevealWrapper key={i} delay={i * 80}>
              <p className="font-sans font-light text-malim-black text-xl md:text-2xl leading-[1.5] border-b border-malim-border pb-6 last:border-0">
                {c}
              </p>
            </RevealWrapper>
          ))}
        </div>

        <RevealWrapper delay={400}>
          <p className="font-sans font-light text-malim-subtle text-base mt-12 leading-[1.75]">
            We review every application personally. We&rsquo;re looking for curiosity, not credentials.
          </p>
        </RevealWrapper>
      </div>
    </section>
  );
}
