"use client";

import { useState, useEffect, useCallback } from "react";
import type { WeeklySubmission } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Card } from "@/components/ui/Card";
import { WEEK_TASKS } from "@/lib/constants";

export default function WeeklySubmissionsPage() {
  const [submissions, setSubmissions] = useState<WeeklySubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [weekFilter, setWeekFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<WeeklySubmission | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (weekFilter !== "all") params.set("week", weekFilter);
    if (statusFilter !== "all") params.set("status", statusFilter);
    const res = await fetch(`/api/admin/weekly-submissions?${params}`);
    const data = await res.json();
    setSubmissions(data.submissions || []);
    setLoading(false);
  }, [weekFilter, statusFilter]);

  useEffect(() => { fetchSubmissions(); }, [fetchSubmissions]);

  function openDrawer(sub: WeeklySubmission) {
    setSelected(sub);
    setFeedback("");
    setDrawerOpen(true);
  }

  async function markReviewed() {
    if (!selected) return;
    setSaving(true);
    await fetch(`/api/admin/weekly-submissions/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ internId: selected.internId, feedback }),
    });
    setSaving(false);
    setDrawerOpen(false);
    fetchSubmissions();
  }

  const weekTask = (week: number) => WEEK_TASKS.find((t) => t.week === week);

  const weekOptions = [
    { value: "all", label: "All weeks" },
    ...Array.from({ length: 13 }, (_, i) => ({
      value: String(i + 1),
      label: `Week ${i + 1}`,
    })),
  ];

  return (
    <div className="max-w-6xl">
      <h1 className="font-display text-2xl font-normal text-malim-black mb-8">Weekly Submissions</h1>

      <div className="flex gap-3 mb-6 flex-wrap">
        <Select
          value={weekFilter}
          onChange={(e) => setWeekFilter(e.target.value)}
          options={weekOptions}
          className="w-36"
        />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: "all", label: "All statuses" },
            { value: "submitted", label: "Submitted" },
            { value: "reviewed", label: "Reviewed" },
          ]}
          className="w-40"
        />
      </div>

      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-malim-border">
                {["Intern", "Week", "Title", "Submitted", "Status", ""].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-sans font-medium text-malim-subtle text-xs uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-malim-border">
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-malim-subtle">Loading…</td></tr>
              ) : submissions.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-malim-subtle">No submissions found.</td></tr>
              ) : submissions.map((sub) => (
                <tr key={sub.id} className="hover:bg-malim-hover transition-colors">
                  <td className="px-4 py-3 text-malim-black">{sub.internEmail}</td>
                  <td className="px-4 py-3 text-malim-secondary">Week {sub.week}</td>
                  <td className="px-4 py-3 text-malim-black max-w-xs truncate">{sub.title}</td>
                  <td className="px-4 py-3 text-malim-subtle whitespace-nowrap">
                    {new Date(sub.submittedAt).toLocaleDateString("en-MY")}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={sub.status as "submitted" | "reviewed"}>{sub.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Button size="sm" variant="ghost" onClick={() => openDrawer(sub)}>Review</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title={`Week ${selected?.week} submission`} width="max-w-lg">
        {selected && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-medium text-malim-subtle uppercase tracking-wider mb-1">
                Week {selected.week} — {weekTask(selected.week)?.title}
              </p>
              <p className="text-sm text-malim-secondary">{weekTask(selected.week)?.description}</p>
            </div>

            <div className="border border-malim-border rounded-lg p-4 space-y-3 text-sm">
              <div>
                <p className="text-xs text-malim-subtle mb-0.5">Submission title</p>
                <p className="font-medium text-malim-black">{selected.title}</p>
              </div>
              <div>
                <p className="text-xs text-malim-subtle mb-0.5">What they did</p>
                <p className="text-malim-secondary leading-relaxed">{selected.description}</p>
              </div>
              {selected.fileUrl && (
                <div>
                  <p className="text-xs text-malim-subtle mb-0.5">File / link</p>
                  <a href={selected.fileUrl} target="_blank" rel="noopener noreferrer" className="text-malim-black underline underline-offset-2 break-all">
                    {selected.fileUrl}
                  </a>
                </div>
              )}
              {selected.notes && (
                <div>
                  <p className="text-xs text-malim-subtle mb-0.5">Notes</p>
                  <p className="text-malim-secondary">{selected.notes}</p>
                </div>
              )}
            </div>

            {selected.status === "submitted" && (
              <div className="space-y-3">
                <Textarea
                  label="Feedback for intern"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Optional feedback to send to the intern…"
                  rows={4}
                />
                <Button loading={saving} onClick={markReviewed} className="w-full">
                  Mark as reviewed
                </Button>
              </div>
            )}

            {selected.status === "reviewed" && (
              <div>
                <Badge variant="reviewed">Reviewed</Badge>
                {selected.feedback && (
                  <div className="mt-3 bg-malim-hover border border-malim-border rounded-lg p-3 text-sm">
                    <p className="text-xs text-malim-subtle mb-1">Feedback given</p>
                    <p className="text-malim-secondary">{selected.feedback}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
