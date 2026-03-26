"use client";

import { useState, useEffect } from "react";
import type { Settings, WeekTask } from "@/lib/types";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [cohortName, setCohortName] = useState("");
  const [weekTasks, setWeekTasks] = useState<WeekTask[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        setSettings(d.settings);
        setCohortName(d.settings.cohortName);
        setWeekTasks(d.settings.weekTasks);
      });
  }, []);

  async function save() {
    setSaving(true);
    setSaved(false);
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cohortName, weekTasks }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  if (!settings) return <div className="text-sm text-malim-subtle">Loading…</div>;

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl font-normal text-malim-black mb-8">Settings</h1>

      <div className="space-y-8">
        <Card>
          <h2 className="font-sans font-semibold text-malim-black mb-4">Cohort</h2>
          <Input
            label="Cohort name"
            value={cohortName}
            onChange={(e) => setCohortName(e.target.value)}
            placeholder="e.g. Cohort 1 — 2026"
          />
        </Card>

        <Card>
          <h2 className="font-sans font-semibold text-malim-black mb-6">Week tasks</h2>
          <div className="space-y-6">
            {weekTasks.map((task, i) => (
              <div key={task.week} className="border-b border-malim-border pb-6 last:border-0 last:pb-0">
                <p className="font-sans text-xs font-medium text-malim-subtle uppercase tracking-wider mb-3">
                  Week {task.week}
                </p>
                <div className="space-y-3">
                  <Input
                    label="Title"
                    value={task.title}
                    onChange={(e) => {
                      const updated = [...weekTasks];
                      updated[i] = { ...updated[i], title: e.target.value };
                      setWeekTasks(updated);
                    }}
                  />
                  <Textarea
                    label="Description"
                    value={task.description}
                    onChange={(e) => {
                      const updated = [...weekTasks];
                      updated[i] = { ...updated[i], description: e.target.value };
                      setWeekTasks(updated);
                    }}
                    rows={2}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="flex items-center gap-4">
          <Button loading={saving} onClick={save} size="lg">
            Save settings
          </Button>
          {saved && <p className="text-sm text-malim-secondary">Saved successfully.</p>}
        </div>
      </div>
    </div>
  );
}
