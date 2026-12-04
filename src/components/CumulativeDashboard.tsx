import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  CalendarDays,
  CheckCircle2,
  Flame,
  RotateCcw,
} from 'lucide-react';
import {
  AppLanguage,
  CustomDhikrItem,
  DHIKR_META,
  DailyRecord,
  DhikrType,
  PRAYERS_META,
  PrayerName,
  PrayerStatus,
} from '../types/companion';
import {
  getDailyDhikrTotal,
  getLocalDateKey,
  getPrayerCompletedCount,
  getPrayerMissedCount,
  shiftDateKey,
} from '../utils/storage';
import { CornerFiligree } from './GeometricMotif';
import { getTranslations } from '../utils/i18n';

interface CumulativeDashboardProps {
  records: Record<string, DailyRecord>;
  customDhikr: CustomDhikrItem[];
  selectedDate: string;
  language: AppLanguage;
  onNavigateToDate: (dateKey: string) => void;
  onUpdatePrayer: (dateKey: string, prayer: PrayerName, status: PrayerStatus) => void;
}

interface MissedItem {
  date: string;
  prayerId: PrayerName;
}

const DOME_BANNER_PATH = '/src/assets/images/mosque_dome_geometry_1796267383356.jpg';

export const CumulativeDashboard: React.FC<CumulativeDashboardProps> = ({
  records,
  customDhikr,
  selectedDate,
  language,
  onNavigateToDate,
  onUpdatePrayer,
}) => {
  const [historyFilter, setHistoryFilter] = useState<'all' | 'missed' | 'complete'>('all');
  const [bannerFailed, setBannerFailed] = useState(false);
  const t = useMemo(() => getTranslations(language), [language]);
  const todayKey = getLocalDateKey();

  const analytics = useMemo(() => {
    const sortedDates = Object.keys(records).sort((a, b) => a.localeCompare(b));

    let totalPrayed = 0;
    let totalQada = 0;
    let totalMissed = 0;
    let totalPossiblePrayers = 0;
    let perfectDays = 0;

    const perPrayer: Record<
      PrayerName,
      { prayed: number; qada: number; missed: number; pending: number }
    > = {
      fajr: { prayed: 0, qada: 0, missed: 0, pending: 0 },
      dhuhr: { prayed: 0, qada: 0, missed: 0, pending: 0 },
      asr: { prayed: 0, qada: 0, missed: 0, pending: 0 },
      maghrib: { prayed: 0, qada: 0, missed: 0, pending: 0 },
      isha: { prayed: 0, qada: 0, missed: 0, pending: 0 },
    };

    const perDhikr: Record<DhikrType, number> = {
      subhanallah: 0,
      alhamdulillah: 0,
      allahuakbar: 0,
      durood: 0,
    };
    const perCustomDhikr: Record<string, number> = {};

    const missedQueue: MissedItem[] = [];
    let activeDaysCount = 0;

    for (const dateKey of sortedDates) {
      const rec = records[dateKey];
      const dayDhikr = getDailyDhikrTotal(rec);
      const dayCompleted = getPrayerCompletedCount(rec);
      const dayMissed = getPrayerMissedCount(rec);
      const hasActivity =
        dayDhikr > 0 ||
        dayCompleted > 0 ||
        dayMissed > 0 ||
        (rec.quranPages || 0) > 0 ||
        Boolean(rec.note?.trim());

      if (!hasActivity) continue;
      activeDaysCount++;
      totalPossiblePrayers += 5;

      if (dayCompleted === 5) {
        perfectDays++;
      }

      for (const meta of PRAYERS_META) {
        const status = rec.prayers[meta.id]?.status ?? 'pending';
        perPrayer[meta.id][status]++;
        if (status === 'prayed') totalPrayed++;
        else if (status === 'qada') totalQada++;
        else if (status === 'missed') {
          totalMissed++;
          missedQueue.push({
            date: dateKey,
            prayerId: meta.id,
          });
        }
      }

      for (const dMeta of DHIKR_META) {
        perDhikr[dMeta.id] += rec.dhikr[dMeta.id] || 0;
      }

      if (rec.customDhikr) {
        for (const [cId, val] of Object.entries(rec.customDhikr)) {
          perCustomDhikr[cId] = (perCustomDhikr[cId] || 0) + (val || 0);
        }
      }
    }

    const totalCompletedPrayers = totalPrayed + totalQada;
    const prayerConsistencyPct =
      totalPossiblePrayers > 0
        ? Math.round((totalCompletedPrayers / totalPossiblePrayers) * 100)
        : 0;

    const customSum = Object.values(perCustomDhikr).reduce((a, b) => a + b, 0);
    const totalDhikrAllTime =
      perDhikr.subhanallah +
      perDhikr.alhamdulillah +
      perDhikr.allahuakbar +
      perDhikr.durood +
      customSum;

    let currentStreak = 0;
    let checkDate = todayKey;
    if (getPrayerCompletedCount(records[todayKey]) === 5) {
      while (getPrayerCompletedCount(records[checkDate]) === 5) {
        currentStreak++;
        checkDate = shiftDateKey(checkDate, -1);
      }
    } else {
      checkDate = shiftDateKey(todayKey, -1);
      while (getPrayerCompletedCount(records[checkDate]) === 5) {
        currentStreak++;
        checkDate = shiftDateKey(checkDate, -1);
      }
    }

    let bestStreak = 0;
    let runningStreak = 0;
    if (sortedDates.length > 0) {
      const firstDate = sortedDates[0];
      let cursor = firstDate;
      while (cursor <= todayKey) {
        if (getPrayerCompletedCount(records[cursor]) === 5) {
          runningStreak++;
          if (runningStreak > bestStreak) bestStreak = runningStreak;
        } else {
          runningStreak = 0;
        }
        cursor = shiftDateKey(cursor, 1);
      }
    }

    const heatmapDays: {
      date: string;
      completed: number;
      missed: number;
      dhikrTotal: number;
    }[] = [];
    for (let i = -83; i <= 0; i++) {
      const dKey = shiftDateKey(todayKey, i);
      const rec = records[dKey];
      heatmapDays.push({
        date: dKey,
        completed: getPrayerCompletedCount(rec),
        missed: getPrayerMissedCount(rec),
        dhikrTotal: getDailyDhikrTotal(rec),
      });
    }

    const historyRows = [...sortedDates]
      .reverse()
      .map((dateKey) => {
        const rec = records[dateKey];
        const completed = getPrayerCompletedCount(rec);
        const missed = getPrayerMissedCount(rec);
        const dhikrTotal = getDailyDhikrTotal(rec);
        return {
          date: dateKey,
          record: rec,
          completed,
          missed,
          dhikrTotal,
        };
      })
      .filter(
        (row) =>
          row.completed > 0 ||
          row.missed > 0 ||
          row.dhikrTotal > 0 ||
          Boolean(row.record.note?.trim())
      );

    return {
      activeDaysCount,
      totalPrayed,
      totalQada,
      totalMissed,
      totalCompletedPrayers,
      totalPossiblePrayers,
      prayerConsistencyPct,
      perfectDays,
      currentStreak,
      bestStreak,
      perPrayer,
      perDhikr,
      perCustomDhikr,
      totalDhikrAllTime,
      missedQueue: missedQueue.reverse(),
      heatmapDays,
      historyRows,
    };
  }, [records, todayKey]);

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'missed') {
      return analytics.historyRows.filter((r) => r.missed > 0);
    }
    if (historyFilter === 'complete') {
      return analytics.historyRows.filter((r) => r.completed === 5);
    }
    return analytics.historyRows;
  }, [analytics.historyRows, historyFilter]);

  return (
    <div className="space-y-6">
      {/* Architectural Sanctuary Dome Header */}
      <section className="relative overflow-hidden rounded-3xl border border-[#D8D3C4] dark:border-emerald-900/70 bg-emerald-950 text-white card-elevated">
        {!bannerFailed ? (
          <img
            src={DOME_BANNER_PATH}
            alt="Carved limestone mosque muqarnas dome with emerald glaze tiles and brass rings"
            referrerPolicy="no-referrer"
            onError={() => setBannerFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-emerald-900 to-stone-900" />
        )}
        <div
          className="absolute inset-0 hero-theme-wash"
          aria-hidden="true"
        />
        <div
          className="absolute inset-3 rounded-2xl border border-amber-200/20 pointer-events-none"
          aria-hidden="true"
        />
        <CornerFiligree className="absolute top-3 left-3 w-8 h-8 text-amber-300/65 pointer-events-none" />
        <CornerFiligree className="absolute top-3 right-3 w-8 h-8 text-amber-300/65 rotate-90 pointer-events-none" />

        <div className="relative z-10 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs sm:text-sm font-semibold text-amber-200 font-mono-tabular mb-1 hero-title-shadow">
              {t.daysRecorded(analytics.activeDaysCount)}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#FFFDF7] text-balance hero-title-shadow">
              {t.dashboardTitle}
            </h1>
            <p className="text-xs sm:text-sm font-medium text-stone-100/95 mt-1 max-w-2xl">
              {t.dashboardSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-stone-100 shrink-0">
            <div>
              <span className="text-amber-100/85 font-semibold block">{t.fivePrayerStreak}</span>
              <span className="font-mono-tabular text-xl font-bold text-amber-200">
                {analytics.currentStreak} {t.dayUnit(analytics.currentStreak)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Cumulative KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="relative overflow-hidden rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-4 sm:p-5 card-elevated">
          <CornerFiligree className="absolute top-1.5 right-1.5 w-6 h-6 text-emerald-800/30 dark:text-emerald-400/25 rotate-90 pointer-events-none" />
          <div className="flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300">
            <span>{t.totalPrayersFulfilled}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          </div>
          <div dir="ltr" className="font-mono-tabular text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-white mt-2">
            {analytics.totalCompletedPrayers.toLocaleString()}
          </div>
          <div className="text-xs font-medium text-stone-600 dark:text-stone-300 mt-1 font-mono-tabular">
            {t.loggedOf(analytics.prayerConsistencyPct, analytics.totalPossiblePrayers.toLocaleString())}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-4 sm:p-5 card-elevated">
          <CornerFiligree className="absolute top-1.5 right-1.5 w-6 h-6 text-amber-700/35 dark:text-amber-400/25 rotate-90 pointer-events-none" />
          <div className="flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300">
            <span>{t.cumulativeDhikr}</span>
            <Award className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
          </div>
          <div dir="ltr" className="font-mono-tabular text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-white mt-2">
            {analytics.totalDhikrAllTime.toLocaleString()}
          </div>
          <div className="text-xs font-medium text-stone-600 dark:text-stone-300 mt-1 font-mono-tabular">
            {t.avgPerActiveDay(
              (analytics.activeDaysCount > 0
                ? Math.round(analytics.totalDhikrAllTime / analytics.activeDaysCount)
                : 0
              ).toLocaleString()
            )}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-4 sm:p-5 card-elevated">
          <CornerFiligree className="absolute top-1.5 right-1.5 w-6 h-6 text-amber-700/35 dark:text-amber-400/25 rotate-90 pointer-events-none" />
          <div className="flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300">
            <span>{t.fivePrayerStreak}</span>
            <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          </div>
          <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-white mt-2">
            {analytics.currentStreak} {t.dayUnit(analytics.currentStreak)}
          </div>
          <div className="text-xs font-medium text-stone-600 dark:text-stone-300 mt-1 font-mono-tabular">
            {t.bestStreak(analytics.bestStreak)}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-4 sm:p-5 card-elevated">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300">
            <span>{t.missedPrayersPending}</span>
            <AlertTriangle
              className={`w-4 h-4 shrink-0 ${
                analytics.totalMissed > 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}
            />
          </div>
          <div
            dir="ltr"
            className={`font-mono-tabular text-2xl sm:text-3xl font-bold mt-2 ${
              analytics.totalMissed > 0
                ? 'text-rose-700 dark:text-rose-400'
                : 'text-emerald-950 dark:text-white'
            }`}
          >
            {analytics.totalMissed.toLocaleString()}
          </div>
          <div className="text-xs font-medium text-stone-600 dark:text-stone-300 mt-1 font-mono-tabular">
            {t.qadaAndPerfect(analytics.totalQada, analytics.perfectDays)}
          </div>
        </div>
      </section>

      {/* Middle Split: Cumulative Dhikr Breakdown & Per-Prayer Consistency */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cumulative Dhikr Breakdown */}
        <section className="lg:col-span-6 rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-5 space-y-4 card-elevated">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-emerald-950 dark:text-amber-50">
                {t.allTimeDhikrTotals}
              </h2>
              <p className="text-xs font-medium text-stone-600 dark:text-stone-300">
                {t.accumulatedEverySession}
              </p>
            </div>
            <span className="font-mono-tabular text-sm font-bold text-emerald-900 dark:text-amber-300">
              {analytics.totalDhikrAllTime.toLocaleString()} {t.totalWord}
            </span>
          </div>

          <div className="space-y-3.5 pt-1">
            {DHIKR_META.map((item) => {
              const sum = analytics.perDhikr[item.id];
              const selectedDayCount = records[selectedDate]?.dhikr?.[item.id] || 0;
              const sharePct =
                analytics.totalDhikrAllTime > 0
                  ? Math.round((sum / analytics.totalDhikrAllTime) * 100)
                  : 0;
              const avg =
                analytics.activeDaysCount > 0
                  ? Math.round(sum / analytics.activeDaysCount)
                  : 0;

              return (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                        {t.dhikrNames[item.id]}
                      </span>
                      {language === 'en' && (
                        <span
                          lang="ar"
                          dir="rtl"
                          className="font-arabic text-sm text-emerald-800 dark:text-emerald-300 shrink-0"
                        >
                          {item.arabic}
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2 shrink-0 font-mono-tabular" dir="ltr">
                      <span className="text-sm font-semibold text-stone-900 dark:text-white">
                        {sum.toLocaleString()}
                      </span>
                      <span className="text-[11px] text-stone-400 dark:text-stone-500">
                        ({sharePct}%)
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-stone-100 dark:bg-[#0B1210] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-800 dark:bg-emerald-500 transition-all duration-300"
                      style={{ width: `${sharePct}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-stone-500 dark:text-stone-400 font-mono-tabular">
                    <span className="text-emerald-800 dark:text-emerald-400 font-medium">
                      {selectedDate === todayKey ? t.todayBtn : selectedDate}:{' '}
                      {selectedDayCount.toLocaleString()}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.avgPerDay(avg.toLocaleString())}</span>
                  </div>
                </div>
              );
            })}

            {customDhikr.map((item) => {
              const sum = analytics.perCustomDhikr[item.id] || 0;
              const selectedDayCount = records[selectedDate]?.customDhikr?.[item.id] || 0;
              const sharePct =
                analytics.totalDhikrAllTime > 0
                  ? Math.round((sum / analytics.totalDhikrAllTime) * 100)
                  : 0;
              const avg =
                analytics.activeDaysCount > 0
                  ? Math.round(sum / analytics.activeDaysCount)
                  : 0;

              return (
                <div key={item.id} className="space-y-1.5 pt-1 border-t border-stone-100 dark:border-emerald-950/40">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="text-sm font-semibold text-amber-900 dark:text-amber-200 truncate">
                        {item.name}
                      </span>
                      {item.arabic && (
                        <span
                          lang="ar"
                          dir="rtl"
                          className="font-arabic text-sm text-amber-700 dark:text-amber-300 shrink-0"
                        >
                          {item.arabic}
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2 shrink-0 font-mono-tabular" dir="ltr">
                      <span className="text-sm font-semibold text-stone-900 dark:text-white">
                        {sum.toLocaleString()}
                      </span>
                      <span className="text-[11px] text-stone-400 dark:text-stone-500">
                        ({sharePct}%)
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-stone-100 dark:bg-[#0B1210] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-700 dark:bg-amber-500 transition-all duration-300"
                      style={{ width: `${sharePct}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-stone-500 dark:text-stone-400 font-mono-tabular">
                    <span className="text-amber-800 dark:text-amber-300 font-medium">
                      {selectedDate === todayKey ? t.todayBtn : selectedDate}:{' '}
                      {selectedDayCount.toLocaleString()}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.avgPerDay(avg.toLocaleString())}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Per-Prayer Consistency Breakdown */}
        <section className="lg:col-span-6 rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-5 space-y-4 card-elevated">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-emerald-950 dark:text-amber-50">
                {t.prayerConsistencyBySalah}
              </h2>
              <p className="text-xs font-medium text-stone-600 dark:text-stone-300">
                {t.identifyFocus}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            {PRAYERS_META.map((prayer) => {
              const stats = analytics.perPrayer[prayer.id];
              const fulfilled = stats.prayed + stats.qada;
              const loggedTotal = fulfilled + stats.missed + stats.pending;
              const rate =
                analytics.activeDaysCount > 0
                  ? Math.round(
                      (fulfilled / Math.max(analytics.activeDaysCount, loggedTotal)) * 100
                    )
                  : 0;

              return (
                <div
                  key={prayer.id}
                  className="p-3 rounded-xl bg-stone-50/80 dark:bg-[#0E1714] border border-stone-200/60 dark:border-emerald-950/50 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                        {t.prayerNames[prayer.id]}
                      </span>
                      {language === 'en' && (
                        <span
                          lang="ar"
                          dir="rtl"
                          className="font-arabic text-sm text-emerald-800 dark:text-emerald-300"
                        >
                          {prayer.arabic}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs font-mono-tabular">
                      <span className="text-emerald-800 dark:text-emerald-400 font-semibold">
                        {t.fulfilledCount(fulfilled)}
                      </span>
                      {stats.missed > 0 && (
                        <span className="text-rose-600 dark:text-rose-400 font-semibold">
                          {t.missedCountLabel(stats.missed)}
                        </span>
                      )}
                      <span dir="ltr" className="text-stone-500 dark:text-stone-400 w-10 text-right">
                        {rate}%
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-stone-200/80 dark:bg-emerald-950/80 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-800 dark:bg-emerald-500 transition-all duration-300"
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 84-Day (12-Week) Consistency Matrix Heatmap */}
      <section className="rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-5 space-y-4 card-elevated">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-emerald-800 dark:text-emerald-400" />
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-emerald-950 dark:text-amber-50">
                {t.consistencyMatrixTitle}
              </h2>
              <p className="text-xs font-medium text-stone-600 dark:text-stone-300">
                {t.consistencyMatrixDesc}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-stone-400" dir="ltr">
            <span>0/5</span>
            <span className="w-3 h-3 rounded-xs bg-stone-100 dark:bg-[#0B1210] border border-stone-200 dark:border-emerald-950" />
            <span className="w-3 h-3 rounded-xs bg-emerald-200 dark:bg-emerald-900/70" />
            <span className="w-3 h-3 rounded-xs bg-emerald-500 dark:bg-emerald-700" />
            <span className="w-3 h-3 rounded-xs bg-emerald-800 dark:bg-emerald-500" />
            <span>5/5</span>
          </div>
        </div>

        <div className="grid grid-cols-12 sm:grid-cols-14 md:grid-cols-21 lg:grid-cols-28 gap-1.5">
          {analytics.heatmapDays.map((day) => {
            let colorClass =
              'bg-stone-100 border-stone-200/70 dark:bg-[#0B1210] dark:border-emerald-950/60';
            if (day.missed > 0 && day.completed < 5) {
              colorClass =
                'bg-rose-200 border-rose-300 dark:bg-rose-950/70 dark:border-rose-800/70';
            } else if (day.completed === 5) {
              colorClass =
                'bg-emerald-800 border-emerald-900 dark:bg-emerald-500 dark:border-emerald-400';
            } else if (day.completed >= 3) {
              colorClass =
                'bg-emerald-500/80 border-emerald-600/40 dark:bg-emerald-700 dark:border-emerald-600';
            } else if (day.completed >= 1 || day.dhikrTotal > 0) {
              colorClass =
                'bg-emerald-200 border-emerald-300/60 dark:bg-emerald-900/60 dark:border-emerald-800';
            }

            return (
              <button
                key={day.date}
                type="button"
                onClick={() => onNavigateToDate(day.date)}
                title={`${day.date}: ${day.completed}/5, ${day.dhikrTotal.toLocaleString()}`}
                className={`h-6 sm:h-7 rounded-md border transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-emerald-700 ${colorClass}`}
              />
            );
          })}
        </div>
      </section>

      {/* Missed Prayers Recovery Queue + Historical Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Missed Prayers Qada Queue */}
        <section className="lg:col-span-5 rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] overflow-hidden card-elevated">
          <div className="px-5 py-4 border-b border-stone-100 dark:border-emerald-950/60 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-emerald-950 dark:text-amber-50">
                {t.qadaQueueTitle}
              </h2>
              <p className="text-xs font-medium text-stone-600 dark:text-stone-300">
                {t.qadaQueueDesc}
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-rose-700 dark:text-rose-400">
              {t.pendingCount(analytics.missedQueue.length)}
            </span>
          </div>

          {analytics.missedQueue.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <CheckCircle2 className="w-7 h-7 text-emerald-700 dark:text-emerald-400 mx-auto" />
              <p className="text-sm font-medium text-stone-800 dark:text-stone-200">
                {t.noMissedPrayers}
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {t.noMissedPrayersDesc}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-100 dark:divide-emerald-950/50 max-h-80 overflow-y-auto">
              {analytics.missedQueue.map((item) => (
                <div
                  key={`${item.date}-${item.prayerId}`}
                  className="px-5 py-3.5 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onNavigateToDate(item.date)}
                    className="text-start group min-h-[40px] flex flex-col justify-center"
                  >
                    <span className="text-sm font-semibold text-stone-900 dark:text-stone-100 group-hover:text-emerald-800 dark:group-hover:text-emerald-300 flex items-center gap-1">
                      {t.prayerNames[item.prayerId]}
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                    </span>
                    <span className="font-mono-tabular text-xs text-rose-700 dark:text-rose-400">
                      <span dir="ltr">{item.date}</span> · {t.statusMissed}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdatePrayer(item.date, item.prayerId, 'qada')}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-700 text-white text-xs font-medium hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.markQadaBtn}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Accumulated Daily Ledger Table */}
        <section className="lg:col-span-7 rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] overflow-hidden card-elevated">
          <div className="px-5 py-4 border-b border-stone-100 dark:border-emerald-950/60 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-emerald-950 dark:text-amber-50">
                {t.accumulatedDailyRecords}
              </h2>
              <p className="text-xs font-medium text-stone-600 dark:text-stone-300">
                {t.chronologicalHistory}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-stone-100 dark:bg-[#0B1210] p-1 rounded-xl">
              {(
                [
                  { id: 'all', label: t.filterAll },
                  { id: 'complete', label: t.filterComplete },
                  { id: 'missed', label: t.filterMissed },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHistoryFilter(tab.id)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    historyFilter === tab.id
                      ? 'bg-white text-stone-900 dark:bg-[#192622] dark:text-white shadow-xs'
                      : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="p-8 text-center text-sm text-stone-500 dark:text-stone-400">
              {t.noMatchingRecords}
            </div>
          ) : (
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-stone-100 dark:border-emerald-950/60 text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                    <th className="py-3 px-4 whitespace-nowrap">{t.colDate}</th>
                    <th className="py-3 px-2.5 whitespace-nowrap">{t.colPrayers}</th>
                    <th className="py-3 px-2.5 text-end whitespace-nowrap">{t.dhikrNames.subhanallah}</th>
                    <th className="py-3 px-2.5 text-end whitespace-nowrap">{t.dhikrNames.alhamdulillah}</th>
                    <th className="py-3 px-2.5 text-end whitespace-nowrap">{t.dhikrNames.allahuakbar}</th>
                    <th className="py-3 px-2.5 text-end whitespace-nowrap">{t.dhikrNames.durood}</th>
                    <th className="py-3 px-2.5 text-end whitespace-nowrap">{t.colTotal}</th>
                    <th className="py-3 px-4 text-end whitespace-nowrap">{t.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-emerald-950/50 text-xs">
                  {filteredHistory.map((row) => (
                    <tr
                      key={row.date}
                      className="hover:bg-stone-50/70 dark:hover:bg-[#0E1714] transition-colors"
                    >
                      <td dir="ltr" className="py-3 px-4 font-mono-tabular font-medium text-stone-800 dark:text-stone-200 whitespace-nowrap">
                        {row.date}
                      </td>
                      <td dir="ltr" className="py-3 px-2.5 font-mono-tabular whitespace-nowrap">
                        <span
                          className={
                            row.completed === 5
                              ? 'text-emerald-800 dark:text-emerald-400 font-semibold'
                              : row.missed > 0
                              ? 'text-rose-700 dark:text-rose-400 font-semibold'
                              : 'text-stone-700 dark:text-stone-300'
                          }
                        >
                          {row.completed}/5
                          {row.missed > 0 ? ` (${row.missed}m)` : ''}
                        </span>
                      </td>
                      <td dir="ltr" className="py-3 px-2.5 text-end font-mono-tabular text-stone-700 dark:text-stone-300">
                        {(row.record.dhikr.subhanallah || 0).toLocaleString()}
                      </td>
                      <td dir="ltr" className="py-3 px-2.5 text-end font-mono-tabular text-stone-700 dark:text-stone-300">
                        {(row.record.dhikr.alhamdulillah || 0).toLocaleString()}
                      </td>
                      <td dir="ltr" className="py-3 px-2.5 text-end font-mono-tabular text-stone-700 dark:text-stone-300">
                        {(row.record.dhikr.allahuakbar || 0).toLocaleString()}
                      </td>
                      <td dir="ltr" className="py-3 px-2.5 text-end font-mono-tabular text-stone-700 dark:text-stone-300">
                        {(row.record.dhikr.durood || 0).toLocaleString()}
                      </td>
                      <td dir="ltr" className="py-3 px-2.5 text-end font-mono-tabular font-semibold text-emerald-800 dark:text-emerald-400">
                        {row.dhikrTotal.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-end">
                        <button
                          type="button"
                          onClick={() => onNavigateToDate(row.date)}
                          className="text-emerald-800 hover:underline dark:text-emerald-400 font-medium whitespace-nowrap"
                        >
                          {t.openBtn}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-stone-200 dark:border-emerald-950/70 bg-stone-50/80 dark:bg-[#0E1714] text-xs font-mono-tabular font-semibold text-stone-900 dark:text-stone-100">
                    <td className="py-3 px-4">{t.allTimeRow}</td>
                    <td dir="ltr" className="py-3 px-2.5">
                      {analytics.totalCompletedPrayers.toLocaleString()}
                    </td>
                    <td dir="ltr" className="py-3 px-2.5 text-end">
                      {analytics.perDhikr.subhanallah.toLocaleString()}
                    </td>
                    <td dir="ltr" className="py-3 px-2.5 text-end">
                      {analytics.perDhikr.alhamdulillah.toLocaleString()}
                    </td>
                    <td dir="ltr" className="py-3 px-2.5 text-end">
                      {analytics.perDhikr.allahuakbar.toLocaleString()}
                    </td>
                    <td dir="ltr" className="py-3 px-2.5 text-end">
                      {analytics.perDhikr.durood.toLocaleString()}
                    </td>
                    <td dir="ltr" className="py-3 px-2.5 text-end text-emerald-800 dark:text-emerald-400">
                      {analytics.totalDhikrAllTime.toLocaleString()}
                    </td>
                    <td className="py-3 px-4" />
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
