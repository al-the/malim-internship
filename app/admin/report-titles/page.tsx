"use client";

import { useState, useEffect, useCallback } from "react";
import type { Intern } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Textarea } from "@/components/ui/Textarea";
import { Card } from "@/components/ui/Card";

const tabs = ["all", "pending", "approved", "rejected"] as const;
type Tab = typeof tabs[number];

export default function ReportTitlesPage() {
  const [interns, setInterns] = useState<Intern[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("pending");
  const [selected, setSelected] = useState<Intern | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [rejectNote, setRejectNote] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchInterns = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/report-titles");
    const data = await res.json();
    setInterns(data.interns || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchInterns(); }, [fetchInterns]);

  const withReports = interns.filter((i) => i.reportStatus !== "not_submitted");
  const filtered = tab === "all" ? withReports : withReports.filter((i) => i.reportStatus === tab);

  // Detect duplicates
  const titleCounts: Record<string, number> = {};
  withReports.forEach((i) => {
    if (i.reportTitle) {
      const key = i.reportTitle.toLowerCase().trim();
      titleCounts[key] = (titleCounts[key] || 0) + 1;
    }
  });

  function isDuplicate(intern: Intern) {
    if (!intern.reportTitle) return false;
    return (titleCounts[intern.reportTitle.toLowerCase().trim()] || 0) > 1;
  }

  async function handleAction(action: "approve" | "reject") {
    if (!selected) return;
    if (action === "reject" && !rejectNote.trim()) {
      setShowRejectForm(true);
      return;
    }
    setSaving(true);
    await fetch(`/api/admin/report-titles/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: selected.email, action, feedback: rejectNote }),
    });
    setSaving(false);
    setDrawerOpen(false);
    setRejectNote("");
    setShowRejectForm(false);
    fetchInterns();
  }

  function openDrawer(intern: Intern) {
    setSelected(intern);
    setRejectNote("");
    setShowRejectForm(false);
    setDrawerOpen(true);
  }

  return (
    <div className="max-w-6xl">
      <h1 className="font-display text-2xl font-normal text-malim-black mb-8">Report Titles</h1>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-malim-border">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-sans font-medium capitalize transition-colors border-b-2 -mb-px ${
              tab === t
                ? "border-malim-black text-malim-black"
                : "border-transparent text-malim-subtle hover:text-malim-secondary"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-malim-border">
                {["Intern", "University", "Report title", "Category", "Year", "Status", ""].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-sans font-medium text-malim-subtle text-xs uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-malim-border">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-malim-subtle">Loading…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-malim-subtle">No submissions.</td></tr>
              ) : filtered.map((intern) => (
                <tr key={intern.id} className="hover:bg-malim-hover transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-malim-black">{intern.fullName}</p>
                    <p className="text-xs text-malim-subtle">{intern.email}</p>
                  </td>
                  <td className="px-4 py-3 text-malim-secondary">{intern.university}</td>
                  <td className="px-4 py-3 max-w-xs">
                    <div className="flex items-start gap-2">
                      <span className="text-malim-black truncate">{intern.reportTitle}</span>
                      {isDuplicate(intern) && <Badge variant="duplicate">Duplicate</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-malim-secondary whitespace-nowrap">{intern.reportCategory}</td>
                  <td className="px-4 py-3 text-malim-secondary">{intern.reportYear}</td>
                  <td className="px-4 py-3">
                    <Badge variant={intern.reportStatus as "pending" | "approved" | "rejected"}>
                      {intern.reportStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Button size="sm" variant="ghost" onClick={() => openDrawer(intern)}>Review</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Report title review" width="max-w-lg">
        {selected && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-medium text-malim-subtle uppercase tracking-wider mb-1">Intern</p>
              <p className="font-medium text-malim-black">{selected.fullName}</p>
              <p className="text-sm text-malim-secondary">{selected.email} · {selected.university}</p>
            </div>

            <div className="space-y-3 text-sm border border-malim-border rounded-lg p-4">
              <div>
                <p className="text-xs text-malim-subtle mb-0.5">Report title</p>
                <p className="font-medium text-malim-black">{selected.reportTitle}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-malim-subtle mb-0.5">Year</p>
                  <p className="text-malim-black">{selected.reportYear}</p>
                </div>
                <div>
                  <p className="text-xs text-malim-subtle mb-0.5">Category</p>
                  <p className="text-malim-black">{selected.reportCategory}</p>
                </div>
              </div>
              {selected.reportUrl && (
                <div>
                  <p className="text-xs text-malim-subtle mb-0.5">DOSM URL</p>
                  <a href={selected.reportUrl} target="_blank" rel="noopener noreferrer" className="text-malim-black underline underline-offset-2 text-sm break-all">
                    {selected.reportUrl}
                  </a>
                </div>
              )}
              {selected.reportReason && (
                <div>
                  <p className="text-xs text-malim-subtle mb-0.5">Why this report</p>
                  <p className="text-malim-secondary leading-relaxed">{selected.reportReason}</p>
                </div>
              )}
            </div>

            {selected.reportStatus === "pending" && !showRejectForm && (
              <div className="flex gap-3">
                <Button loading={saving} onClick={() => handleAction("approve")} className="flex-1">
                  Approve
                </Button>
                <Button variant="outline" onClick={() => setShowRejectForm(true)} className="flex-1">
                  Reject
                </Button>
              </div>
            )}

            {showRejectForm && (
              <div className="space-y-3">
                <Textarea
                  label="Rejection note (required)"
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                  placeholder="Explain why and suggest an alternative if applicable…"
                  rows={4}
                />
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setShowRejectForm(false)} className="flex-1">Cancel</Button>
                  <Button variant="outline" loading={saving} onClick={() => handleAction("reject")} className="flex-1 border-malim-danger text-malim-danger hover:bg-red-50">
                    Confirm reject
                  </Button>
                </div>
              </div>
            )}

            {selected.reportStatus !== "pending" && (
              <Badge variant={selected.reportStatus as "approved" | "rejected"} className="text-sm px-3 py-1">
                {selected.reportStatus === "approved" ? "Approved" : "Rejected"}
              </Badge>
            )}

            {selected.reportFeedback && (
              <div className="bg-malim-hover border border-malim-border rounded-lg p-3 text-sm">
                <p className="text-xs text-malim-subtle mb-1">Feedback given</p>
                <p className="text-malim-secondary">{selected.reportFeedback}</p>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
