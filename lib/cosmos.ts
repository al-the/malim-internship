import { CosmosClient, Database, Container } from "@azure/cosmos";
import { v4 as uuidv4 } from "uuid";
import type { Intern, WeeklySubmission, DatabankEntry, Admin, Settings } from "./types";
import { WEEK_TASKS, DEFAULT_COHORT } from "./constants";

let client: CosmosClient | null = null;
let database: Database | null = null;

function getClient(): CosmosClient {
  if (!client) {
    client = new CosmosClient({
      endpoint: process.env.COSMOS_ENDPOINT!,
      key: process.env.COSMOS_KEY!,
    });
  }
  return client;
}

async function getDatabase(): Promise<Database> {
  if (!database) {
    const c = getClient();
    const { database: db } = await c.databases.createIfNotExists({
      id: process.env.COSMOS_DATABASE || "malim-internship",
    });
    database = db;
  }
  return database;
}

async function getContainer(id: string, partitionKey: string): Promise<Container> {
  const db = await getDatabase();
  const { container } = await db.containers.createIfNotExists({
    id,
    partitionKey: { paths: [partitionKey] },
  });
  return container;
}

async function internsContainer() {
  return getContainer("interns", "/email");
}
async function submissionsContainer() {
  return getContainer("weekly_submissions", "/internId");
}
async function databankContainer() {
  return getContainer("databank_entries", "/internId");
}
async function adminsContainer() {
  return getContainer("admins", "/email");
}
async function settingsContainer() {
  return getContainer("settings", "/id");
}

// ─── Admin helpers ───────────────────────────────────────────────────────────

export async function isAdmin(email: string): Promise<boolean> {
  try {
    const c = await adminsContainer();
    const { resources } = await c.items
      .query({ query: "SELECT * FROM c WHERE c.email = @email", parameters: [{ name: "@email", value: email }] })
      .fetchAll();
    return resources.length > 0;
  } catch {
    return false;
  }
}

export async function seedAdminIfNeeded(): Promise<void> {
  try {
    const email = process.env.ADMIN_EMAIL;
    if (!email) return;
    const c = await adminsContainer();
    const { resources } = await c.items
      .query({ query: "SELECT * FROM c WHERE c.email = @email", parameters: [{ name: "@email", value: email }] })
      .fetchAll();
    if (resources.length === 0) {
      await c.items.create<Admin>({
        id: uuidv4(),
        email,
        name: "Al-Imran",
        createdAt: new Date().toISOString(),
      });
    }
  } catch (err) {
    console.error("seedAdminIfNeeded error:", err);
  }
}

// ─── Settings helpers ────────────────────────────────────────────────────────

export async function getSettings(): Promise<Settings> {
  const c = await settingsContainer();
  try {
    const { resource } = await c.item("global", "global").read<Settings>();
    if (resource) return resource;
  } catch {
    // not found — seed
  }
  const defaults: Settings = {
    id: "global",
    cohortName: DEFAULT_COHORT,
    weekTasks: WEEK_TASKS,
  };
  await c.items.upsert(defaults);
  return defaults;
}

export async function upsertSettings(data: Partial<Settings>): Promise<Settings> {
  const current = await getSettings();
  const updated = { ...current, ...data, id: "global" };
  const c = await settingsContainer();
  await c.items.upsert(updated);
  return updated;
}

// ─── Intern helpers ──────────────────────────────────────────────────────────

export async function getInternByEmail(email: string): Promise<Intern | null> {
  const c = await internsContainer();
  const { resources } = await c.items
    .query({ query: "SELECT * FROM c WHERE c.email = @email", parameters: [{ name: "@email", value: email }] })
    .fetchAll();
  return (resources[0] as Intern) || null;
}

export async function getInternById(id: string): Promise<Intern | null> {
  const c = await internsContainer();
  const { resources } = await c.items
    .query({ query: "SELECT * FROM c WHERE c.id = @id", parameters: [{ name: "@id", value: id }] })
    .fetchAll();
  return (resources[0] as Intern) || null;
}

export async function getInterns(filter?: string): Promise<Intern[]> {
  const c = await internsContainer();
  let query = "SELECT * FROM c ORDER BY c.createdAt DESC";
  if (filter && filter !== "all") {
    query = `SELECT * FROM c WHERE c.status = '${filter}' ORDER BY c.createdAt DESC`;
  }
  const { resources } = await c.items.query(query).fetchAll();
  return resources as Intern[];
}

export async function upsertIntern(data: Partial<Intern> & { email: string }): Promise<Intern> {
  const c = await internsContainer();
  const existing = await getInternByEmail(data.email);
  const record: Intern = {
    id: existing?.id || uuidv4(),
    email: data.email,
    fullName: data.fullName || existing?.fullName || "",
    university: data.university || existing?.university || "",
    course: data.course || existing?.course || "",
    year: data.year || existing?.year || "",
    cohort: data.cohort || existing?.cohort || DEFAULT_COHORT,
    startDate: data.startDate || existing?.startDate || new Date().toISOString().split("T")[0],
    status: data.status || existing?.status || "onboarding",
    currentWeek: data.currentWeek ?? existing?.currentWeek ?? 1,
    reportTitle: data.reportTitle !== undefined ? data.reportTitle : (existing?.reportTitle ?? null),
    reportYear: data.reportYear !== undefined ? data.reportYear : (existing?.reportYear ?? null),
    reportCategory: data.reportCategory !== undefined ? data.reportCategory : (existing?.reportCategory ?? null),
    reportUrl: data.reportUrl !== undefined ? data.reportUrl : (existing?.reportUrl ?? null),
    reportReason: data.reportReason !== undefined ? data.reportReason : (existing?.reportReason ?? null),
    reportStatus: data.reportStatus || existing?.reportStatus || "not_submitted",
    reportFeedback: data.reportFeedback !== undefined ? data.reportFeedback : (existing?.reportFeedback ?? null),
    agreedToTerms: data.agreedToTerms ?? existing?.agreedToTerms ?? false,
    onboardingCompletedAt: data.onboardingCompletedAt !== undefined ? data.onboardingCompletedAt : (existing?.onboardingCompletedAt ?? null),
    createdAt: existing?.createdAt || new Date().toISOString(),
    inviteSentAt: data.inviteSentAt !== undefined ? data.inviteSentAt : (existing?.inviteSentAt ?? null),
    lastActiveAt: data.lastActiveAt !== undefined ? data.lastActiveAt : (existing?.lastActiveAt ?? null),
  };
  await c.items.upsert(record);
  return record;
}

