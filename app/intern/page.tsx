import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getInternByEmail, getSubmissions, getDatabankEntryByInternId, getSettings } from "@/lib/cosmos";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { WEEK_TASKS } from "@/lib/constants";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard — MALIM Internship" };

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default async function InternHomePage() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) redirect("/login");

  const [intern, settings] = await Promise.all([
    getInternByEmail(email),
    getSettings(),
  ]);

  if (!intern) redirect("/access-denied");

  const [submissions, databankEntry] = await Promise.all([
    getSubmissions(intern.id),
    getDatabankEntryByInternId(intern.id),
  ]);

  const currentTask = WEEK_TASKS.find((t) => t.week === intern.currentWeek) || WEEK_TASKS[0];
  const firstName = intern.fullName.split(" ")[0];
  const weekSubmissions = submissions.filter((s) => s.week < intern.currentWeek).length;
  const hasSubmittedThisWeek = submissions.some((s) => s.week === intern.currentWeek);

  const phase = intern.currentWeek <= 4 ? 1 : intern.currentWeek <= 8 ? 2 : 3;
  const phaseNames = {
    1: "Phase 1 — Research & Discovery",
    2: "Phase 2 — Analysis & Build",
    3: "Phase 3 — AI Application & Capstone",
  };

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="font-display text-2xl font-normal text-malim-black">
          {greeting()}, {firstName}.
        </h1>
        <p className="font-sans font-light text-malim-secondary text-sm mt-1">
          {intern.cohort} · Week {intern.currentWeek} of 13
        </p>
      </div>

      {/* Progress */}
      <ProgressBar current={intern.currentWeek} total={13} />

      {/* Current week task */}
      <Card>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="active">Week {intern.currentWeek}</Badge>
              <span className="font-sans text-xs text-malim-subtle">{phaseNames[phase as keyof typeof phaseNames]}</span>
            </div>
            <h2 className="font-sans font-semibold text-malim-black mb-1">{currentTask.title}</h2>
            <p className="font-sans font-light text-malim-secondary text-sm leading-relaxed">{currentTask.description}</p>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-malim-border">
          {hasSubmittedThisWeek ? (
            <p className="text-sm text-malim-subtle font-light">
              ✓ Week {intern.currentWeek} submitted.{" "}
              <Link href="/intern/progress" className="text-malim-black underline underline-offset-2">View progress</Link>
            </p>
          ) : (
            <Link
              href="/intern/submit"
              className="font-sans text-sm font-medium text-malim-black hover:underline"
            >
              Submit this week&rsquo;s work →
            </Link>
          )}
        </div>
      </Card>

      {/* Status cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        {/* Report title */}
        <Card>
          <p className="font-sans text-xs font-medium text-malim-subtle uppercase tracking-wider mb-3">Report title</p>
          <Badge variant={intern.reportStatus as "pending" | "approved" | "rejected" | "default"}>
            {intern.reportStatus.replace("_", " ")}
          </Badge>
          {intern.reportStatus === "approved" && intern.reportTitle && (
            <p className="font-sans text-sm text-malim-black mt-2 font-medium leading-snug">{intern.reportTitle}</p>
          )}
          {intern.reportStatus === "rejected" && intern.reportFeedback && (
            <p className="font-sans text-xs text-malim-secondary mt-2 leading-relaxed line-clamp-2">{intern.reportFeedback}</p>
          )}
          {(intern.reportStatus === "not_submitted" || intern.reportStatus === "rejected") && (
            <Link href="/intern/report-title" className="font-sans text-xs text-malim-black underline underline-offset-2 mt-2 block">
              {intern.reportStatus === "rejected" ? "Resubmit →" : "Submit now →"}
            </Link>
          )}
        </Card>

        {/* Weekly progress */}
        <Card>
          <p className="font-sans text-xs font-medium text-malim-subtle uppercase tracking-wider mb-3">Weekly progress</p>
          <p className="font-display text-2xl font-normal text-malim-black">{weekSubmissions}</p>
          <p className="font-sans text-sm font-light text-malim-secondary">of 13 weeks submitted</p>
        </Card>

        {/* Databank entry */}
        <Card>
          <p className="font-sans text-xs font-medium text-malim-subtle uppercase tracking-wider mb-3">Databank entry</p>
          {intern.reportStatus !== "approved" ? (
            <Badge variant="default">Locked</Badge>
          ) : (
            <Badge variant={(databankEntry?.status || "draft") as "draft" | "submitted" | "approved" | "rejected"}>
              {databankEntry?.status || "Not started"}
            </Badge>
          )}
          {intern.reportStatus === "approved" && (
            <Link href="/intern/databank" className="font-sans text-xs text-malim-black underline underline-offset-2 mt-2 block">
              {databankEntry?.status === "approved" ? "View entry →" : "Open entry →"}
            </Link>
          )}
        </Card>
      </div>

      {/* Resources */}
      <Card>
        <h2 className="font-sans font-semibold text-malim-black mb-4">Resources</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { label: "DOSM publications", href: "https://dosm.gov.my/portal-main/browse-by-theme", desc: "Browse official Malaysian statistics" },
            { label: "Power BI (free)", href: "https://powerbi.microsoft.com/desktop", desc: "Download Power BI Desktop" },
            { label: "Microsoft Learn", href: "https://learn.microsoft.com/power-bi", desc: "Free Power BI tutorials" },
            { label: "Databank guide", href: "#", desc: "How to fill your MALIM databank entry" },
          ].map((r) => (
            <a
              key={r.label}
              href={r.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col p-3 border border-malim-border rounded-lg hover:bg-malim-hover transition-colors"
            >
              <span className="font-sans text-sm font-medium text-malim-black">{r.label}</span>
              <span className="font-sans text-xs font-light text-malim-subtle mt-0.5">{r.desc}</span>
            </a>
          ))}
        </div>
      </Card>
    </div>
  );
}
