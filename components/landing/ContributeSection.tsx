import { RevealWrapper } from "./RevealWrapper";

const statements = [
  "Every report you summarise enters MALIM's Malaysian knowledge base",
  "Your structured data helps Malaysians make better AI-powered decisions",
  "You are building something that outlasts this internship",
];

export function ContributeSection() {
  return (
    <section className="bg-malim-black py-24 md:py-36 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <RevealWrapper>
          <h2 className="font-display text-[clamp(2rem,5vw,3rem)] font-normal leading-[1.15] text-white mb-20 max-w-2xl">
            Your work doesn&rsquo;t sit in a folder.
          </h2>
        </RevealWrapper>

        <div className="space-y-0">
          {statements.map((s, i) => (
            <RevealWrapper key={i} delay={i * 100}>
              <div className="flex items-start gap-8 py-10 border-b border-white/10 last:border-0">
                <span className="font-display text-[3rem] md:text-[4rem] font-normal text-white/10 leading-none shrink-0 w-16 md:w-24">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="font-sans font-light text-white/80 text-xl md:text-2xl leading-[1.6] pt-2">
                  {s}
                </p>
              </div>
            </RevealWrapper>
          ))}
        </div>

        <RevealWrapper delay={300}>
          <blockquote className="mt-20 font-display text-[clamp(1.25rem,3vw,2rem)] italic font-normal text-white/60 text-center max-w-2xl mx-auto">
            &ldquo;ChatGPT knows the world. You&rsquo;re helping MALIM know Malaysia.&rdquo;
          </blockquote>
        </RevealWrapper>
      </div>
    </section>
  );
}
