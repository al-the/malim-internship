"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { Intern, DatabankEntry, KeyStat } from "@/lib/types";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ChipInput } from "@/components/ui/ChipInput";
import Link from "next/link";

const AUTOSAVE_DELAY = 30000; // 30s

export default function DatabankPage() {
  const [intern, setIntern] = useState<Intern | null>(null);
  const [entry, setEntry] = useState<DatabankEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [geographicScope, setGeographicScope] = useState<"National" | "State" | "District">("National");
  const [sourceUrl, setSourceUrl] = useState("");
  const [keyStats, setKeyStats] = useState<KeyStat[]>([{ label: "", value: "", unit: "" }, { label: "", value: "", unit: "" }, { label: "", value: "", unit: "" }]);
  const [tags, setTags] = useState<string[]>([]);
  const [whatItCovers, setWhatItCovers] = useState("");
  const [keyFindings, setKeyFindings] = useState<string[]>(["", "", ""]);
  const [notableTrends, setNotableTrends] = useState("");
  const [whyItMatters, setWhyItMatters] = useState("");
  const [aiRelevance, setAiRelevance] = useState("");

  const autosaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSubmittedOrApproved = entry?.status === "submitted" || entry?.status === "approved";

  useEffect(() => {
    Promise.all([
      fetch("/api/intern/me").then((r) => r.json()),
      fetch("/api/intern/databank").then((r) => r.json()),
    ]).then(([internData, databankData]) => {
      setIntern(internData.intern);
      if (databankData.entry) {
        const e = databankData.entry;
        setEntry(e);
        setGeographicScope(e.geographicScope || "National");
        setSourceUrl(e.sourceUrl || internData.intern?.reportUrl || "");
        setKeyStats(e.keyStats?.length >= 3 ? e.keyStats : [{ label: "", value: "", unit: "" }, { label: "", value: "", unit: "" }, { label: "", value: "", unit: "" }]);
        setTags(e.tags || []);
        setWhatItCovers(e.whatItCovers || "");
        setKeyFindings(e.keyFindings?.length >= 3 ? e.keyFindings : ["", "", ""]);
        setNotableTrends(e.notableTrends || "");
        setWhyItMatters(e.whyItMatters || "");
        setAiRelevance(e.aiRelevance || "");
      } else if (internData.intern?.reportUrl) {
        setSourceUrl(internData.intern.reportUrl);
      }
      setLoading(false);
    });
  }, []);

  const buildPayload = useCallback(() => ({
    geographicScope,
    sourceUrl,
    keyStats: keyStats.filter((s) => s.label || s.value),
    tags,
    whatItCovers,
    keyFindings: keyFindings.filter((f) => f.trim()),
    notableTrends,
    whyItMatters,
    aiRelevance: aiRelevance || null,
  }), [geographicScope, sourceUrl, keyStats, tags, whatItCovers, keyFindings, notableTrends, whyItMatters, aiRelevance]);

  const saveDraft = useCallback(async () => {
    if (isSubmittedOrApproved) return;
    setSaving(true);
    const method = entry ? "PATCH" : "POST";
    const res = await fetch("/api/intern/databank", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...buildPayload(), status: "draft" }),
    });
    const data = await res.json();
    if (data.entry) setEntry(data.entry);
    setSaving(false);
    setSavedAt(new Date());
  }, [entry, isSubmittedOrApproved, buildPayload]);

  // Debounced autosave
  const scheduleAutosave = useCallback(() => {
    if (isSubmittedOrApproved) return;
    if (autosaveRef.current) clearTimeout(autosaveRef.current);
    autosaveRef.current = setTimeout(saveDraft, AUTOSAVE_DELAY);
  }, [isSubmittedOrApproved, saveDraft]);

  useEffect(() => () => { if (autosaveRef.current) clearTimeout(autosaveRef.current); }, []);

  async function handleSubmit() {
    setError("");
    const filledStats = keyStats.filter((s) => s.label && s.value);
    const filledFindings = keyFindings.filter((f) => f.trim());
    if (filledStats.length < 3) { setError("Add at least 3 key statistics."); return; }
    if (filledFindings.length < 3) { setError("Add at least 3 key findings."); return; }
    if (!whatItCovers || !notableTrends || !whyItMatters) { setError("Please fill in all narrative fields."); return; }
    setSubmitting(true);
    const method = entry ? "PATCH" : "POST";
    const res = await fetch("/api/intern/databank", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...buildPayload(), status: "submitted", submittedAt: new Date().toISOString() }),
    });
    const data = await res.json();
    if (res.ok) {
      setEntry(data.entry);
      setConfirmSubmit(false);
    } else {
      setError(data.error || "Submission failed.");
    }
    setSubmitting(false);
  }

  if (loading) return <div className="text-sm text-malim-subtle py-8">Loading…</div>;
  if (!intern) return null;

  if (intern.reportStatus !== "approved") {
    return (
      <div className="max-w-2xl">
        <Card>
          <Badge variant="default">Locked</Badge>
          <p className="font-sans font-medium text-malim-black mt-3 mb-1">Your report title must be approved first.</p>
          <p className="font-sans text-sm font-light text-malim-secondary leading-relaxed">
            Submit your DOSM report title for review before you can start building your databank entry.
          </p>
          <Link href="/intern/report-title" className="font-sans text-sm text-malim-black underline underline-offset-2 mt-3 block">
            Submit report title →
          </Link>
        </Card>
      </div>
    );
  }

  const readOnly = isSubmittedOrApproved && entry?.status !== "rejected";

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-normal text-malim-black">Your databank entry</h1>
          <p className="font-sans font-light text-malim-secondary text-sm mt-1">
            This becomes part of Malaysia&rsquo;s AI knowledge base. Fill it carefully.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {saving && <span className="text-xs text-malim-subtle">Saving…</span>}
          {savedAt && !saving && (
            <span className="text-xs text-malim-subtle">
              Saved {savedAt.toLocaleTimeString("en-MY", { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
          {entry && <Badge variant={(entry.status) as "draft" | "submitted" | "approved" | "rejected"}>{entry.status}</Badge>}
        </div>
      </div>

      {/* Section 1 — Structured fields */}
      <Card>
        <h2 className="font-sans font-semibold text-malim-black mb-5">Structured fields</h2>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-malim-subtle mb-1">Report title</p>
              <p className="text-sm font-medium text-malim-black">{intern.reportTitle}</p>
            </div>
            <div>
              <p className="text-xs text-malim-subtle mb-1">Publication year</p>
              <p className="text-sm text-malim-black">{intern.reportYear}</p>
            </div>
          </div>
          <div>
            <p className="text-xs text-malim-subtle mb-1">Category</p>
            <p className="text-sm text-malim-black">{intern.reportCategory}</p>
          </div>

          <Select
            label="Geographic scope"
            value={geographicScope}
            onChange={(e) => { setGeographicScope(e.target.value as "National" | "State" | "District"); scheduleAutosave(); }}
            options={[{ value: "National", label: "National" }, { value: "State", label: "State" }, { value: "District", label: "District" }]}
            disabled={readOnly}
          />
          <Input
            label="Source URL"
            value={sourceUrl}
            onChange={(e) => { setSourceUrl(e.target.value); scheduleAutosave(); }}
            placeholder="https://dosm.gov.my/..."
            disabled={readOnly}
          />

          {/* Key statistics */}
          <div>
            <label className="text-sm font-medium text-malim-black block mb-1.5">
              Key statistics <span className="text-malim-subtle font-normal">(min 3, max 5)</span>
            </label>
            <div className="space-y-2">
              {keyStats.map((stat, i) => (
                <div key={i} className="grid grid-cols-3 gap-2 items-start">
                  <Input
                    placeholder="Label"
                    value={stat.label}
                    onChange={(e) => { const updated = [...keyStats]; updated[i] = { ...updated[i], label: e.target.value }; setKeyStats(updated); scheduleAutosave(); }}
                    disabled={readOnly}
                  />
                  <Input
                    placeholder="Value"
                    value={stat.value}
                    onChange={(e) => { const updated = [...keyStats]; updated[i] = { ...updated[i], value: e.target.value }; setKeyStats(updated); scheduleAutosave(); }}
                    disabled={readOnly}
                  />
                  <div className="flex gap-1">
                    <Input
                      placeholder="Unit"
                      value={stat.unit}
                      onChange={(e) => { const updated = [...keyStats]; updated[i] = { ...updated[i], unit: e.target.value }; setKeyStats(updated); scheduleAutosave(); }}
                      disabled={readOnly}
                    />
                    {i >= 3 && !readOnly && (
                      <button onClick={() => setKeyStats(keyStats.filter((_, j) => j !== i))} className="text-malim-subtle hover:text-malim-danger px-2">×</button>
                    )}
                  </div>
                </div>
              ))}
              {keyStats.length < 5 && !readOnly && (
                <Button variant="ghost" size="sm" onClick={() => setKeyStats([...keyStats, { label: "", value: "", unit: "" }])}>
                  + Add statistic
                </Button>
              )}
            </div>
          </div>

          <ChipInput
            label="Tags"
            value={tags}
            onChange={(t) => { setTags(t); scheduleAutosave(); }}
            placeholder="e.g. poverty, Sabah, 2023"
          />
        </div>
      </Card>

      {/* Section 2 — Narrative */}
      <Card>
        <h2 className="font-sans font-semibold text-malim-black mb-5">Narrative</h2>
        <div className="space-y-5">
          <Textarea
            label="What this report covers"
            value={whatItCovers}
            onChange={(e) => { setWhatItCovers(e.target.value); scheduleAutosave(); }}
            maxWords={100}
            rows={3}
            placeholder="2–3 sentences on scope and coverage."
            helper="Describe the scope of the report concisely."
            disabled={readOnly}
          />

          <div>
            <label className="text-sm font-medium text-malim-black block mb-1.5">
              Key findings <span className="text-malim-subtle font-normal">(min 3, max 5)</span>
            </label>
            <div className="space-y-2">
              {keyFindings.map((f, i) => (
                <div key={i} className="flex gap-2">
                  <Textarea
                    value={f}
                    onChange={(e) => { const updated = [...keyFindings]; updated[i] = e.target.value; setKeyFindings(updated); scheduleAutosave(); }}
                    rows={2}
                    placeholder={`Finding ${i + 1}…`}
                    disabled={readOnly}
                  />
                  {i >= 3 && !readOnly && (
                    <button onClick={() => setKeyFindings(keyFindings.filter((_, j) => j !== i))} className="text-malim-subtle hover:text-malim-danger px-2 self-start mt-2">×</button>
                  )}
                </div>
              ))}
              {keyFindings.length < 5 && !readOnly && (
                <Button variant="ghost" size="sm" onClick={() => setKeyFindings([...keyFindings, ""])}>
                  + Add finding
                </Button>
              )}
            </div>
          </div>

          <Textarea
            label="Notable trends or changes"
            value={notableTrends}
            onChange={(e) => { setNotableTrends(e.target.value); scheduleAutosave(); }}
            maxWords={200}
            rows={4}
            placeholder="Compare to prior year if available. What's changing?"
            disabled={readOnly}
          />
          <Textarea
            label="Why it matters for Malaysia"
            value={whyItMatters}
            onChange={(e) => { setWhyItMatters(e.target.value); scheduleAutosave(); }}
            maxWords={200}
            rows={4}
            placeholder="Write for Ahmad — a Malaysian professional who wants to understand this data without reading the full report."
            helper="Make it useful for a smart non-expert."
            disabled={readOnly}
          />
          <Textarea
            label="AI / business relevance (optional)"
            value={aiRelevance}
            onChange={(e) => { setAiRelevance(e.target.value); scheduleAutosave(); }}
            maxWords={150}
            rows={3}
            placeholder="How could AI or Malaysian businesses use this data?"
            disabled={readOnly}
          />
        </div>
      </Card>

      {/* Rejection feedback */}
      {entry?.status === "rejected" && entry.feedback && (
        <div className="border border-malim-border rounded-lg p-4 bg-malim-hover">
          <p className="text-xs font-medium text-malim-subtle uppercase tracking-wider mb-1">Feedback from reviewer</p>
          <p className="text-sm text-malim-secondary leading-relaxed">{entry.feedback}</p>
        </div>
      )}

      {error && <p className="text-sm text-malim-danger">{error}</p>}

      {/* Footer actions */}
      {!readOnly && (
        <div className="flex gap-3">
          <Button variant="outline" onClick={saveDraft} loading={saving}>
            Save draft
          </Button>
          {!confirmSubmit ? (
            <Button onClick={() => setConfirmSubmit(true)}>
              Submit for review
            </Button>
          ) : (
            <div className="flex items-center gap-3 flex-wrap">
              <p className="text-sm text-malim-secondary">Once submitted, you can&rsquo;t edit until reviewed. Continue?</p>
              <Button onClick={handleSubmit} loading={submitting}>Yes, submit</Button>
              <Button variant="outline" onClick={() => setConfirmSubmit(false)}>Cancel</Button>
            </div>
          )}
        </div>
      )}

      {entry?.status === "submitted" && (
        <Card>
          <Badge variant="submitted">Awaiting review</Badge>
          <p className="font-sans text-sm font-light text-malim-secondary mt-2">
            Your databank entry is submitted and awaiting admin review.
          </p>
        </Card>
      )}

      {entry?.status === "approved" && (
        <Card>
          <Badge variant="approved">Approved</Badge>
          <p className="font-sans text-sm font-light text-malim-secondary mt-2">
            Your entry is part of the MALIM databank. Share on LinkedIn with <strong>#MalimAI</strong>.
          </p>
        </Card>
      )}
    </div>
  );
}
