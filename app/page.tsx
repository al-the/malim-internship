import { SiteNav } from "@/components/landing/SiteNav";
import { HeroSection } from "@/components/landing/HeroSection";
import { WhoWeAreSection } from "@/components/landing/WhoWeAreSection";
import { WhatYoullDoSection } from "@/components/landing/WhatYoullDoSection";
import { ContributeSection } from "@/components/landing/ContributeSection";
import { LearnSection } from "@/components/landing/LearnSection";
import { WhoShouldApplySection } from "@/components/landing/WhoShouldApplySection";
import { ApplyCTASection } from "@/components/landing/ApplyCTASection";
import { SiteFooter } from "@/components/landing/SiteFooter";

export default function LandingPage() {
  return (
    <>
      <SiteNav />
      <main>
        <HeroSection />
        <WhoWeAreSection />
        <WhatYoullDoSection />
        <ContributeSection />
        <LearnSection />
        <WhoShouldApplySection />
        <ApplyCTASection />
      </main>
      <SiteFooter />
    </>
  );
}
