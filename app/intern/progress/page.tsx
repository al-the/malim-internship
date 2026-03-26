import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getInternByEmail, getSubmissions, getDatabankEntryByInternId } from "@/lib/cosmos";
import { WEEK_TASKS } from "@/lib/constants";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export const dynamic = "force-dynamic";
export const metadata = { title: "Progress — MALIM Internship" };

export default async function ProgressPage() {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) redirect("/login");

  const intern = await getInternByEmail(email);
  if (!intern) redirect("/access-denied");

  const [submissions, databankEntry] = await Promise.all([
    getSubmissions(intern.id),
    getDatabankEntryByInternId(intern.id),
  ]);

  const submissionMap = new Map(submissions.map((s) => [s.week, s]));

  function weekStatus(week: number): "upcoming" | "current" | "submitted" | "reviewed" {
    if (week > intern!.currentWeek) return "upcoming";
    if (week === intern!.currentWeek) return "current";
    const sub = submissionMap.get(week);
    if (!sub) return "current"; // past week with no submission
    return sub.status === "reviewed" ? "reviewed" : "submitted";
  }

  const weekStatusVariants: Record<string, "default" | "pending" | "active" | "reviewed"> = {
    upcoming: "default",
    current: "active",
    submitted: "pending",
    reviewed: "reviewed",
  };

  const submittedCount = submissions.length;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="font-display text-2xl font-normal text-malim-black">Your progress</h1>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <p className="font-sans text-xs text-malim-subtle mb-1">Weeks submitted</p>
          <p className="font-display text-2xl font-normal text-malim-black">{submittedCount} <span className="text-base text-malim-subtle font-normal">/ 13</span></p>
        </Card>
        <Card>
          <p className="font-sans text-xs text-malim-subtle mb-1">Report title</p>
          <Badge variant={intern.reportStatus as "pending" | "approved" | "rejected" | "default"}>
            {intern.reportStatus.replace("_", " ")}
          </Badge>
        </Card>
        <Card>
          <p className="font-sans text-xs text-malim-subtle mb-1">Databank</p>
          <Badge variant={(databankEntry?.status || "default") as "draft" | "submitted" | "approved" | "rejected" | "default"}>
            {databankEntry?.status || "Not started"}
          </Badge>
        </Card>
      </div>

      {/* Week timeline */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-malim-border">
          <h2 className="font-sans font-semibold text-sm text-malim-black">Week by week</h2>
        </div>
        <ul className="divide-y divide-malim-border">
          {WEEK_TASKS.map((task) => {
            const status = weekStatus(task.week);
            const sub = submissionMap.get(task.week);
            const isCurrent = status === "current";

            return (
              <li
                key={task.week}
                className={`px-5 py-4 ${isCurrent ? "bg-malim-hover" : ""}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-sans text-xs font-medium text-malim-subtle uppercase tracking-wider">
                        Week {task.week}
                      </span>
                      <Badge variant={weekStatusVariants[status]}>
                        {status}
                      </Badge>
                    </div>
                    <p className="font-sans text-sm font-medium text-malim-black">{task.title}</p>
                    {sub?.feedback && (
                      <details className="mt-2">
                        <summary className="font-sans text-xs text-malim-subtle cursor-pointer hover:text-malim-secondary">
                          View feedback
                        </summary>
                        <p className="font-sans text-sm font-light text-malim-secondary leading-relaxed mt-2 pl-2 border-l border-malim-border">
                          {sub.feedback}
                        </p>
                      </details>
                    )}
                  </div>
                  {sub && (
                    <span className="font-sans text-xs text-malim-subtle shrink-0">
                      {new Date(sub.submittedAt).toLocaleDateString("en-MY", { day: "numeric", month: "short" })}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
