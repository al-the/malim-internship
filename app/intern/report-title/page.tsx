"use client";

import { useState, useEffect } from "react";
import type { Intern } from "@/lib/types";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { DOSM_CATEGORIES } from "@/lib/constants";

export default function ReportTitlePage() {
  const [intern, setIntern] = useState<Intern | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    reportTitle: "",
    reportYear: "",
    reportCategory: "",
    reportUrl: "",
    reportReason: "",
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/intern/me")
      .then((r) => r.json())
      .then((d) => {
        setIntern(d.intern);
        if (d.intern?.reportTitle) {
          setForm({
            reportTitle: d.intern.reportTitle || "",
            reportYear: d.intern.reportYear || "",
            reportCategory: d.intern.reportCategory || "",
            reportUrl: d.intern.reportUrl || "",
            reportReason: d.intern.reportReason || "",
          });
        }
        setLoading(false);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.reportUrl.includes("dosm.gov.my")) {
      setError("Report URL must be from dosm.gov.my");
      return;
    }
    setSaving(true);
    const method = intern?.reportStatus === "rejected" ? "PATCH" : "POST";
    const res = await fetch("/api/intern/report-title", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      setSuccess(true);
      setIntern(data.intern);
    } else {
      setError(data.error || "Something went wrong.");
    }
    setSaving(false);
  }

  if (loading) return <div className="text-sm text-malim-subtle py-8">Loading…</div>;
  if (!intern) return null;

  const isEditable = intern.reportStatus === "not_submitted" || intern.reportStatus === "rejected";
  const isPending = intern.reportStatus === "pending";
  const isApproved = intern.reportStatus === "approved";

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-normal text-malim-black">Choose your DOSM report</h1>
        <p className="font-sans font-light text-malim-secondary text-sm leading-relaxed mt-2">
          Visit{" "}
          <a href="https://dosm.gov.my" target="_blank" rel="noopener noreferrer" className="text-malim-black underline underline-offset-2">
            dosm.gov.my
          </a>{" "}
          and find a report that genuinely interests you. There are no wrong answers.
        </p>
      </div>

      {isPending && (
        <Card>
          <Badge variant="pending">Under review</Badge>
          <p className="font-sans text-sm font-light text-malim-secondary mt-3 leading-relaxed">
            Your report title is under review. We&rsquo;ll get back to you within 2 working days.
          </p>
          <div className="mt-4 space-y-2 text-sm">
            <p><span className="text-malim-subtle">Title:</span> <span className="font-medium text-malim-black">{intern.reportTitle}</span></p>
            <p><span className="text-malim-subtle">Category:</span> {intern.reportCategory}</p>
            <p><span className="text-malim-subtle">Year:</span> {intern.reportYear}</p>
          </div>
        </Card>
      )}

      {isApproved && (
        <Card>
          <Badge variant="approved">Approved</Badge>
          <div className="mt-4 space-y-2 text-sm">
            <p className="font-medium text-malim-black">{intern.reportTitle}</p>
            <p className="text-malim-secondary">{intern.reportCategory} · {intern.reportYear}</p>
            {intern.reportUrl && (
              <a href={intern.reportUrl} target="_blank" rel="noopener noreferrer" className="text-malim-black underline underline-offset-2 text-xs block">
                View report →
              </a>
            )}
          </div>
          <p className="font-sans text-sm font-light text-malim-secondary mt-3">
            Your databank entry is unlocked.{" "}
            <a href="/intern/databank" className="text-malim-black underline underline-offset-2">Start filling it →</a>
          </p>
        </Card>
      )}

      {isEditable && !success && (
        <>
          {intern.reportStatus === "rejected" && intern.reportFeedback && (
            <div className="border border-malim-border rounded-lg p-4 bg-malim-hover">
              <p className="text-xs font-medium text-malim-subtle mb-1 uppercase tracking-wider">Feedback from last submission</p>
              <p className="text-sm text-malim-secondary leading-relaxed">{intern.reportFeedback}</p>
            </div>
          )}

          <div className="bg-malim-hover border border-malim-border rounded-lg p-4 text-sm font-light text-malim-secondary leading-relaxed">
            DOSM publishes reports on population, labour force, household income, GDP, trade, prices, agriculture, digital economy, and more.{" "}
            <a href="https://dosm.gov.my/portal-main/browse-by-theme" target="_blank" rel="noopener noreferrer" className="text-malim-black underline underline-offset-2">
              Browse DOSM publications →
            </a>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Report title"
              required
              value={form.reportTitle}
              onChange={(e) => setForm({ ...form, reportTitle: e.target.value })}
              placeholder="Official title as listed on DOSM"
              helper="Copy the title exactly as listed on dosm.gov.my"
            />
            <Input
              label="Publication year"
              required
              value={form.reportYear}
              onChange={(e) => setForm({ ...form, reportYear: e.target.value })}
              placeholder="e.g. 2024"
              maxLength={4}
            />
            <Select
              label="DOSM category"
              required
              value={form.reportCategory}
              onChange={(e) => setForm({ ...form, reportCategory: e.target.value })}
              placeholder="Select a category"
              options={DOSM_CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
            <Input
              label="DOSM report URL"
              required
              type="url"
              value={form.reportUrl}
              onChange={(e) => setForm({ ...form, reportUrl: e.target.value })}
              placeholder="https://dosm.gov.my/..."
              helper="Must be from dosm.gov.my"
            />
            <Textarea
              label="Why this report? What excites you about it?"
              required
              value={form.reportReason}
              onChange={(e) => setForm({ ...form, reportReason: e.target.value })}
              maxWords={150}
              rows={5}
              placeholder="Be specific and honest. Why did you choose it?"
            />

            {error && <p className="text-sm text-malim-danger">{error}</p>}

            <Button type="submit" loading={saving} size="lg">
              {intern.reportStatus === "rejected" ? "Resubmit for review" : "Submit for review"}
            </Button>
          </form>
        </>
      )}

      {success && (
        <Card>
          <p className="font-sans font-medium text-malim-black mb-1">Submitted for review.</p>
          <p className="font-sans text-sm font-light text-malim-secondary leading-relaxed">
            We&rsquo;ll review your report title and get back to you within 2 working days.
          </p>
        </Card>
      )}
    </div>
  );
}
