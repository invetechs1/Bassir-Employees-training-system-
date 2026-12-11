/**
 * Daily-development email runner.
 *
 * Emails each active employee their field's development micro-lesson for today
 * (the same item the "Daily development" page shows). A per-(employee, day)
 * throttle log means the runner never double-sends. Intended to be fired once a
 * day via /api/daily/run, or on demand by an admin.
 */
import { prisma } from "@/lib/prisma";
import { withTenant } from "@/lib/tenant-db";
import type { Locale } from "@/lib/i18n";
import { pickText } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { brandingOf } from "@/lib/branding";
import { sendMail, dailyDevelopmentEmail } from "@/lib/email";
import {
  pickDailyTip,
  trackForCategory,
  dayKey,
  DAILY_TRACK_LABELS,
  type DailyTrack,
} from "@/lib/daily";

export interface DailyEmailResult {
  tenantId: string;
  employees: number;
  emailsSent: number;
  skipped: number;
}

const HEADING = { en: "Today's development", ar: "تطوير اليوم" };
const OPEN = { en: "Open today's lesson", ar: "افتح درس اليوم" };

/** Run the daily-development email for one tenant. No active tenant context. */
export async function runDailyEmailsForTenant(
  tenantId: string
): Promise<DailyEmailResult> {
  const now = new Date();
  const today = dayKey(now);
  const result: DailyEmailResult = {
    tenantId,
    employees: 0,
    emailsSent: 0,
    skipped: 0,
  };

  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { name: true, slug: true, brandColor: true, logoUrl: true, locale: true },
  });
  if (!tenant) return result;
  const locale: Locale = tenant.locale === "ar" ? "ar" : "en";
  const brand = brandingOf(tenant);
  const base = (process.env.APP_BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  const link = `${base}/training/daily`;

  // Active employees + their field + who was already emailed today.
  const { users, alreadySent } = await withTenant(tenantId, async (tx) => {
    const users = await tx.user.findMany({
      where: { status: "ACTIVE" },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        department: { select: { trainingCategory: true } },
      },
    });
    const sent = await tx.dailyEmailLog.findMany({
      where: { day: today },
      select: { userId: true },
    });
    return { users, alreadySent: new Set(sent.map((s) => s.userId)) };
  });
  result.employees = users.length;

  const sentUserIds: string[] = [];
  for (const u of users) {
    if (alreadySent.has(u.id)) {
      result.skipped++;
      continue;
    }
    const track: DailyTrack = trackForCategory(u.department?.trainingCategory);
    const tip = pickDailyTip(track, now);
    if (!tip) {
      result.skipped++;
      continue;
    }
    const trackLabel = pickText(
      DAILY_TRACK_LABELS[track].en,
      DAILY_TRACK_LABELS[track].ar,
      locale
    );
    const bodyText = pickText(tip.body, tip.bodyAr, locale);
    const mail = dailyDevelopmentEmail({
      companyName: tenant.name,
      userName: `${u.firstName} ${u.lastName}`.trim(),
      heading: pickText(HEADING.en, HEADING.ar, locale),
      trackLabel,
      title: pickText(tip.title, tip.titleAr, locale),
      bodyHtml: renderMarkdown(bodyText),
      bodyText,
      takeaway: pickText(tip.takeaway, tip.takeawayAr, locale),
      openLabel: pickText(OPEN.en, OPEN.ar, locale),
      link,
      brand: { color: brand.color, logoUrl: brand.logoUrl, initial: brand.initial },
    });
    const { sent } = await sendMail({ to: u.email, ...mail });
    if (sent) result.emailsSent++;
    // Record the dispatch regardless of SMTP success, so we don't retry all day
    // when SMTP is simply not configured.
    sentUserIds.push(u.id);
  }

  if (sentUserIds.length > 0) {
    await withTenant(tenantId, (tx) =>
      tx.dailyEmailLog.createMany({
        data: sentUserIds.map((userId) => ({ tenantId, userId, day: today })),
        skipDuplicates: true,
      })
    );
  }

  return result;
}
