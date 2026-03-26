"use client";

import { useState, useEffect, useCallback } from "react";
import type { Intern } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { Drawer } from "@/components/ui/Drawer";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Card } from "@/components/ui/Card";

const statusOptions = [
  { value: "all", label: "All" },
  { value: "pending_review", label: "Pending Review" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "withdrawn", label: "Withdrawn" },
  { value: "rejected", label: "Rejected" },
];

export default function AdminInternsPage() {
  const [interns, setInterns] = useState<Intern[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [selected, setSelected] = useState<Intern | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Import state
  const [csvText, setCsvText] = useState("");
  const [importPreview, setImportPreview] = useState<{ fullName: string; email: string; university: string; course: string }[]>([]);
  const [importError, setImportError] = useState("");
  const [importing, setImporting] = useState(false);

  // Edit state
  const [editWeek, setEditWeek] = useState(1);
  const [editStatus, setEditStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const fetchInterns = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/interns${filter !== "all" ? `?status=${filter}` : ""}`);
    const data = await res.json();
    setInterns(data.interns || []);
    setLoading(false);
  }, [filter]);

  useEffect(() => { fetchInterns(); }, [fetchInterns]);

  const filtered = interns.filter((i) =>
    search === "" ||
    i.fullName.toLowerCase().includes(search.toLowerCase()) ||
    i.email.toLowerCase().includes(search.toLowerCase())
  );

  function parseCSV(text: string) {
    const lines = text.trim().split("\n");
    const rows = lines.filter((l) => l.trim() && !l.toLowerCase().startsWith("fullname"));
    const parsed = rows.map((row) => {
      const [fullName, email, university, course] = row.split(",").map((s) => s.trim());
      return { fullName, email, university, course };
    });
    const errors = parsed.filter((r) => !r.email?.includes("@"));
    if (errors.length) {
      setImportError(`Invalid emails on ${errors.length} row(s). Please check the CSV.`);
      return;
    }
    setImportError("");
    setImportPreview(parsed);
  }

  async function confirmImport() {
    setImporting(true);
    const res = await fetch("/api/admin/interns/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interns: importPreview }),
    });
    const data = await res.json();
    if (res.ok) {
      setImportOpen(false);
      setCsvText("");
      setImportPreview([]);
      fetchInterns();
      alert(`Successfully imported ${data.count} interns.`);
    } else {
      setImportError(data.error || "Import failed.");
    }
    setImporting(false);
  }

  function openDrawer(intern: Intern) {
    setSelected(intern);
    setEditWeek(intern.currentWeek);
    setEditStatus(intern.status);
    setConfirmDelete(false);
    setDrawerOpen(true);
  }

  async function saveInternChanges() {
    if (!selected) return;
    setSaving(true);
    await fetch(`/api/admin/interns/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: selected.email, currentWeek: editWeek, status: editStatus }),
    });
    setSaving(false);
    setDrawerOpen(false);
    fetchInterns();
  }

  async function deleteIntern() {
    if (!selected) return;
    setDeleting(true);
    await fetch(`/api/admin/interns/${selected.id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: selected.email }),
    });
    setDeleting(false);
    setDrawerOpen(false);
    fetchInterns();
  }

  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-2xl font-normal text-malim-black">Interns</h1>
        <Button onClick={() => setImportOpen(true)}>Import interns</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <Input
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          options={statusOptions}
          className="w-44"
        />
      </div>

      {/* Table */}
      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-malim-border">
                {["Name", "University", "Course", "Week", "Report", "Status", ""].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-sans font-medium text-malim-subtle text-xs uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-malim-border">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-malim-subtle">Loading…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-malim-subtle">No interns found.</td></tr>
              ) : filtered.map((intern) => (
                <tr key={intern.id} className="hover:bg-malim-hover transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-malim-black">{intern.fullName}</p>
                    <p className="text-xs text-malim-subtle">{intern.email}</p>
                  </td>
                  <td className="px-4 py-3 text-malim-secondary">{intern.university}</td>
                  <td className="px-4 py-3 text-malim-secondary">{intern.course}</td>
                  <td className="px-4 py-3 text-malim-secondary">{intern.currentWeek}</td>
                  <td className="px-4 py-3">
                    <Badge variant={intern.reportStatus as "pending" | "approved" | "rejected" | "default"}>
                      {intern.reportStatus.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={intern.status as "active" | "onboarding" | "pending" | "completed" | "withdrawn" | "rejected"}>
                      {intern.status.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Button size="sm" variant="ghost" onClick={() => openDrawer(intern)}>View</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Import modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import interns"
        size="lg"
        footer={
          importPreview.length > 0 ? (
            <>
              <Button variant="outline" onClick={() => setImportPreview([])}>Back</Button>
              <Button loading={importing} onClick={confirmImport}>
                Confirm import ({importPreview.length} interns)
              </Button>
            </>
          ) : undefined
        }
      >
        {importPreview.length === 0 ? (
          <div className="space-y-4">
            <p className="text-sm font-light text-malim-secondary leading-relaxed">
              Paste a CSV with columns: <code className="text-malim-black bg-malim-hover px-1 rounded">fullName, email, university, course</code> — one per line. Header row is optional.
            </p>
            <textarea
              className="w-full h-40 px-3 py-2.5 text-sm font-mono bg-white border border-malim-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-malim-black"
              placeholder={"Ahmad Zulkifli, ahmad@um.edu.my, Universiti Malaya, Economics\nSiti Nur, siti@utm.my, UTM, Computer Science"}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
            />
            {importError && <p className="text-sm text-malim-danger">{importError}</p>}
            <Button onClick={() => parseCSV(csvText)} disabled={!csvText.trim()}>
              Preview import
            </Button>
          </div>
        ) : (
          <div>
            <p className="text-sm font-light text-malim-secondary mb-4">{importPreview.length} interns ready to import:</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border border-malim-border rounded-lg overflow-hidden">
                <thead className="bg-malim-hover">
                  <tr>
                    {["Name", "Email", "University", "Course"].map((h) => (
                      <th key={h} className="px-3 py-2 text-left text-xs font-medium text-malim-subtle">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-malim-border">
                  {importPreview.map((r, i) => (
                    <tr key={i}>
                      <td className="px-3 py-2 text-malim-black">{r.fullName}</td>
                      <td className="px-3 py-2 text-malim-secondary">{r.email}</td>
                      <td className="px-3 py-2 text-malim-secondary">{r.university}</td>
                      <td className="px-3 py-2 text-malim-secondary">{r.course}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      {/* Intern detail drawer */}
      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title={selected?.fullName} width="max-w-lg">
        {selected && (
          <div className="space-y-6">
            <div className="space-y-1 text-sm">
              <p><span className="text-malim-subtle">Email:</span> {selected.email}</p>
              <p><span className="text-malim-subtle">University:</span> {selected.university}</p>
              <p><span className="text-malim-subtle">Course:</span> {selected.course}</p>
              <p><span className="text-malim-subtle">Cohort:</span> {selected.cohort}</p>
              <p><span className="text-malim-subtle">Start date:</span> {selected.startDate}</p>
            </div>

            <div>
              <p className="text-xs font-medium text-malim-subtle mb-2 uppercase tracking-wider">Week progress</p>
              <ProgressBar current={selected.currentWeek} total={13} />
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-malim-subtle uppercase tracking-wider block mb-1.5">Current week (1–13)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    max={13}
                    value={editWeek}
                    onChange={(e) => setEditWeek(Number(e.target.value))}
                    className="w-20 px-3 py-2 text-sm border border-malim-border rounded-lg focus:outline-none focus:ring-2 focus:ring-malim-black"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-malim-subtle uppercase tracking-wider block mb-1.5">Status</label>
                <Select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  options={[
                    { value: "onboarding", label: "Onboarding" },
                    { value: "pending_review", label: "Pending Review" },
                    { value: "active", label: "Active" },
                    { value: "completed", label: "Completed" },
                    { value: "withdrawn", label: "Withdrawn" },
                    { value: "rejected", label: "Rejected" },
                  ]}
                />
              </div>
              <Button loading={saving} onClick={saveInternChanges} className="w-full">Save changes</Button>
            </div>

            {selected.reportTitle && (
              <div className="space-y-1 text-sm border-t border-malim-border pt-4">
                <p className="text-xs font-medium text-malim-subtle uppercase tracking-wider mb-2">Report title</p>
                <Badge variant={selected.reportStatus as "pending" | "approved" | "rejected"}>{selected.reportStatus}</Badge>
                <p className="font-medium text-malim-black mt-2">{selected.reportTitle}</p>
                <p className="text-malim-secondary">{selected.reportCategory} · {selected.reportYear}</p>
                {selected.reportUrl && (
                  <a href={selected.reportUrl} target="_blank" rel="noopener noreferrer" className="text-malim-black underline underline-offset-2 text-xs">
                    View report →
                  </a>
                )}
              </div>
            )}

            <div className="border-t border-malim-danger/20 pt-4">
              {!confirmDelete ? (
                <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
                  Delete intern
                </Button>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm text-malim-danger font-medium">
                    This will permanently remove {selected.fullName} from the portal.
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setConfirmDelete(false)}>Cancel</Button>
                    <Button variant="danger" size="sm" loading={deleting} onClick={deleteIntern}>Confirm delete</Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
