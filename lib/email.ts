import { Resend } from "resend";
import type { Intern } from "./types";

function getResend() {
  return new Resend(process.env.RESEND_API_KEY || "re_placeholder");
}

const FROM = process.env.RESEND_FROM || "internship@malim.my";
const REPLY_TO = "hello@malim.my";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://virtual-internship.malim.my";

function logoHeader(): string {
  return `
    <div style="margin-bottom:32px;">
      <div style="display:inline-block;background:#111110;color:#fff;font-family:sans-serif;font-size:14px;font-weight:700;padding:8px 12px;letter-spacing:0.05em;">
        M
      </div>
      <span style="font-family:sans-serif;font-size:14px;font-weight:500;color:#111110;margin-left:10px;vertical-align:middle;">MALIM Internship</span>
    </div>
  `;
}

function footer(): string {
  return `
    <hr style="border:none;border-top:1px solid #E4E4E0;margin:32px 0;" />
    <p style="font-family:sans-serif;font-size:12px;color:#9B9B96;margin:0;">
      The MALIM Team &middot; <a href="https://malim.my" style="color:#6B6B67;">malim.my</a>
    </p>
  `;
}

function wrap(content: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <body style="background:#F7F7F5;margin:0;padding:40px 24px;font-family:sans-serif;">
      <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #E4E4E0;border-radius:12px;padding:40px;">
        ${logoHeader()}
        ${content}
        ${footer()}
      </div>
    </body>
    </html>
  `;
}

// 1. Invite email — sent when admin imports or approves an intern
export async function sendInviteEmail(intern: Intern): Promise<void> {
  const html = wrap(`
    <h2 style="font-size:22px;font-weight:600;color:#111110;margin:0 0 16px;">You're invited to the MALIM Internship Portal</h2>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 16px;">
      Hi ${intern.fullName},
    </p>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 16px;">
      Welcome to <strong>${intern.cohort}</strong>. Your place in the MALIM Virtual Internship Program has been confirmed.
    </p>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 24px;">
      Log in with your Google account to access your intern dashboard and start your journey.
    </p>
    <a href="${APP_URL}/intern" style="display:inline-block;background:#111110;color:#fff;font-family:sans-serif;font-size:14px;font-weight:500;padding:12px 24px;text-decoration:none;">
      Access your dashboard →
    </a>
    <p style="color:#9B9B96;font-size:13px;line-height:1.75;margin:24px 0 0;">
      Your first task: head to <a href="https://dosm.gov.my" style="color:#111110;">dosm.gov.my</a>, explore the publications, and submit the DOSM report you want to research.
    </p>
  `);

  await getResend().emails.send({
    from: FROM,
    to: intern.email,
    replyTo: REPLY_TO,
    subject: `You're invited to the MALIM Internship Portal — ${intern.cohort}`,
    html,
  });
}

// 2. Admin notification — new report title submitted
export async function sendReportTitleNotification(intern: Intern): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL!;
  const html = wrap(`
    <h2 style="font-size:22px;font-weight:600;color:#111110;margin:0 0 16px;">New report title submitted</h2>
    <table style="width:100%;border-collapse:collapse;font-size:14px;color:#6B6B67;">
      <tr><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;font-weight:500;color:#111110;width:40%;">Intern</td><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;">${intern.fullName}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;font-weight:500;color:#111110;">Email</td><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;">${intern.email}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;font-weight:500;color:#111110;">University</td><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;">${intern.university}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;font-weight:500;color:#111110;">Report title</td><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;">${intern.reportTitle}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;font-weight:500;color:#111110;">Year</td><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;">${intern.reportYear}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;font-weight:500;color:#111110;">Category</td><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;">${intern.reportCategory}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;font-weight:500;color:#111110;">URL</td><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;"><a href="${intern.reportUrl}" style="color:#111110;">${intern.reportUrl}</a></td></tr>
      <tr><td style="padding:8px 0;font-weight:500;color:#111110;">Why this report</td><td style="padding:8px 0;">${intern.reportReason}</td></tr>
    </table>
    <br />
    <a href="${APP_URL}/admin/report-titles" style="display:inline-block;background:#111110;color:#fff;font-family:sans-serif;font-size:14px;font-weight:500;padding:12px 24px;text-decoration:none;">
      Review in admin panel →
    </a>
  `);

  await getResend().emails.send({
    from: FROM,
    to: adminEmail,
    subject: `Report title submitted — ${intern.fullName} — ${intern.reportTitle}`,
    html,
  });
}

// 3. Report title approved
export async function sendReportApprovedEmail(intern: Intern): Promise<void> {
  const html = wrap(`
    <h2 style="font-size:22px;font-weight:600;color:#111110;margin:0 0 16px;">Your report title is approved</h2>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 16px;">Hi ${intern.fullName},</p>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 16px;">
      Great news — your report title has been approved and officially claimed:
    </p>
    <div style="background:#F7F7F5;border:1px solid #E4E4E0;border-radius:8px;padding:16px 20px;margin:0 0 24px;">
      <p style="margin:0;font-weight:600;color:#111110;">${intern.reportTitle}</p>
      <p style="margin:4px 0 0;font-size:13px;color:#9B9B96;">${intern.reportCategory} &middot; ${intern.reportYear}</p>
    </div>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 16px;">
      Your databank entry is now unlocked. Head to your dashboard to start building your structured DOSM knowledge entry.
    </p>
    <a href="${APP_URL}/intern/databank" style="display:inline-block;background:#111110;color:#fff;font-family:sans-serif;font-size:14px;font-weight:500;padding:12px 24px;text-decoration:none;">
      Start your databank entry →
    </a>
  `);

  await getResend().emails.send({
    from: FROM,
    to: intern.email,
    replyTo: REPLY_TO,
    subject: "Your report title is approved",
    html,
  });
}

