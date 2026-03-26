import { RevealWrapper } from "./RevealWrapper";

export function WhoWeAreSection() {
  return (
    <section id="about" className="bg-malim-bg py-24 md:py-36 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 md:gap-24 items-start">
          {/* Left — text */}
          <RevealWrapper>
            <h2 className="font-display text-[clamp(2rem,5vw,3rem)] font-normal leading-[1.15] text-malim-black mb-8">
              We exist because Malaysia deserves its own AI.
            </h2>
            <div className="space-y-5 font-sans font-light text-malim-secondary leading-[1.8]">
              <p>
                MALIM AI Labs is Malaysia&rsquo;s first AI social enterprise — registered in February 2026 under SSM (202603050296). We exist to close the gap between powerful global AI and the lived reality of Malaysians.
              </p>
              <p>
                Global AI models know the world in aggregate. They struggle with local context: Malaysian price indices, rural employment patterns, Sabah&rsquo;s demographics, Kelantan&rsquo;s household income. We&rsquo;re building the knowledge layer that changes that.
              </p>
              <p>
                ChatGPT knows the world. We&rsquo;re building what knows Malaysia.
              </p>
            </div>
          </RevealWrapper>

          {/* Right — pull quote */}
          <RevealWrapper delay={150}>
            <blockquote className="font-display text-[clamp(1.5rem,3.5vw,2.25rem)] font-normal italic leading-[1.4] text-malim-black">
              &ldquo;The knowledge that shapes a nation should be built by the people who live in it.&rdquo;
            </blockquote>
          </RevealWrapper>
        </div>
      </div>
    </section>
  );
}