export async function deleteIntern(id: string, email: string): Promise<void> {
  const c = await internsContainer();
  await c.item(id, email).delete();
}

// ─── Weekly submission helpers ───────────────────────────────────────────────

export async function getSubmissions(internId?: string): Promise<WeeklySubmission[]> {
  const c = await submissionsContainer();
  let query = "SELECT * FROM c ORDER BY c.submittedAt DESC";
  if (internId) {
    query = `SELECT * FROM c WHERE c.internId = '${internId}' ORDER BY c.week ASC`;
  }
  const { resources } = await c.items.query(query).fetchAll();
  return resources as WeeklySubmission[];
}

export async function getSubmissionByInternWeek(internId: string, week: number): Promise<WeeklySubmission | null> {
  const c = await submissionsContainer();
  const { resources } = await c.items
    .query({
      query: "SELECT * FROM c WHERE c.internId = @internId AND c.week = @week",
      parameters: [{ name: "@internId", value: internId }, { name: "@week", value: week }],
    })
    .fetchAll();
  return (resources[0] as WeeklySubmission) || null;
}

export async function upsertSubmission(data: Partial<WeeklySubmission> & { internId: string; week: number }): Promise<WeeklySubmission> {
  const c = await submissionsContainer();
  const existing = await getSubmissionByInternWeek(data.internId, data.week);
  const record: WeeklySubmission = {
    id: existing?.id || uuidv4(),
    internId: data.internId,
    internEmail: data.internEmail || existing?.internEmail || "",
    week: data.week,
    title: data.title || existing?.title || "",
    description: data.description || existing?.description || "",
    fileUrl: data.fileUrl !== undefined ? data.fileUrl : (existing?.fileUrl ?? null),
    notes: data.notes !== undefined ? data.notes : (existing?.notes ?? null),
    status: data.status || existing?.status || "submitted",
    feedback: data.feedback !== undefined ? data.feedback : (existing?.feedback ?? null),
    submittedAt: existing?.submittedAt || new Date().toISOString(),
    reviewedAt: data.reviewedAt !== undefined ? data.reviewedAt : (existing?.reviewedAt ?? null),
  };
  await c.items.upsert(record);
  return record;
}

// ─── Databank helpers ────────────────────────────────────────────────────────

export async function getDatabankEntries(filter?: string): Promise<DatabankEntry[]> {
  const c = await databankContainer();
  let query = "SELECT * FROM c ORDER BY c.submittedAt DESC";
  if (filter && filter !== "all") {
    query = `SELECT * FROM c WHERE c.status = '${filter}' ORDER BY c.submittedAt DESC`;
  }
  const { resources } = await c.items.query(query).fetchAll();
  return resources as DatabankEntry[];
}

export async function getDatabankEntryByInternId(internId: string): Promise<DatabankEntry | null> {
  const c = await databankContainer();
  const { resources } = await c.items
    .query({ query: "SELECT * FROM c WHERE c.internId = @internId", parameters: [{ name: "@internId", value: internId }] })
    .fetchAll();
  return (resources[0] as DatabankEntry) || null;
}

export async function upsertDatabankEntry(data: Partial<DatabankEntry> & { internId: string }): Promise<DatabankEntry> {
  const c = await databankContainer();
  const existing = await getDatabankEntryByInternId(data.internId);
  const record: DatabankEntry = {
    id: existing?.id || uuidv4(),
    internId: data.internId,
    internEmail: data.internEmail || existing?.internEmail || "",
    internName: data.internName || existing?.internName || "",
    cohort: data.cohort || existing?.cohort || DEFAULT_COHORT,
    reportTitle: data.reportTitle || existing?.reportTitle || "",
    publicationYear: data.publicationYear || existing?.publicationYear || "",
    dosomCategory: data.dosomCategory || existing?.dosomCategory || "",
    geographicScope: data.geographicScope || existing?.geographicScope || "National",
    sourceUrl: data.sourceUrl || existing?.sourceUrl || "",
    keyStats: data.keyStats || existing?.keyStats || [],
    tags: data.tags || existing?.tags || [],
    whatItCovers: data.whatItCovers || existing?.whatItCovers || "",
    keyFindings: data.keyFindings || existing?.keyFindings || [],
    notableTrends: data.notableTrends || existing?.notableTrends || "",
    whyItMatters: data.whyItMatters || existing?.whyItMatters || "",
    aiRelevance: data.aiRelevance !== undefined ? data.aiRelevance : (existing?.aiRelevance ?? null),
    status: data.status || existing?.status || "draft",
    feedback: data.feedback !== undefined ? data.feedback : (existing?.feedback ?? null),
    submittedAt: data.submittedAt !== undefined ? data.submittedAt : (existing?.submittedAt ?? null),
    approvedAt: data.approvedAt !== undefined ? data.approvedAt : (existing?.approvedAt ?? null),
  };
  await c.items.upsert(record);
  return record;
}
