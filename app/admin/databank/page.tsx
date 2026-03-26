"use client";

import { useState, useEffect, useCallback } from "react";
import type { DatabankEntry } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Textarea } from "@/components/ui/Textarea";
import { Card } from "@/components/ui/Card";

const tabs = ["all", "submitted", "approved", "rejected"] as const;
type Tab = typeof tabs[number];

export default function AdminDatabankPage() {
  const [entries, setEntries] = useState<DatabankEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("submitted");
  const [selected, setSelected] = useState<DatabankEntry | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/databank${tab !== "all" ? `?status=${tab}` : ""}`);
    const data = await res.json();
    setEntries(data.entries || []);
    setLoading(false);
  }, [tab]);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  const filtered = tab === "all" ? entries : entries.filter((e) => e.status === tab);

  async function handleAction(action: "approve" | "reject") {
    if (!selected) return;
    setSaving(true);
    await fetch(`/api/admin/databank/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ internId: selected.internId, action, feedback }),
    });
    setSaving(false);
    setDrawerOpen(false);
    setFeedback("");
    setShowRejectForm(false);
    fetchEntries();
  }

  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-2xl font-normal text-malim-black">Databank Entries</h1>
        <a
          href="/api/admin/databank/export"
          className="font-sans text-sm font-medium border border-malim-border bg-white text-malim-black px-4 py-2 hover:bg-malim-hover transition-colors rounded-lg"
        >
          Export CSV
        </a>
      </div>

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
                {["Intern", "Report title", "Category", "Year", "Status", "Submitted", ""].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-sans font-medium text-malim-subtle text-xs uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-malim-border">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-malim-subtle">Loading…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-malim-subtle">No entries found.</td></tr>
              ) : filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-malim-hover transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-malim-black">{entry.internName}</p>
                    <p className="text-xs text-malim-subtle">{entry.cohort}</p>
                  </td>
                  <td className="px-4 py-3 text-malim-black max-w-xs truncate">{entry.reportTitle}</td>
                  <td className="px-4 py-3 text-malim-secondary whitespace-nowrap">{entry.dosomCategory}</td>
                  <td className="px-4 py-3 text-malim-secondary">{entry.publicationYear}</td>
                  <td className="px-4 py-3">
                    <Badge variant={entry.status as "submitted" | "approved" | "rejected" | "draft"}>
                      {entry.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-malim-subtle whitespace-nowrap">
                    {entry.submittedAt ? new Date(entry.submittedAt).toLocaleDateString("en-MY") : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Button size="sm" variant="ghost" onClick={() => { setSelected(entry); setDrawerOpen(true); setFeedback(""); setShowRejectForm(false); }}>
                      Review
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Databank entry review" width="max-w-2xl">
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div>
                <p className="font-medium text-malim-black">{selected.internName}</p>
                <p className="text-sm text-malim-secondary">{selected.cohort}</p>
              </div>
              <Badge variant={selected.status as "submitted" | "approved" | "rejected" | "draft"}>{selected.status}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ["Report title", selected.reportTitle],
                ["Year", selected.publicationYear],
                ["Category", selected.dosomCategory],
                ["Scope", selected.geographicScope],
              ].map(([label, val]) => (
                <div key={label}>
                  <p className="text-xs text-malim-subtle mb-0.5">{label}</p>
                  <p className="text-malim-black">{val}</p>
                </div>
              ))}
            </div>

            {selected.sourceUrl && (
              <div>
                <p className="text-xs text-malim-subtle mb-0.5">Source URL</p>
                <a href={selected.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-malim-black underline underline-offset-2 break-all">
                  {selected.sourceUrl}
                </a>
              </div>
            )}

            {selected.keyStats?.length > 0 && (
              <div>
                <p className="text-xs text-malim-subtle mb-2">Key statistics</p>
                <div className="space-y-1">
                  {selected.keyStats.map((s, i) => (
                    <div key={i} className="flex gap-2 text-sm">
                      <span className="text-malim-secondary">{s.label}:</span>
                      <span className="font-medium text-malim-black">{s.value} {s.unit}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selected.tags?.length > 0 && (
              <div>
                <p className="text-xs text-malim-subtle mb-2">Tags</p>
                <div className="flex flex-wrap gap-1.5">
                  {selected.tags.map((t) => (
                    <span key={t} className="text-xs bg-malim-active text-malim-black px-2 py-1 rounded">{t}</span>
                  ))}
                </div>
              </div>
            )}

            {[
              ["What it covers", selected.whatItCovers],
              ["Notable trends", selected.notableTrends],
              ["Why it matters", selected.whyItMatters],
              ["AI relevance", selected.aiRelevance],
            ].filter(([, v]) => v).map(([label, val]) => (
              <div key={label as string}>
                <p className="text-xs text-malim-subtle mb-0.5">{label as string}</p>
                <p className="text-sm text-malim-secondary leading-relaxed">{val as string}</p>
              </div>
            ))}

            {selected.keyFindings?.length > 0 && (
              <div>
                <p className="text-xs text-malim-subtle mb-2">Key findings</p>
                <ul className="space-y-1">
                  {selected.keyFindings.map((f, i) => (
                    <li key={i} className="text-sm text-malim-secondary flex gap-2">
                      <span className="text-malim-border">—</span>{f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selected.status === "submitted" && !showRejectForm && (
              <div className="flex gap-3 pt-2 border-t border-malim-border">
                <Button loading={saving} onClick={() => handleAction("approve")} className="flex-1">
                  Approve
                </Button>
                <Button variant="outline" onClick={() => setShowRejectForm(true)} className="flex-1">
                  Reject
                </Button>
              </div>
            )}

            {showRejectForm && (
              <div className="space-y-3 pt-2 border-t border-malim-border">
                <Textarea
                  label="Rejection feedback (required)"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Explain what needs to be improved…"
                  rows={4}
                />
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setShowRejectForm(false)} className="flex-1">Cancel</Button>
                  <Button variant="outline" loading={saving} onClick={() => handleAction("reject")} disabled={!feedback.trim()} className="flex-1 border-malim-danger text-malim-danger hover:bg-red-50">
                    Confirm reject
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
