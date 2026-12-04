import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCheck,
  Clock,
  MoonStar,
  RotateCcw,
} from 'lucide-react';
import {
  AppLanguage,
  DailyRecord,
  PRAYERS_META,
  PrayerLocationPrefs,
  PrayerName,
  PrayerStatus,
} from '../types/companion';
import {
  formatGregorianDate,
  formatHijriDate,
  getDailyDhikrTotal,
  getLocalDateKey,
  getPrayerCompletedCount,
  getPrayerMissedCount,
  parseDateKey,
  shiftDateKey,
} from '../utils/storage';
import { CornerFiligree, GeometricDivider, RubElHizbIcon } from './GeometricMotif';
import { DatePickerButton } from './DatePickerButton';
import { PrayerTimesQiblaCard } from './PrayerTimesQiblaCard';
import {
  getSpecialIslamicDay,
  getUpcomingSpecialDays,
} from '../utils/islamicDates';
import { getTranslations } from '../utils/i18n';

interface PrayerTrackerProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  record: DailyRecord;
  allRecords: Record<string, DailyRecord>;
  language: AppLanguage;
  prayerLocation: PrayerLocationPrefs;
  onUpdateLocation: (next: PrayerLocationPrefs) => void;
  onUpdatePrayer: (dateKey: string, prayer: PrayerName, status: PrayerStatus) => void;
  onMarkAllPrayed: (dateKey: string) => void;
  onUpdateNote: (dateKey: string, note: string) => void;
}

const BANNER_IMAGE_PATH = '/src/assets/images/courtyard_arch_sunlight_1796233945221.jpg';

const STATUS_CYCLE: Record<PrayerStatus, PrayerStatus> = {
  pending: 'prayed',
  prayed: 'missed',
  missed: 'qada',
  qada: 'pending',
};

