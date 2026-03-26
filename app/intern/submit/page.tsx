"use client";

import { useState, useEffect } from "react";
import type { Intern, WeeklySubmission } from "@/lib/types";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { WEEK_TASKS } from "@/lib/constants";

export default function SubmitPage() {
  const [intern, setIntern] = useState<Intern | null>(null);
  const [existing, setExisting] = useState<WeeklySubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", description: "", fileUrl: "", notes: "" });
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/intern/me")
      .then((r) => r.json())
      .then(async (d) => {
        setIntern(d.intern);
        // Check if already submitted this week
        const subRes = await fetch(`/api/intern/submissions?week=${d.intern.currentWeek}`);
        const subData = await subRes.json();
        if (subData.submission) setExisting(subData.submission);
        setLoading(false);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.title || !form.description) {
      setError("Please fill in the title and description.");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/intern/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, week: intern?.currentWeek }),
    });
    if (res.status === 409) {
      setError("You've already submitted work for this week.");
      setSaving(false);
      return;
    }
    const data = await res.json();
    if (res.ok) {
      setSubmitted(true);
      setExisting(data.submission);
    } else {
      setError(data.error || "Something went wrong.");
    }
    setSaving(false);
  }

  if (loading) return <div className="text-sm text-malim-subtle py-8">Loading…</div>;
  if (!intern) return null;

  const task = WEEK_TASKS.find((t) => t.week === intern.currentWeek) || WEEK_TASKS[0];

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-normal text-malim-black">
          Week {intern.currentWeek} — {task.title}
        </h1>
      </div>

      {/* Task description */}
      <Card>
        <p className="font-sans text-xs font-medium text-malim-subtle uppercase tracking-wider mb-2">This week&rsquo;s task</p>
        <p className="font-sans text-sm font-light text-malim-secondary leading-relaxed">{task.description}</p>
      </Card>

      {/* Already submitted */}
      {existing && (
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Badge variant={existing.status as "submitted" | "reviewed"}>{existing.status}</Badge>
            <span className="font-sans text-xs text-malim-subtle">
              {new Date(existing.submittedAt).toLocaleDateString("en-MY")}
            </span>
          </div>
          <p className="font-sans font-medium text-malim-black mb-1">{existing.title}</p>
          <p className="font-sans text-sm font-light text-malim-secondary leading-relaxed">{existing.description}</p>
          {existing.fileUrl && (
            <a href={existing.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-malim-black underline underline-offset-2 mt-2 block">
              View file →
            </a>
          )}
          {existing.feedback && (
            <div className="mt-4 pt-4 border-t border-malim-border">
              <p className="text-xs font-medium text-malim-subtle uppercase tracking-wider mb-1">Feedback</p>
              <p className="text-sm text-malim-secondary leading-relaxed">{existing.feedback}</p>
            </div>
          )}
        </Card>
      )}

      {/* Submit form */}
      {!existing && !submitted && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Submission title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. DOSM Report Deep-Dive Notes — Week 2"
          />
          <Textarea
            label="What did you do this week?"
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={5}
            placeholder="Describe your work, findings, or progress this week."
            helper="Be specific — what did you read, find, or create?"
          />
          <Input
            label="File / link (optional)"
            type="url"
            value={form.fileUrl}
            onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
            placeholder="Google Drive, Notion, or other link"
          />
          <Textarea
            label="Notes for reviewer (optional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            rows={2}
            placeholder="Anything else you'd like the reviewer to know?"
          />

          {error && <p className="text-sm text-malim-danger">{error}</p>}

          <Button type="submit" loading={saving} size="lg">
            Submit Week {intern.currentWeek} work
          </Button>
        </form>
      )}

      {submitted && (
        <Card>
          <p className="font-sans font-medium text-malim-black mb-1">
            Week {intern.currentWeek} submitted.
          </p>
          <p className="font-sans text-sm font-light text-malim-secondary">
            You&rsquo;ll receive feedback soon. Keep going.
          </p>
        </Card>
      )}
    </div>
  );
}