// 4. Report title rejected
export async function sendReportRejectedEmail(intern: Intern, feedback: string): Promise<void> {
  const html = wrap(`
    <h2 style="font-size:22px;font-weight:600;color:#111110;margin:0 0 16px;">Your report title — feedback</h2>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 16px;">Hi ${intern.fullName},</p>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 16px;">
      Thank you for submitting your DOSM report choice. We've reviewed it and have some feedback:
    </p>
    <div style="background:#F7F7F5;border:1px solid #E4E4E0;border-radius:8px;padding:16px 20px;margin:0 0 24px;">
      <p style="margin:0;color:#111110;line-height:1.75;">${feedback}</p>
    </div>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 16px;">
      Please revisit <a href="https://dosm.gov.my" style="color:#111110;">dosm.gov.my</a> and resubmit a revised report choice through your dashboard.
    </p>
    <a href="${APP_URL}/intern/report-title" style="display:inline-block;background:#111110;color:#fff;font-family:sans-serif;font-size:14px;font-weight:500;padding:12px 24px;text-decoration:none;">
      Resubmit report title →
    </a>
  `);

  await getResend().emails.send({
    from: FROM,
    to: intern.email,
    replyTo: REPLY_TO,
    subject: "Your report title — feedback",
    html,
  });
}

// 5. Weekly submission feedback
export async function sendWeeklyFeedbackEmail(
  internEmail: string,
  internName: string,
  week: number,
  submissionTitle: string,
  feedback: string
): Promise<void> {
  const html = wrap(`
    <h2 style="font-size:22px;font-weight:600;color:#111110;margin:0 0 16px;">Feedback on your Week ${week} submission</h2>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 16px;">Hi ${internName},</p>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 8px;">
      We've reviewed your Week ${week} submission: <strong>${submissionTitle}</strong>.
    </p>
    <div style="background:#F7F7F5;border:1px solid #E4E4E0;border-radius:8px;padding:16px 20px;margin:0 0 24px;">
      <p style="margin:0;color:#111110;line-height:1.75;">${feedback}</p>
    </div>
    <a href="${APP_URL}/intern/progress" style="display:inline-block;background:#111110;color:#fff;font-family:sans-serif;font-size:14px;font-weight:500;padding:12px 24px;text-decoration:none;">
      View your progress →
    </a>
  `);

  await getResend().emails.send({
    from: FROM,
    to: internEmail,
    replyTo: REPLY_TO,
    subject: `Feedback on your Week ${week} submission`,
    html,
  });
}

// 6. Databank entry approved
export async function sendDatabankApprovedEmail(intern: Intern): Promise<void> {
  const html = wrap(`
    <h2 style="font-size:22px;font-weight:600;color:#111110;margin:0 0 16px;">Your databank entry is approved</h2>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 16px;">Hi ${intern.fullName},</p>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 16px;">
      Congratulations — your databank entry for <strong>${intern.reportTitle}</strong> has been approved and is now part of the MALIM Malaysian knowledge base.
    </p>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 16px;">
      This is a real contribution. Your work will help Malaysians make better AI-powered decisions.
    </p>
    <p style="color:#6B6B67;line-height:1.75;margin:0 0 24px;">
      Share your achievement on LinkedIn with <strong>#MalimAI</strong> and let the world know what you've built.
    </p>
    <a href="${APP_URL}/intern" style="display:inline-block;background:#111110;color:#fff;font-family:sans-serif;font-size:14px;font-weight:500;padding:12px 24px;text-decoration:none;">
      Back to your dashboard →
    </a>
  `);

  await getResend().emails.send({
    from: FROM,
    to: intern.email,
    replyTo: REPLY_TO,
    subject: "Your databank entry is approved",
    html,
  });
}

// Admin notification for new onboarding applications
export async function sendOnboardingNotification(intern: Intern): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL!;
  const html = wrap(`
    <h2 style="font-size:22px;font-weight:600;color:#111110;margin:0 0 16px;">New internship application</h2>
    <table style="width:100%;border-collapse:collapse;font-size:14px;color:#6B6B67;">
      <tr><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;font-weight:500;color:#111110;width:40%;">Name</td><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;">${intern.fullName}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;font-weight:500;color:#111110;">Email</td><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;">${intern.email}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;font-weight:500;color:#111110;">University</td><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;">${intern.university}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;font-weight:500;color:#111110;">Course</td><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;">${intern.course}</td></tr>
      <tr><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;font-weight:500;color:#111110;">Report title</td><td style="padding:8px 0;border-bottom:1px solid #E4E4E0;">${intern.reportTitle}</td></tr>
      <tr><td style="padding:8px 0;font-weight:500;color:#111110;">Report URL</td><td style="padding:8px 0;"><a href="${intern.reportUrl}" style="color:#111110;">${intern.reportUrl}</a></td></tr>
    </table>
    <br />
    <a href="${APP_URL}/admin/interns" style="display:inline-block;background:#111110;color:#fff;font-family:sans-serif;font-size:14px;font-weight:500;padding:12px 24px;text-decoration:none;">
      Review in admin panel →
    </a>
  `);

  await getResend().emails.send({
    from: FROM,
    to: adminEmail,
    subject: `New internship application — ${intern.fullName}`,
    html,
  });
}
