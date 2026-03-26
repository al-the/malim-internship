"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { StepProgress } from "@/components/ui/ProgressBar";
import { DOSM_CATEGORIES, YEAR_OPTIONS } from "@/lib/constants";

type Step = 1 | 2 | 3;

interface Step1Data {
  fullName: string;
  university: string;
  course: string;
  year: string;
}

interface Step3Data {
  reportTitle: string;
  reportYear: string;
  reportCategory: string;
  reportUrl: string;
  reportReason: string;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Step 1
  const [s1, setS1] = useState<Step1Data>({ fullName: "", university: "", course: "", year: "" });
  // Step 2
  const [agreed1, setAgreed1] = useState(false);
  const [agreed2, setAgreed2] = useState(false);
  // Step 3
  const [s3, setS3] = useState<Step3Data>({ reportTitle: "", reportYear: "", reportCategory: "", reportUrl: "", reportReason: "" });

  async function saveStep(stepNum: number, data: object) {
    const res = await fetch("/api/onboarding", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ step: stepNum, ...data }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      throw new Error(j.error || "Something went wrong. Please try again.");
    }
  }

  async function handleStep1Submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!s1.fullName || !s1.university || !s1.course || !s1.year) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    try {
      await saveStep(1, s1);
      setStep(2);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleStep2Submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!agreed1 || !agreed2) {
      setError("Please agree to both items to continue.");
      return;
    }
    setLoading(true);
    try {
      await saveStep(2, { agreedToTerms: true });
      setStep(3);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleStep3Submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const { reportTitle, reportYear, reportCategory, reportUrl, reportReason } = s3;
    if (!reportTitle || !reportYear || !reportCategory || !reportUrl || !reportReason) {
      setError("Please fill in all fields.");
      return;
    }
    const urlValid = reportUrl.includes("dosm.gov.my");
    if (!urlValid) {
      setError("The report URL must be from dosm.gov.my.");
      return;
    }
    const wordCount = reportReason.trim().split(/\s+/).length;
    if (wordCount > 150) {
      setError("'Why this report' must be 150 words or fewer.");
      return;
    }
    setLoading(true);
    try {
      await saveStep(3, s3);
      router.push("/onboarding/submitted");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-malim-bg flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-9 h-9 bg-malim-black flex items-center justify-center font-bold text-sm text-white">M</div>
          <span className="font-sans font-medium text-malim-black">MALIM Internship</span>
        </div>

        {/* Step indicator */}
        <div className="mb-8">
          <p className="font-sans text-xs text-malim-subtle mb-3">{step} of 3</p>
          <StepProgress current={step} total={3} />
        </div>

        {/* Step 1 */}
        {step === 1 && (
          <form onSubmit={handleStep1Submit} className="space-y-6">
            <div>
              <h1 className="font-display text-2xl font-normal text-malim-black mb-1">About you.</h1>
              <p className="font-sans font-light text-malim-secondary text-sm leading-relaxed">
                Tell us a bit about yourself so we can set up your intern profile.
              </p>
            </div>

            <Input
              label="Full name"
              required
              value={s1.fullName}
              onChange={(e) => setS1({ ...s1, fullName: e.target.value })}
              placeholder="Your full name"
            />
            <Input
              label="University / institution"
              required
              value={s1.university}
              onChange={(e) => setS1({ ...s1, university: e.target.value })}
              placeholder="e.g. Universiti Malaya"
            />
            <Input
              label="Course / program"
              required
              value={s1.course}
              onChange={(e) => setS1({ ...s1, course: e.target.value })}
              placeholder="e.g. Bachelor of Economics"
            />
            <Select
              label="Year of study"
              required
              value={s1.year}
              onChange={(e) => setS1({ ...s1, year: e.target.value })}
              placeholder="Select year"
              options={YEAR_OPTIONS.map((y) => ({ value: y, label: y }))}
            />

            {error && <p className="text-sm text-malim-danger">{error}</p>}

            <Button type="submit" size="lg" loading={loading} className="w-full">
              Continue →
            </Button>
          </form>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <form onSubmit={handleStep2Submit} className="space-y-6">
            <div>
              <h1 className="font-display text-2xl font-normal text-malim-black mb-1">Your commitment.</h1>
              <p className="font-sans font-light text-malim-secondary text-sm leading-relaxed">
                Here&rsquo;s what you&rsquo;re committing to.
              </p>
            </div>

            {/* Program card */}
            <div className="bg-white border border-malim-border rounded-card p-5 space-y-3">
              <div className="grid grid-cols-3 gap-4 pb-4 border-b border-malim-border">
                {[["90", "Days"], ["13", "Weeks"], ["Free", "Access"]].map(([val, label]) => (
                  <div key={label} className="text-center">
                    <p className="font-display text-2xl font-normal text-malim-black">{val}</p>
                    <p className="font-sans text-xs text-malim-subtle">{label}</p>
                  </div>
                ))}
              </div>
              <ul className="space-y-2 text-sm font-light text-malim-secondary leading-relaxed">
                {[
                  "5–8 hours per week",
                  "Weekly deliverable submissions",
                  "One DOSM report researched in full",
                  "One Power BI dashboard",
                  "One capstone presentation",
                  "One databank entry for MALIM",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-malim-border mt-0.5">—</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={agreed1}
                  onChange={(e) => setAgreed1(e.target.checked)}
                  className="mt-0.5 accent-malim-black"
                />
                <span className="font-sans text-sm text-malim-secondary leading-relaxed">
                  I understand this is a 90-day commitment with weekly deliverables
                </span>
              </label>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreed2}
                  onChange={(e) => setAgreed2(e.target.checked)}
                  className="mt-0.5 accent-malim-black"
                />
                <span className="font-sans text-sm text-malim-secondary leading-relaxed">
                  I agree to MALIM&rsquo;s terms and data usage policy
                </span>
              </label>
            </div>

            {error && <p className="text-sm text-malim-danger">{error}</p>}

            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">
                ← Back
              </Button>
              <Button type="submit" size="md" loading={loading} className="flex-1">
                Continue →
              </Button>
            </div>
          </form>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <form onSubmit={handleStep3Submit} className="space-y-6">
            <div>
              <h1 className="font-display text-2xl font-normal text-malim-black mb-1">Now, find your report.</h1>
              <p className="font-sans font-light text-malim-secondary text-sm leading-relaxed">
                Before we can confirm your place in the cohort, we need to know which DOSM report you want to research.
                Visit{" "}
                <a href="https://dosm.gov.my" target="_blank" rel="noopener noreferrer" className="text-malim-black underline underline-offset-2">
                  dosm.gov.my
                </a>
                , explore freely, and come back with a report that genuinely interests you. There are no wrong answers — follow your curiosity.
              </p>
            </div>

            <div className="bg-malim-hover border border-malim-border rounded-lg p-4 text-sm font-light text-malim-secondary leading-relaxed">
              DOSM publishes reports on population, labour force, household income, GDP, trade, prices, agriculture, digital economy, and more.{" "}
              <a href="https://dosm.gov.my/portal-main/browse-by-theme" target="_blank" rel="noopener noreferrer" className="text-malim-black underline underline-offset-2">
                Browse DOSM publications →
              </a>
            </div>

            <Input
              label="Report title"
              required
              value={s3.reportTitle}
              onChange={(e) => setS3({ ...s3, reportTitle: e.target.value })}
              placeholder="Official title as listed on DOSM"
            />
            <Input
              label="Publication year"
              required
              value={s3.reportYear}
              onChange={(e) => setS3({ ...s3, reportYear: e.target.value })}
              placeholder="e.g. 2024"
              maxLength={4}
            />
            <Select
              label="DOSM category"
              required
              value={s3.reportCategory}
              onChange={(e) => setS3({ ...s3, reportCategory: e.target.value })}
              placeholder="Select a category"
              options={DOSM_CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
            <Input
              label="DOSM report URL"
              required
              type="url"
              value={s3.reportUrl}
              onChange={(e) => setS3({ ...s3, reportUrl: e.target.value })}
              placeholder="https://dosm.gov.my/..."
              helper="Must be a link from dosm.gov.my"
            />
            <Textarea
              label="Why this report? What excites you about it?"
              required
              value={s3.reportReason}
              onChange={(e) => setS3({ ...s3, reportReason: e.target.value })}
              maxWords={150}
              rows={5}
              placeholder="Be specific and honest. This is the most important part of your application."
            />

            {error && <p className="text-sm text-malim-danger">{error}</p>}

            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => setStep(2)} className="flex-1">
                ← Back
              </Button>
              <Button type="submit" size="md" loading={loading} className="flex-1">
                Submit application →
              </Button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
