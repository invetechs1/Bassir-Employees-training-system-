import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { withTenant } from "@/lib/tenant-db";
import { getLocale, translator } from "@/lib/i18n";
import { pickText } from "@/lib/content";
import {
  pickDailyTip,
  computeStreak,
  trackForCategory,
  dayKey,
} from "@/lib/daily";
import { InstallLibraryButton } from "../training/install-library-button";

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const session = await requireSession();
  const locale = await getLocale();
  const t = translator(locale);

  const now = new Date();
  const since = dayKey(new Date(now.getTime() - 60 * 86_400_000));
  const stats = await withTenant(session.tenantId, async (tx) => {
    const [employees, programs, activeEnrollments, completions, me, dailyRows] =
      await Promise.all([
        tx.user.count({ where: { status: "ACTIVE" } }),
        tx.trainingProgram.count(),
        tx.enrollment.count({
          where: { status: { in: ["ENROLLED", "IN_PROGRESS"] } },
        }),
        tx.enrollment.count({ where: { status: "COMPLETED" } }),
        tx.user.findFirst({
          where: { id: session.userId },
          select: { department: { select: { trainingCategory: true } } },
        }),
        tx.dailyCompletion.findMany({
          where: { userId: session.userId, day: { gte: since } },
          select: { day: true },
        }),
      ]);
    return {
      employees,
      programs,
      activeEnrollments,
      completions,
      category: me?.department?.trainingCategory ?? null,
      doneDays: dailyRows.map((r) => r.day),
    };
  });

  const dailyTip = pickDailyTip(trackForCategory(stats.category), now);
  const dailyStreak = computeStreak(stats.doneDays, now);
  const dailyDoneToday = stats.doneDays.includes(dayKey(now));

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">
        {t("dash.welcome")}, {session.name.split(" ")[0]}
      </h1>
      <p className="mt-1 text-sm text-slate-500">{t("dash.subtitle")}</p>

      {stats.programs === 0 && can(session, "training.program.manage") ? (
        <div className="mt-6 rounded-xl border border-brand-200 bg-brand-50 p-5">
          <h2 className="text-sm font-semibold text-brand-800">
            {t("onboard.noContentTitle")}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-brand-700">
            {t("training.installHint")}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <InstallLibraryButton
              label={t("training.installLibrary")}
              pendingLabel={t("training.installing")}
              doneLabel={t("training.installDone")}
            />
            <Link
              href="/training"
              className="text-sm font-medium text-brand-700 underline-offset-2 hover:underline"
            >
              {t("nav.Training Programs")}
            </Link>
          </div>
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("dash.employees")} value={stats.employees} />
        <StatCard label={t("dash.trainingPrograms")} value={stats.programs} />
        <StatCard
          label={t("dash.activeEnrollments")}
          value={stats.activeEnrollments}
        />
        <StatCard label={t("dash.completions")} value={stats.completions} />
      </div>

      {dailyTip ? (
        <Link
          href="/training/daily"
          className="mt-8 block rounded-xl border border-slate-200 bg-white p-6 transition hover:border-brand-300 hover:shadow-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wide text-brand-700">
              {t("daily.card")}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
              🔥 {dailyStreak} {t("daily.streak")}
            </span>
          </div>
          <h2 className="mt-2 font-semibold text-slate-900">
            {pickText(dailyTip.title, dailyTip.titleAr, locale)}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            💡 {pickText(dailyTip.takeaway, dailyTip.takeawayAr, locale)}
          </p>
          <span className="mt-3 inline-block text-sm font-medium text-brand-700">
            {dailyDoneToday ? `✓ ${t("daily.doneToday")}` : `${t("daily.open")} →`}
          </span>
        </Link>
      ) : (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
          {t("dash.more")}
        </div>
      )}
    </div>
  );
}
