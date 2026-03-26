export interface Intern {
  id: string;
  email: string;
  fullName: string;
  university: string;
  course: string;
  year?: string;
  cohort: string;
  startDate: string;
  status: "onboarding" | "pending_review" | "active" | "completed" | "withdrawn" | "rejected";
  currentWeek: number;
  reportTitle: string | null;
  reportYear: string | null;
  reportCategory: string | null;
  reportUrl: string | null;
  reportReason: string | null;
  reportStatus: "not_submitted" | "pending" | "approved" | "rejected";
  reportFeedback: string | null;
  agreedToTerms: boolean;
  onboardingCompletedAt: string | null;
  createdAt: string;
  inviteSentAt: string | null;
  lastActiveAt: string | null;
}

export interface WeeklySubmission {
  id: string;
  internId: string;
  internEmail: string;
  week: number;
  title: string;
  description: string;
  fileUrl: string | null;
  notes: string | null;
  status: "submitted" | "reviewed";
  feedback: string | null;
  submittedAt: string;
  reviewedAt: string | null;
}

export interface KeyStat {
  label: string;
  value: string;
  unit: string;
}

export interface DatabankEntry {
  id: string;
  internId: string;
  internEmail: string;
  internName: string;
  cohort: string;
  reportTitle: string;
  publicationYear: string;
  dosomCategory: string;
  geographicScope: "National" | "State" | "District";
  sourceUrl: string;
  keyStats: KeyStat[];
  tags: string[];
  whatItCovers: string;
  keyFindings: string[];
  notableTrends: string;
  whyItMatters: string;
  aiRelevance: string | null;
  status: "draft" | "submitted" | "approved" | "rejected";
  feedback: string | null;
  submittedAt: string | null;
  approvedAt: string | null;
}

export interface Admin {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface WeekTask {
  week: number;
  title: string;
  description: string;
}

export interface Settings {
  id: string;
  cohortName: string;
  weekTasks: WeekTask[];
}
