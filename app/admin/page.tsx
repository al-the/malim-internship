import { getInterns, getDatabankEntries } from "@/lib/cosmos";
import { Card } from "@/components/ui/Card";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard — Admin" };

export default async function AdminDashboard() {
  const [interns, databankEntries] = await Promise.all([
    getInterns(),
    getDatabankEntries(),
  ]);

  const totalInterns = interns.length;
  const activeInterns = interns.filter((i) => i.status === "active").length;
  const pendingReports = interns.filter((i) => i.reportStatus === "pending").length;
  const pendingDatabank = databankEntries.filter((e) => e.status === "submitted").length;

  const recentActivity = [
    ...interns
      .filter((i) => i.onboardingCompletedAt)
      .map((i) => ({
        name: i.fullName,
        action: "submitted application",
        time: i.onboardingCompletedAt!,
        href: "/admin/interns",
      })),
    ...interns
      .filter((i) => i.reportStatus === "pending" && i.onboardingCompletedAt)
      .map((i) => ({
        name: i.fullName,
        action: "submitted report title",
        time: i.onboardingCompletedAt!,
        href: "/admin/report-titles",
      })),
    ...databankEntries
      .filter((e) => e.submittedAt)
      .map((e) => ({
        name: e.internName,
        action: "submitted databank entry",
        time: e.submittedAt!,
        href: "/admin/databank",
      })),
  ]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 10);

  return (
    <div className="max-w-5xl">
      <h1 className="font-display text-2xl font-normal text-malim-black mb-8">Dashboard</h1>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[
          { label: "Total interns", value: totalInterns, href: "/admin/interns" },
          { label: "Active interns", value: activeInterns, href: "/admin/interns?status=active" },
          { label: "Pending report titles", value: pendingReports, href: "/admin/report-titles" },
          { label: "Pending databank", value: pendingDatabank, href: "/admin/databank" },
        ].map((m) => (
          <Link key={m.label} href={m.href}>
            <Card className="hover:border-malim-secondary transition-colors cursor-pointer">
              <p className="font-sans text-xs text-malim-subtle mb-1">{m.label}</p>
              <p className="font-display text-3xl font-normal text-malim-black">{m.value}</p>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="flex gap-3 mb-10">
        <Link
          href="/admin/interns"
          className="font-sans text-sm font-medium bg-malim-black text-white px-4 py-2 hover:bg-[#2C2C2A] transition-colors rounded-lg"
        >
          Import interns
        </Link>
        <Link
          href="/api/admin/databank/export"
          className="font-sans text-sm font-medium border border-malim-border bg-white text-malim-black px-4 py-2 hover:bg-malim-hover transition-colors rounded-lg"
        >
          Export databank CSV
        </Link>
      </div>

      {/* Activity feed */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-malim-border">
          <h2 className="font-sans font-semibold text-sm text-malim-black">Recent activity</h2>
        </div>
        {recentActivity.length === 0 ? (
          <div className="px-5 py-8 text-center text-sm font-light text-malim-subtle">
            No activity yet.
          </div>
        ) : (
          <ul className="divide-y divide-malim-border">
            {recentActivity.map((a, i) => (
              <li key={i} className="px-5 py-3 flex items-center justify-between gap-4">
                <div>
                  <span className="font-sans text-sm font-medium text-malim-black">{a.name}</span>
                  <span className="font-sans text-sm font-light text-malim-secondary"> {a.action}</span>
                </div>
                <span className="font-sans text-xs text-malim-subtle shrink-0">
                  {new Date(a.time).toLocaleDateString("en-MY", { day: "numeric", month: "short" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
