import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { withTenant } from "@/lib/tenant-db";
import { getLocale, translator } from "@/lib/i18n";
import { pickText } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import {
  pickDailyTip,
  upcomingTips,
  computeStreak,
  trackForCategory,
  dayNumber,
  dayKey,
  DAILY_TRACK_LABELS,
} from "@/lib/daily";
import { DailyClient } from "./daily-client";

export const dynamic = "force-dynamic";

export default async function DailyPage() {
  const session = await requireSession();
  const locale = await getLocale();
  const t = translator(locale);
  const now = new Date();

  const { category, doneDays, todayDone } = await withTenant(
    session.tenantId,
    async (tx) => {
      const me = await tx.user.findFirst({
        where: { id: session.userId },
        select: { department: { select: { trainingCategory: true } } },
      });
      // Last ~60 days of completions is plenty to compute a current streak.
      const since = dayKey(new Date(now.getTime() - 60 * 86_400_000));
      const rows = await tx.dailyCompletion.findMany({
        where: { userId: session.userId, day: { gte: since } },
        select: { day: true },
      });
      const days = rows.map((r) => r.day);
      return {
        category: me?.department?.trainingCategory ?? null,
        doneDays: days,
        todayDone: days.includes(dayKey(now)),
      };
    }
  );

  const track = trackForCategory(category);
  const tip = pickDailyTip(track, now);
  const streak = computeStreak(doneDays, now);
  const trackLabel = pickText(
    DAILY_TRACK_LABELS[track].en,
    DAILY_TRACK_LABELS[track].ar,
    locale
  );

  if (!tip) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-xl font-semibold text-slate-900">{t("daily.title")}</h1>
        <p className="mt-2 text-sm text-slate-500">{t("daily.none")}</p>
      </div>
    );
  }

  // Rotate option order by day so the correct answer isn't always first.
  const opts = tip.check.options.map((o) => ({
    text: pickText(o.text, o.textAr, locale),
    correct: Boolean(o.correct),
  }));
  const offset = ((dayNumber(now) % opts.length) + opts.length) % opts.length;
  const rotated = [...opts.slice(offset), ...opts.slice(0, offset)];

  const upcoming = upcomingTips(track, now, 3);
  const dateFmt = new Intl.DateTimeFormat(locale === "ar" ? "ar" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/training" className="text-sm text-slate-500 hover:text-slate-700">
            ← {t("nav.Training Programs")}
          </Link>
          <h1 className="mt-2 text-xl font-semibold text-slate-900">
            {t("daily.title")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {t("daily.subtitle")} · {trackLabel}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
          🔥 {streak} {t("daily.streak")}
        </span>
      </div>

      <article className="rounded-xl border border-slate-200 bg-white p-6">
        <span className="inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
          {trackLabel}
        </span>
        <h2 className="mt-2 text-lg font-semibold text-slate-900">
          {pickText(tip.title, tip.titleAr, locale)}
        </h2>
        <div
          className="mt-2 space-y-3 text-sm leading-relaxed text-slate-700 [&_p]:leading-relaxed"
          dangerouslySetInnerHTML={{
            __html: renderMarkdown(pickText(tip.body, tip.bodyAr, locale)),
          }}
        />
        <p className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-sm font-medium text-brand-800">
          💡 {pickText(tip.takeaway, tip.takeawayAr, locale)}
        </p>
      </article>

      <div>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
          {t("daily.quickCheck")}
        </h3>
        <DailyClient
          tipId={tip.id}
          question={pickText(tip.check.question, tip.check.questionAr, locale)}
          options={rotated}
          alreadyDone={todayDone}
          labels={{
            check: t("daily.check"),
            correct: t("daily.correct"),
            incorrect: t("daily.incorrect"),
            markDone: t("daily.markDone"),
            marking: t("daily.marking"),
            doneToday: t("daily.doneToday"),
          }}
        />
      </div>

      {upcoming.length > 0 ? (
        <div className="border-t border-slate-100 pt-4">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            {t("daily.comingUp")}
          </h3>
          <ul className="space-y-1.5">
            {upcoming.map(({ date, tip: up }) => (
              <li
                key={up.id + date.toISOString()}
                className="flex items-center justify-between gap-3 text-sm text-slate-600"
              >
                <span>{pickText(up.title, up.titleAr, locale)}</span>
                <span className="shrink-0 text-xs text-slate-400">
                  {dateFmt.format(date)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