export const PrayerTracker: React.FC<PrayerTrackerProps> = ({
  selectedDate,
  onSelectDate,
  record,
  allRecords,
  language,
  prayerLocation,
  onUpdateLocation,
  onUpdatePrayer,
  onMarkAllPrayed,
  onUpdateNote,
}) => {
  const [bannerLoadFailed, setBannerLoadFailed] = useState(false);
  const t = useMemo(() => getTranslations(language), [language]);
  const todayKey = getLocalDateKey();
  const isToday = selectedDate === todayKey;

  const completedCount = getPrayerCompletedCount(record);
  const missedCount = getPrayerMissedCount(record);
  const completionPct = Math.round((completedCount / 5) * 100);
  const todayDhikrCount = getDailyDhikrTotal(record);

  const hijriDate = useMemo(() => formatHijriDate(selectedDate, language), [selectedDate, language]);
  const gregorianDate = useMemo(
    () => formatGregorianDate(selectedDate, language),
    [selectedDate, language]
  );
  const specialDay = useMemo(
    () => getSpecialIslamicDay(selectedDate, language),
    [selectedDate, language]
  );
  const upcomingSpecialDays = useMemo(
    () => getUpcomingSpecialDays(todayKey, 6, language),
    [todayKey, language]
  );

  // 7-day interactive scroller anchored around today (last 6 days + today)
  const dateRibbon = useMemo(() => {
    const days: {
      key: string;
      weekday: string;
      dayNum: string;
      completed: number;
      missed: number;
      specialTitle?: string;
    }[] = [];
    const locale = language === 'ur' ? 'ur-PK' : 'en-US';
    for (let i = -6; i <= 0; i++) {
      const key = shiftDateKey(todayKey, i);
      const d = parseDateKey(key);
      const rec = allRecords[key];
      const sp = getSpecialIslamicDay(key, language);
      days.push({
        key,
        weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(d),
        dayNum: String(d.getDate()),
        completed: getPrayerCompletedCount(rec),
        missed: getPrayerMissedCount(rec),
        specialTitle: sp?.title,
      });
    }
    return days;
  }, [todayKey, allRecords, language]);

  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference - (completedCount / 5) * ringCircumference;

  return (
    <div className="space-y-6">
      {/* Top Serene Architectural Banner & Daily Summary */}
      <section className="relative overflow-hidden rounded-3xl border border-[#D8D3C4] dark:border-emerald-900/70 bg-emerald-950 text-white card-elevated">
        {!bannerLoadFailed ? (
          <img
            src={BANNER_IMAGE_PATH}
            alt="Sunlit traditional mosque courtyard with carved limestone arches"
            referrerPolicy="no-referrer"
            onError={() => setBannerLoadFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-emerald-900 to-stone-900" />
        )}
        <div
          className="absolute inset-0 hero-theme-wash"
          aria-hidden="true"
        />
        <div
          className="absolute inset-3 rounded-2xl border border-amber-200/25 pointer-events-none"
          aria-hidden="true"
        />
        <CornerFiligree className="absolute top-3 left-3 w-8 h-8 text-amber-300/70 pointer-events-none" />
        <CornerFiligree className="absolute top-3 right-3 w-8 h-8 text-amber-300/70 rotate-90 pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-5 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-semibold text-amber-200 hero-title-shadow">
              <span>
                {isToday
                  ? t.todaysPrayerDiary
                  : selectedDate > todayKey
                  ? t.upcomingSpecialDate
                  : t.historicalDiaryEntry}
              </span>
              {hijriDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{hijriDate}</span>
                </>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#FFFDF7] text-balance hero-title-shadow">
              {gregorianDate}
            </h1>
            {specialDay && (
              <div className="mt-2 rounded-2xl bg-amber-950/60 border border-amber-300/40 px-4 py-2.5 backdrop-blur-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-amber-200 text-xs sm:text-sm font-bold">
                    <MoonStar className="w-4 h-4 shrink-0 text-amber-300" />
                    <span>{specialDay.title}</span>
                  </div>
                  {specialDay.arabicTitle && (
                    <span
                      lang="ar"
                      dir="rtl"
                      className="font-arabic text-lg font-bold text-amber-200"
                    >
                      {specialDay.arabicTitle}
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-stone-100/95 mt-1 leading-relaxed">
                  {specialDay.subtitle}
                </p>
              </div>
            )}
          </div>

          {/* Daily Completion Ring + Quick Summary */}
          <div className="flex items-center gap-4 self-start lg:self-auto rounded-2xl bg-[#071510]/70 backdrop-blur-md border border-amber-200/30 px-4 py-3.5 shadow-lg">
            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke={missedCount > 0 && completedCount < 5 ? '#FBBF24' : '#34D399'}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <span dir="ltr" className="absolute font-mono-tabular text-sm font-bold text-white">
                {completedCount}/5
              </span>
            </div>
            <div className="min-w-[136px]">
              <div className="text-xs font-semibold text-amber-100/90">{t.dailyCompletion}</div>
              <div dir="ltr" className="font-mono-tabular text-2xl font-bold text-white">
                {completionPct}%
              </div>
              <div className="text-xs font-semibold text-stone-100 mt-0.5 flex items-center gap-1.5">
                {missedCount > 0 ? (
                  <span className="text-rose-300 font-bold">
                    {missedCount} {t.missedLabelShort}
                  </span>
                ) : completedCount === 5 ? (
                  <span className="text-emerald-300 font-bold">{t.all5Fulfilled}</span>
                ) : (
                  <span>
                    {5 - completedCount - missedCount} {t.remaining}
                  </span>
                )}
              </div>
              {todayDhikrCount > 0 && (
                <div className="text-[11px] text-amber-200/90 mt-1 font-mono-tabular">
                  {t.mobileTasbih}: {todayDhikrCount.toLocaleString()}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Live Astronomical Prayer Times & Qibla Compass */}
      <PrayerTimesQiblaCard
        selectedDate={selectedDate}
        language={language}
        location={prayerLocation}
        onUpdateLocation={onUpdateLocation}
      />

      {/* Main Responsive 2-Column Workspace on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Primary Column: Date Ribbon + 5 Daily Prayers */}
        <div className="lg:col-span-8 space-y-5">
          {/* Date Scroller & Calendar Jump */}
          <div className="rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-4 sm:p-5 card-elevated">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h2 className="font-display text-lg font-bold text-emerald-950 dark:text-amber-50">
                {t.selectDiaryDate}
              </h2>
              <div className="flex items-center gap-2">
                {!isToday && (
                  <button
                    type="button"
                    onClick={() => onSelectDate(todayKey)}
                    className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60 transition-colors whitespace-nowrap shrink-0"
                  >
                    {t.jumpToToday}
                  </button>
                )}
                <DatePickerButton
                  selectedDate={selectedDate}
                  onSelectDate={onSelectDate}
                  allRecords={allRecords}
                  label={t.anyDate}
                  language={language}
                />
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {dateRibbon.map((day) => {
                const active = day.key === selectedDate;
                const allDone = day.completed === 5;
                const hasMissed = day.missed > 0;
                return (
                  <button
                    key={day.key}
                    type="button"
                    onClick={() => onSelectDate(day.key)}
                    title={day.specialTitle ?? day.key}
                    className={`relative min-h-[62px] flex flex-col items-center justify-center rounded-xl py-2 px-1 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                      active
                        ? 'bg-gradient-to-br from-emerald-800 to-emerald-950 text-white dark:from-emerald-700 dark:to-emerald-900 border border-amber-300/45 shadow-md'
                        : 'bg-[#F5F3EC] dark:bg-[#0B1411] text-stone-700 dark:text-stone-300 hover:bg-[#ECE8DC] dark:hover:bg-emerald-950/50 border border-[#DFDCD2] dark:border-[#1B2D27]'
                    }`}
                  >
                    {day.specialTitle && (
                      <MoonStar
                        className={`absolute top-1.5 right-1.5 w-2.5 h-2.5 ${
                          active ? 'text-amber-300' : 'text-amber-600 dark:text-amber-400'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`text-[11px] font-semibold truncate max-w-full px-0.5 ${
                        active ? 'text-amber-200' : 'text-stone-600 dark:text-stone-300'
                      }`}
                    >
                      {language === 'en' ? day.weekday.slice(0, 2) : day.weekday}
                    </span>
                    <span dir="ltr" className="font-mono-tabular text-base font-bold mt-0.5">
                      {day.dayNum}
                    </span>
                    <span
                      dir="ltr"
                      className={`mt-1 text-[10px] font-mono-tabular font-semibold ${
                        active
                          ? 'text-emerald-200'
                          : hasMissed
                          ? 'text-rose-700 dark:text-rose-400 font-bold'
                          : allDone
                          ? 'text-emerald-800 dark:text-emerald-400 font-bold'
                          : 'text-stone-500 dark:text-stone-400'
                      }`}
                    >
                      {day.completed}/5
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5 Obligatory Prayers List */}
          <div className="rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] overflow-hidden card-elevated">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#ECEAE2] dark:border-[#1B2D27] bg-gradient-to-r from-[#F9F7F1] to-[#FCFBF8] dark:from-[#0C1713] dark:to-[#0F1A17]">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-emerald-950 dark:text-amber-50">
                  {t.fiveObligatoryPrayers}
                </h2>
                <p className="text-xs font-medium text-stone-600 dark:text-stone-300 mt-0.5">
                  {t.prayerInstruction}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onMarkAllPrayed(selectedDate)}
                disabled={completedCount === 5}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-800 to-emerald-900 text-white border border-amber-400/30 hover:from-emerald-900 hover:to-emerald-950 disabled:opacity-45 disabled:cursor-not-allowed dark:from-emerald-700 dark:to-emerald-800 dark:hover:from-emerald-600 dark:hover:to-emerald-700 shadow-xs transition-all whitespace-nowrap shrink-0"
              >
                <CheckCheck className="w-4 h-4 text-amber-200" />
                <span>{t.markAllPrayed}</span>
              </button>
            </div>

            <div className="divide-y divide-stone-100 dark:divide-emerald-950/50">
              {PRAYERS_META.map((prayer) => {
                const entry = record.prayers[prayer.id];
                const status = entry?.status ?? 'pending';

                const isPrayed = status === 'prayed';
                const isMissed = status === 'missed';
                const isQada = status === 'qada';

                return (
                  <div
                    key={prayer.id}
                    className={`p-4 sm:px-5 sm:py-4 transition-colors ${
                      isMissed
                        ? 'bg-rose-50/60 dark:bg-rose-950/20'
                        : isPrayed
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/20'
                        : isQada
                        ? 'bg-amber-50/40 dark:bg-amber-950/15'
                        : ''
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdatePrayer(selectedDate, prayer.id, STATUS_CYCLE[status])
                        }
                        className="flex items-center gap-3.5 text-start min-h-[48px] flex-1 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 rounded-xl"
                      >
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
                            isPrayed
                              ? 'bg-emerald-800 border-emerald-800 text-white dark:bg-emerald-600 dark:border-emerald-600'
                              : isMissed
                              ? 'bg-rose-600 border-rose-600 text-white dark:bg-rose-700 dark:border-rose-700'
                              : isQada
                              ? 'bg-amber-700 border-amber-700 text-white dark:bg-amber-600 dark:border-amber-600'
                              : 'bg-stone-100 border-stone-300 text-stone-500 group-hover:border-emerald-700 dark:bg-[#0E1714] dark:border-emerald-900 dark:text-stone-400'
                          }`}
                        >
                          {isPrayed && <Check className="w-5 h-5" strokeWidth={2.5} />}
                          {isMissed && <AlertTriangle className="w-5 h-5" />}
                          {isQada && <RotateCcw className="w-4 h-4" />}
                          {status === 'pending' && <Clock className="w-4 h-4" />}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline gap-2.5">
                            <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-stone-950 dark:text-white">
                              {t.prayerNames[prayer.id]}
                            </span>
                            {language === 'en' && (
                              <span
                                lang="ar"
                                dir="rtl"
                                className="font-arabic text-lg sm:text-xl font-bold text-emerald-900 dark:text-amber-300"
                              >
                                {prayer.arabic}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-stone-600 dark:text-stone-300 mt-0.5">
                            <span>{t.prayerWindows[prayer.id]}</span>
                            <span aria-hidden="true">·</span>
                            <span>{t.prayerRakahs[prayer.id]}</span>
                            {isMissed && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-bold text-rose-700 dark:text-rose-400">
                                  {t.missedNeedsQada}
                                </span>
                              </>
                            )}
                            {isQada && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-bold text-amber-800 dark:text-amber-300">
                                  {t.madeUpQada}
                                </span>
                              </>
                            )}
                            {isPrayed && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-bold text-emerald-800 dark:text-emerald-400">
                                  {t.completedLabel}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </button>

                      {/* Explicit Tactile Status Segmented Controls */}
                      <div
                        className="grid grid-cols-3 sm:flex items-center gap-1.5 bg-stone-100/90 dark:bg-[#0B1210] p-1 rounded-xl border border-stone-200/70 dark:border-emerald-950/60 shrink-0"
                        role="group"
                        aria-label={t.prayerNames[prayer.id]}
                      >
                        <button
                          type="button"
                          onClick={() => onUpdatePrayer(selectedDate, prayer.id, 'prayed')}
                          className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                            isPrayed
                              ? 'bg-emerald-800 text-white dark:bg-emerald-600 shadow-xs'
                              : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
                          }`}
                        >
                          {t.statusPrayed}
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdatePrayer(selectedDate, prayer.id, 'missed')}
                          className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                            isMissed
                              ? 'bg-rose-600 text-white dark:bg-rose-700 shadow-xs'
                              : 'text-stone-600 hover:text-rose-700 dark:text-stone-300 dark:hover:text-rose-300'
                          }`}
                        >
                          {t.statusMissed}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdatePrayer(
                              selectedDate,
                              prayer.id,
                              isMissed ? 'qada' : isQada ? 'pending' : 'pending'
                            )
                          }
                          className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                            isQada
                              ? 'bg-amber-700 text-white dark:bg-amber-600 shadow-xs'
                              : status === 'pending'
                              ? 'bg-white text-stone-900 dark:bg-[#192622] dark:text-stone-100 shadow-xs'
                              : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
                          }`}
                        >
                          {isMissed || isQada ? t.statusQada : t.statusPending}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right/Secondary Column */}
        <aside className="lg:col-span-4 space-y-5">
          {missedCount > 0 && (
            <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/80 dark:bg-rose-950/25 p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-rose-900 dark:text-rose-200">
                    {t.missedPrayersAlertTitle(missedCount)}
                  </h3>
                  <p className="text-xs text-rose-800/85 dark:text-rose-300/85 mt-1 leading-relaxed">
                    {t.missedPrayersAlertDesc}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Daily Spiritual Reflection */}
          <div className="rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-5 space-y-3 card-elevated">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-800 dark:text-emerald-400" />
                <h3 className="font-display text-lg font-bold text-emerald-950 dark:text-amber-50">
                  {t.dailyReflectionTitle}
                </h3>
              </div>
              <RubElHizbIcon className="w-4 h-4 text-amber-700/70 dark:text-amber-400/60" />
            </div>
            <GeometricDivider />
            <p className="text-xs font-medium text-stone-600 dark:text-stone-300">
              {t.dailyReflectionDesc(isToday ? t.todayWord : selectedDate)}
            </p>
            <textarea
              value={record.note ?? ''}
              onChange={(e) => onUpdateNote(selectedDate, e.target.value)}
              rows={5}
              placeholder={t.reflectionPlaceholder}
              className="w-full rounded-xl border border-[#E4E2DA] dark:border-[#1B2D27] bg-[#F5F4EF] dark:bg-[#08100E] px-3.5 py-2.5 text-sm font-medium text-stone-900 dark:text-stone-100 placeholder:text-stone-500 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/15 transition-colors resize-y"
            />
            <div className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
              {t.savedAutoNote}
            </div>
          </div>

          {/* Upcoming Special Islamic Days */}
          {upcomingSpecialDays.length > 0 && (
            <div className="rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-5 space-y-3 card-elevated">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MoonStar className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  <h3 className="font-display text-lg font-bold text-emerald-950 dark:text-amber-50">
                    {t.upcomingSacredDays}
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                  {t.hijriCalendar}
                </span>
              </div>
              <GeometricDivider />
              <div className="divide-y divide-[#ECEAE2] dark:divide-[#1B2D27]">
                {upcomingSpecialDays.map((item) => (
                  <button
                    key={item.dateKey}
                    type="button"
                    onClick={() => onSelectDate(item.dateKey)}
                    className="w-full py-2.5 text-start flex items-start justify-between gap-3 hover:bg-stone-50/70 dark:hover:bg-[#0B1210] rounded-lg px-1.5 -mx-1.5 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-stone-950 dark:text-stone-100 truncate">
                        {item.special.title}
                      </div>
                      <div className="text-[11px] font-medium text-stone-600 dark:text-stone-300 font-mono-tabular mt-0.5">
                        {item.gregorianShort} · {item.hijriLabel}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-[11px] font-bold text-amber-800 dark:text-amber-300 shrink-0 mt-0.5">
                      {item.daysUntil === 0
                        ? t.todayBtn
                        : item.daysUntil === 1
                        ? t.tomorrow
                        : t.inDays(item.daysUntil)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Status Legend Guide */}
          <div className="rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-5 space-y-3 card-elevated">
            <h3 className="font-display text-base font-bold text-emerald-950 dark:text-amber-50">
              {t.diaryStatusKey}
            </h3>
            <dl className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
                  <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>{t.statusPrayed}</span>
                </dt>
                <dd className="text-stone-500 dark:text-stone-400">{t.completedOnTime}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-medium">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{t.statusMissed}</span>
                </dt>
                <dd className="text-stone-500 dark:text-stone-400">{t.needsQadaMakeup}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-medium">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.statusQada}</span>
                </dt>
                <dd className="text-stone-500 dark:text-stone-400">{t.madeUpLater}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-stone-500 dark:text-stone-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{t.statusPending}</span>
                </dt>
                <dd className="text-stone-500 dark:text-stone-400">{t.notYetLogged}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
};
