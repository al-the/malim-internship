import { RevealWrapper } from "./RevealWrapper";

const phases = [
  {
    number: "01",
    title: "Research & Discovery",
    weeks: "Weeks 1–4",
    description: "Find your DOSM report. Go deep. Understand the data.",
  },
  {
    number: "02",
    title: "Analysis & Build",
    weeks: "Weeks 5–8",
    description: "Structure the data. Build Power BI. Write the brief.",
  },
  {
    number: "03",
    title: "AI Application & Capstone",
    weeks: "Weeks 9–13",
    description: "Find the AI angle. Submit your databank entry. Get certified.",
  },
];

export function WhatYoullDoSection() {
  return (
    <section className="bg-malim-bg py-24 md:py-36 px-6 md:px-12 border-t border-malim-border">
      <div className="max-w-7xl mx-auto">
        <RevealWrapper>
          <p className="font-sans text-xs font-medium tracking-[0.15em] uppercase text-malim-subtle mb-4 text-center">
            Program Structure
          </p>
          <h2 className="font-display text-[clamp(2rem,5vw,3rem)] font-normal leading-[1.15] text-malim-black text-center mb-20">
            Thirteen weeks. One complete contribution.
          </h2>
        </RevealWrapper>

        <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-malim-border">
          {phases.map((phase, i) => (
            <RevealWrapper key={phase.number} delay={i * 100} className="px-0 md:px-10 py-10 md:py-0 first:pt-0 last:pb-0 md:first:pl-0 md:last:pr-0">
              <div>
                <span className="font-display text-[4rem] font-normal text-malim-border leading-none block mb-4">
                  {phase.number}
                </span>
                <h3 className="font-sans font-semibold text-malim-black mb-1">{phase.title}</h3>
                <p className="font-sans text-xs text-malim-subtle mb-4 uppercase tracking-wider">{phase.weeks}</p>
                <p className="font-sans font-light text-malim-secondary leading-[1.75]">{phase.description}</p>
              </div>
            </RevealWrapper>
          ))}
        </div>
      </div>
    </section>
  );
}
