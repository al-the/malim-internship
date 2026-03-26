import { RevealWrapper } from "./RevealWrapper";

const skills = [
  { n: "1", name: "Research & Analysis", desc: "Navigating real government data sources like DOSM" },
  { n: "2", name: "Data Visualisation", desc: "Building Power BI dashboards from real Malaysian data" },
  { n: "3", name: "Structured Writing", desc: "Turning dense reports into clear, usable summaries" },
  { n: "4", name: "AI Literacy", desc: "Understanding how structured knowledge powers AI" },
];

export function LearnSection() {
  return (
    <section className="bg-malim-bg py-24 md:py-36 px-6 md:px-12 border-t border-malim-border">
      <div className="max-w-7xl mx-auto">
        <RevealWrapper>
          <h2 className="font-display text-[clamp(2rem,5vw,3rem)] font-normal leading-[1.15] text-malim-black mb-20">
            Skills you&rsquo;ll carry forward.
          </h2>
        </RevealWrapper>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12 md:gap-16">
          {skills.map((skill, i) => (
            <RevealWrapper key={skill.n} delay={i * 80}>
              <div>
                <span className="font-display text-5xl font-normal text-malim-border leading-none block mb-5">
                  {skill.n}
                </span>
                <h3 className="font-sans font-semibold text-malim-black mb-2">{skill.name}</h3>
                <p className="font-sans font-light text-malim-secondary leading-[1.75] text-sm">{skill.desc}</p>
              </div>
            </RevealWrapper>
          ))}
        </div>
      </div>
    </section>
  );
}
