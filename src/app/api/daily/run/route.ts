/**
 * Daily-development email runner endpoint.
 *
 * Fire once a day to email every employee their field's development
 * micro-lesson for today. Protected by the shared CRON_SECRET (send it in
 * `x-cron-secret` or `Authorization: Bearer <secret>`). Disabled (503) until
 * CRON_SECRET is configured; emails require SMTP configured to actually send.
 *
 *   curl -X POST https://<host>/api/daily/run -H "x-cron-secret: $CRON_SECRET"
 */
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { runDailyEmailsForTenant } from "@/lib/daily-email";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header =
    req.headers.get("x-cron-secret") ??
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    "";
  return header === secret;
}

export async function POST(req: Request) {
  if (!process.env.CRON_SECRET) {
    return NextResponse.json(
      { error: "Daily emails are not configured (set CRON_SECRET)." },
      { status: 503 }
    );
  }
  if (!authorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tenants = await prisma.tenant.findMany({
    where: { status: { in: ["ACTIVE", "TRIAL"] } },
    select: { id: true, slug: true },
  });

  const results = [];
  for (const t of tenants) {
    try {
      const r = await runDailyEmailsForTenant(t.id);
      results.push({ slug: t.slug, ...r });
    } catch (e) {
      results.push({
        slug: t.slug,
        tenantId: t.id,
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }

  return NextResponse.json({ ranAt: new Date().toISOString(), tenants: results });
}
