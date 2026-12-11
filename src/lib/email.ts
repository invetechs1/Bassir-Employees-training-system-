import nodemailer, { type Transporter } from "nodemailer";

/**
 * Email delivery with a graceful fallback.
 *
 * If SMTP is configured (SMTP_HOST + SMTP_USER + SMTP_PASS), messages are sent
 * for real. Otherwise `sendMail` returns { sent: false } and logs the message
 * to the server console — so the platform is fully usable before an SMTP
 * provider is wired up (admins simply share invite links manually).
 */

let cached: Transporter | null | undefined;

function transporter(): Transporter | null {
  if (cached !== undefined) return cached;
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    cached = null;
    return null;
  }
  cached = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });
  return cached;
}

export function isEmailConfigured(): boolean {
  return transporter() !== null;
}

export interface MailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function sendMail(
  input: MailInput
): Promise<{ sent: boolean; error?: string }> {
  const t = transporter();
  const from =
    process.env.SMTP_FROM ?? "BCAP <no-reply@bassir-academy.local>";

  if (!t) {
    console.info(
      `[email] SMTP not configured — not sending "${input.subject}" to ${input.to}`
    );
    return { sent: false };
  }

  try {
    await t.sendMail({
      from,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });
    return { sent: true };
  } catch (e) {
    const error = e instanceof Error ? e.message : "Unknown email error";
    console.error(`[email] failed to send to ${input.to}: ${error}`);
    return { sent: false, error };
  }
}

export interface EmailBranding {
  color?: string;
  logoUrl?: string | null;
  initial?: string;
}

function emailHeader(companyName: string, brand?: EmailBranding): string {
  const color = brand?.color ?? "#17204d";
  const logo = brand?.logoUrl
    ? `<img src="${brand.logoUrl}" alt="${companyName}" height="34" style="height:34px;display:block" />`
    : `<div style="width:34px;height:34px;border-radius:8px;background:rgba(255,255,255,.18);display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;color:#fff">${brand?.initial ?? "B"}</div>`;
  return `<div style="background:${color};color:#fff;padding:20px 24px;border-radius:12px 12px 0 0;display:flex;align-items:center;gap:12px">
    ${logo}
    <div><strong style="font-size:16px">${companyName}</strong><div style="color:rgba(255,255,255,.75);font-size:12px">Powered by Bassir Technology</div></div>
  </div>`;
}

/** Build the invitation email body, styled with the company's branding. */
export function invitationEmail(params: {
  companyName: string;
  inviteeName: string;
  link: string;
  brand?: EmailBranding;
}): { subject: string; html: string; text: string } {
  const { companyName, inviteeName, link, brand } = params;
  const btnColor = brand?.color ?? "#2953d9";
  const subject = `You're invited to ${companyName} on BCAP`;
  const text = `Hi ${inviteeName},

You've been invited to join ${companyName} on the Bassir Corporate Academy Platform.

Set your password and get started:
${link}

This link expires in 7 days.`;
  const html = `<div style="font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:520px;margin:auto;color:#0f1729">
  ${emailHeader(companyName, brand)}
  <div style="border:1px solid #e3e8f2;border-top:0;padding:24px;border-radius:0 0 12px 12px">
    <p>Hi ${inviteeName},</p>
    <p>You've been invited to join <strong>${companyName}</strong> and start growing your skills.</p>
    <p style="margin:24px 0">
      <a href="${link}" style="background:${btnColor};color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;display:inline-block">Set your password &amp; sign in</a>
    </p>
    <p style="color:#7a869c;font-size:13px">Or paste this link into your browser:<br><a href="${link}" style="color:${btnColor}">${link}</a></p>
    <p style="color:#7a869c;font-size:13px">This invitation expires in 7 days.</p>
  </div>
</div>`;
  return { subject, html, text };
}

/** Build the password-reset email body, styled with the company's branding. */
export function passwordResetEmail(params: {
  companyName: string;
  userName: string;
  link: string;
  ttlMinutes: number;
  brand?: EmailBranding;
}): { subject: string; html: string; text: string } {
  const { companyName, userName, link, ttlMinutes, brand } = params;
  const btnColor = brand?.color ?? "#2953d9";
  const subject = `Reset your ${companyName} password`;
  const text = `Hi ${userName},

We received a request to reset the password for your ${companyName} account on BCAP.

Reset your password:
${link}

This link expires in ${ttlMinutes} minutes. If you didn't request this, you can safely ignore this email — your password will not change.`;
  const html = `<div style="font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:520px;margin:auto;color:#0f1729">
  ${emailHeader(companyName, brand)}
  <div style="border:1px solid #e3e8f2;border-top:0;padding:24px;border-radius:0 0 12px 12px">
    <p>Hi ${userName},</p>
    <p>We received a request to reset the password for your <strong>${companyName}</strong> account.</p>
    <p style="margin:24px 0">
      <a href="${link}" style="background:${btnColor};color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;display:inline-block">Reset your password</a>
    </p>
    <p style="color:#7a869c;font-size:13px">Or paste this link into your browser:<br><a href="${link}" style="color:${btnColor}">${link}</a></p>
    <p style="color:#7a869c;font-size:13px">This link expires in ${ttlMinutes} minutes. If you didn't request this, ignore this email — your password will not change.</p>
  </div>
</div>`;
  return { subject, html, text };
}

