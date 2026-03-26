import type { WeekTask } from "./types";

export const WEEK_TASKS: WeekTask[] = [
  { week: 1,  title: "Orientation & DOSM exploration",        description: "Explore dosm.gov.my. Familiarise yourself with report types available. Submit your chosen report title for approval." },
  { week: 2,  title: "Deep-dive into your report",            description: "Read your approved DOSM report thoroughly. Take structured notes on key statistics, methodology, and coverage. Begin your databank entry draft." },
  { week: 3,  title: "Structured fields — key statistics",    description: "Complete the structured fields of your databank entry: key statistics (min 3), geographic scope, tags, and source URL." },
  { week: 4,  title: "Narrative — what it covers & findings", description: "Write the first two narrative sections: 'What this report covers' and 'Key findings'. Milestone 1 review." },
  { week: 5,  title: "Data cleaning & structuring",           description: "Organise raw data from your report into a clean Excel or CSV. Consistent column names, units, and taxonomy." },
  { week: 6,  title: "Power BI dashboard",                    description: "Build a 3-page Power BI report: overview, key statistics, trend page. Submit your .pbix file link." },
  { week: 7,  title: "Narrative — trends & why it matters",   description: "Write: 'Notable trends', 'Why it matters for Malaysia', and optionally 'AI relevance'." },
  { week: 8,  title: "Slide deck — sector brief",             description: "Produce a 10-slide PowerPoint brief summarising your findings using the MALIM template. Milestone 2 review." },
  { week: 9,  title: "AI use case identification",            description: "Identify 3 AI applications that could use your DOSM data. Research existing Malaysian solutions and gaps." },
  { week: 10, title: "AI opportunity brief",                  description: "Write a 1-page brief on your strongest AI use case: opportunity, feasibility, recommendation for Malaysian SMEs or policymakers." },
  { week: 11, title: "Databank entry — final review",         description: "Finalise your complete databank entry. All fields complete, narrative polished, statistics verified. Submit for admin review." },
  { week: 12, title: "Capstone presentation deck",            description: "Build a 15-slide capstone deck: sector overview, key findings, Power BI highlights, AI use case brief." },
  { week: 13, title: "Showcase & certification",              description: "Submit your final capstone. Upon approval your MALIM digital certificate will be issued. Share on LinkedIn with #MalimAI." },
];

export const DOSM_CATEGORIES = [
  "Population & Demography",
  "Labour Force",
  "Household Income & Expenditure",
  "GDP & National Accounts",
  "Prices & Cost of Living",
  "Trade & Industry",
  "Agriculture & Environment",
  "Digital Economy",
  "Other",
] as const;

export const YEAR_OPTIONS = [
  "Year 1",
  "Year 2",
  "Year 3",
  "Year 4",
  "Postgrad",
  "Recent Graduate",
] as const;

export const DEFAULT_COHORT = "Cohort 1 — 2026";
