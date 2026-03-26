import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { getDatabankEntries } from "@/lib/cosmos";
import type { KeyStat } from "@/lib/types";

export async function GET() {
  const guard = await requireAdmin();
  if (guard instanceof NextResponse) return guard;

  const entries = await getDatabankEntries("approved");

  const headers = [
    "Report title", "Year", "Category", "Geographic scope",
    "Key stat 1 label", "Key stat 1 value", "Key stat 1 unit",
    "Key stat 2 label", "Key stat 2 value", "Key stat 2 unit",
    "Key stat 3 label", "Key stat 3 value", "Key stat 3 unit",
    "Key stat 4 label", "Key stat 4 value", "Key stat 4 unit",
    "Key stat 5 label", "Key stat 5 value", "Key stat 5 unit",
    "Tags", "What it covers", "Key findings", "Notable trends",
    "Why it matters", "AI relevance", "Intern name", "Cohort",
    "Approved date", "Source URL",
  ];

  const escape = (val: string | null | undefined) => {
    const s = String(val || "");
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const rows = entries.map((e) => {
    const stats: string[] = [];
    for (let i = 0; i < 5; i++) {
      const stat: KeyStat = e.keyStats?.[i] || { label: "", value: "", unit: "" };
      stats.push(escape(stat.label), escape(stat.value), escape(stat.unit));
    }
    return [
      escape(e.reportTitle),
      escape(e.publicationYear),
      escape(e.dosomCategory),
      escape(e.geographicScope),
      ...stats,
      escape(e.tags?.join("; ")),
      escape(e.whatItCovers),
      escape(e.keyFindings?.join("; ")),
      escape(e.notableTrends),
      escape(e.whyItMatters),
      escape(e.aiRelevance),
      escape(e.internName),
      escape(e.cohort),
      escape(e.approvedAt ? new Date(e.approvedAt).toLocaleDateString("en-MY") : ""),
      escape(e.sourceUrl),
    ].join(",");
  });

  const csv = [headers.join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="malim-databank-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
}