/** Build the daily-development email body, styled with the company's branding. */
export function dailyDevelopmentEmail(params: {
  companyName: string;
  userName: string;
  heading: string; // e.g. "Today's development" (localized)
  trackLabel: string;
  title: string;
  bodyHtml: string;
  bodyText: string;
  takeaway: string;
  openLabel: string;
  link: string;
  brand?: EmailBranding;
}): { subject: string; html: string; text: string } {
  const {
    companyName,
    userName,
    heading,
    trackLabel,
    title,
    bodyHtml,
    bodyText,
    takeaway,
    openLabel,
    link,
    brand,
  } = params;
  const btnColor = brand?.color ?? "#2953d9";
  const subject = `${heading}: ${title}`;
  const text = `Hi ${userName},

${heading} (${trackLabel})

${title}

${bodyText}

💡 ${takeaway}

${openLabel}: ${link}`;
  const html = `<div style="font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:520px;margin:auto;color:#0f1729">
  ${emailHeader(companyName, brand)}
  <div style="border:1px solid #e3e8f2;border-top:0;padding:24px;border-radius:0 0 12px 12px">
    <p style="margin:0 0 4px;font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#7a869c">${heading} · ${trackLabel}</p>
    <h2 style="margin:0 0 10px;font-size:18px;color:#0f1729">${title}</h2>
    <div style="font-size:14px;line-height:1.6;color:#334155">${bodyHtml}</div>
    <p style="margin:16px 0;background:#eef2ff;border-radius:8px;padding:10px 12px;font-weight:600;color:#1e3a8a">💡 ${takeaway}</p>
    <p style="margin:20px 0">
      <a href="${link}" style="background:${btnColor};color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;display:inline-block">${openLabel}</a>
    </p>
  </div>
</div>`;
  return { subject, html, text };
}

/** Build the training-reminder email body, styled with the company's branding. */
export function trainingReminderEmail(params: {
  companyName: string;
  userName: string;
  link: string;
  courses: { title: string; due: string; overdue: boolean }[];
  brand?: EmailBranding;
}): { subject: string; html: string; text: string } {
  const { companyName, userName, link, courses, brand } = params;
  const btnColor = brand?.color ?? "#2953d9";
  const anyOverdue = courses.some((c) => c.overdue);
  const subject = anyOverdue
    ? `Overdue training on ${companyName}`
    : `Training due soon on ${companyName}`;

  const lines = courses
    .map(
      (c) =>
        `• ${c.title} — ${c.overdue ? `OVERDUE (was due ${c.due})` : `due ${c.due}`}`
    )
    .join("\n");
  const text = `Hi ${userName},

You have training to complete on ${companyName}:

${lines}

Continue your training:
${link}`;

  const items = courses
    .map(
      (c) =>
        `<li style="margin:6px 0"><strong>${c.title}</strong> — ${
          c.overdue
            ? `<span style="color:#be123c">overdue (was due ${c.due})</span>`
            : `<span style="color:#b45309">due ${c.due}</span>`
        }</li>`
    )
    .join("");
  const html = `<div style="font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:520px;margin:auto;color:#0f1729">
  ${emailHeader(companyName, brand)}
  <div style="border:1px solid #e3e8f2;border-top:0;padding:24px;border-radius:0 0 12px 12px">
    <p>Hi ${userName},</p>
    <p>You have training to complete on <strong>${companyName}</strong>:</p>
    <ul style="padding-left:18px;margin:12px 0">${items}</ul>
    <p style="margin:24px 0">
      <a href="${link}" style="background:${btnColor};color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;display:inline-block">Continue your training</a>
    </p>
    <p style="color:#7a869c;font-size:13px">Or paste this link into your browser:<br><a href="${link}" style="color:${btnColor}">${link}</a></p>
  </div>
</div>`;
  return { subject, html, text };
}

/** Build the email-verification email body, styled with the company's branding. */
export function verifyEmailEmail(params: {
  companyName: string;
  userName: string;
  link: string;
  ttlHours: number;
  brand?: EmailBranding;
}): { subject: string; html: string; text: string } {
  const { companyName, userName, link, ttlHours, brand } = params;
  const btnColor = brand?.color ?? "#2953d9";
  const subject = `Confirm your email for ${companyName}`;
  const text = `Hi ${userName},

Please confirm this email address for your ${companyName} account on BCAP.

Confirm your email:
${link}

This link expires in ${ttlHours} hours.`;
  const html = `<div style="font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:520px;margin:auto;color:#0f1729">
  ${emailHeader(companyName, brand)}
  <div style="border:1px solid #e3e8f2;border-top:0;padding:24px;border-radius:0 0 12px 12px">
    <p>Hi ${userName},</p>
    <p>Please confirm this email address for your <strong>${companyName}</strong> account.</p>
    <p style="margin:24px 0">
      <a href="${link}" style="background:${btnColor};color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;display:inline-block">Confirm email</a>
    </p>
    <p style="color:#7a869c;font-size:13px">Or paste this link into your browser:<br><a href="${link}" style="color:${btnColor}">${link}</a></p>
    <p style="color:#7a869c;font-size:13px">This link expires in ${ttlHours} hours.</p>
  </div>
</div>`;
  return { subject, html, text };
}
