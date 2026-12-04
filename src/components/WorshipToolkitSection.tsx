import React, { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Calculator,
  Check,
  CheckCircle2,
  Moon,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  AppLanguage,
  DailyRecord,
  PRAYERS_META,
  PrayerName,
  QadaUmriState,
  QuranKhatamState,
} from '../types/companion';
import { MASNOON_AZKAR } from '../utils/azkarData';
import { getTranslations } from '../utils/i18n';
import { playTasbihTapSound, triggerHaptic } from '../utils/sound';
import { CornerFiligree, GeometricDivider } from './GeometricMotif';

export type ToolkitSubTab = 'qada' | 'azkar' | 'quran';

interface WorshipToolkitSectionProps {
  selectedDate: string;
  record: DailyRecord;
  qadaUmri: QadaUmriState;
  quranKhatam: QuranKhatamState;
  language: AppLanguage;
  soundEnabled: boolean;
  activeSubTab?: ToolkitSubTab;
  onChangeSubTab?: (tab: ToolkitSubTab) => void;
  onSetQadaTargets: (targets: Record<PrayerName, number>) => void;
  onAdjustQadaCompleted: (prayer: PrayerName, delta: number) => void;
  onLogFullDayQada: () => void;
  onResetQadaUmri: () => void;
  onUpdateAzkarCount: (dateKey: string, azkarId: string, count: number) => void;
  onResetDayAzkar: (dateKey: string) => void;
  onToggleJuz: (juzNumber: number) => void;
  onStartNewKhatam: () => void;
  onSetQuranPages: (dateKey: string, pages: number) => void;
}

const TOOLKIT_BANNER_PATH = '/src/assets/images/quran_manuscript_lectern_1796267384518.jpg';

export const WorshipToolkitSection: React.FC<WorshipToolkitSectionProps> = ({
  selectedDate,
  record,
  qadaUmri,
  quranKhatam,
  language,
  soundEnabled,
  activeSubTab,
  onChangeSubTab,
  onSetQadaTargets,
  onAdjustQadaCompleted,
  onLogFullDayQada,
  onResetQadaUmri,
  onUpdateAzkarCount,
  onResetDayAzkar,
  onToggleJuz,
  onStartNewKhatam,
  onSetQuranPages,
}) => {
  const [internalSubTab, setInternalSubTab] = useState<ToolkitSubTab>('qada');
  const [bannerFailed, setBannerFailed] = useState(false);
  const subTab = activeSubTab ?? internalSubTab;
  const setSubTab = (tab: ToolkitSubTab) => {
    setInternalSubTab(tab);
    onChangeSubTab?.(tab);
  };
  const [yearsInput, setYearsInput] = useState('1');
  const [monthsInput, setMonthsInput] = useState('0');
  const [azkarPeriod, setAzkarPeriod] = useState<'morning' | 'evening'>('morning');
  const t = useMemo(() => getTranslations(language), [language]);

  // Qada-e-Umri totals
  const qadaSummary = useMemo(() => {
    let totalTarget = 0;
    let totalCompleted = 0;
    for (const p of PRAYERS_META) {
      totalTarget += qadaUmri.targets[p.id] || 0;
      totalCompleted += Math.min(qadaUmri.targets[p.id] || 0, qadaUmri.completed[p.id] || 0);
    }
    const remaining = Math.max(0, totalTarget - totalCompleted);
    const pct = totalTarget > 0 ? Math.round((totalCompleted / totalTarget) * 100) : 0;
    return { totalTarget, totalCompleted, remaining, pct };
  }, [qadaUmri]);

  const handleCalculateQada = (e: React.FormEvent) => {
    e.preventDefault();
    const yrs = Math.max(0, Number.parseFloat(yearsInput) || 0);
    const mos = Math.max(0, Number.parseFloat(monthsInput) || 0);
    const daysCount = Math.round(yrs * 365 + mos * 30);
    onSetQadaTargets({
      fajr: daysCount,
      dhuhr: daysCount,
      asr: daysCount,
      maghrib: daysCount,
      isha: daysCount,
    });
  };

  // Filtered Masnoon Azkar
  const visibleAzkar = useMemo(
    () => MASNOON_AZKAR.filter((item) => item.period === 'both' || item.period === azkarPeriod),
    [azkarPeriod]
  );

  const azkarDoneCount = useMemo(
    () =>
      visibleAzkar.filter((item) => (record.azkar?.[item.id] || 0) >= item.targetCount).length,
    [visibleAzkar, record.azkar]
  );

  // Quran progress
  const completedJuzCount = quranKhatam.completedJuz.length;
  const quranPct = Math.round((completedJuzCount / 30) * 100);
  const dailyPages = record.quranPages || 0;

  return (
    <div className="space-y-6">
      {/* Sanctuary Manuscript Hero + Sub-Tabs */}
      <section className="relative overflow-hidden rounded-3xl border border-[#D8D3C4] dark:border-emerald-900/70 bg-emerald-950 text-white card-elevated">
        {!bannerFailed ? (
          <img
            src={TOOLKIT_BANNER_PATH}
            alt="Classical illuminated Islamic manuscript resting on carved wooden lectern"
            referrerPolicy="no-referrer"
            onError={() => setBannerFailed(true)}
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
          className="absolute inset-3 rounded-2xl border border-amber-200/20 pointer-events-none"
          aria-hidden="true"
        />
        <CornerFiligree className="absolute top-3 left-3 w-8 h-8 text-amber-300/65 pointer-events-none" />
        <CornerFiligree className="absolute top-3 right-3 w-8 h-8 text-amber-300/65 rotate-90 pointer-events-none" />

        <div className="relative z-10 p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-200 mb-1 hero-title-shadow">
                <span>{t.menuQuranJuzLabel}:</span>
                <span dir="ltr" className="font-mono-tabular font-bold">
                  {completedJuzCount}/30
                </span>
                <span aria-hidden="true">·</span>
                <span>{t.qadaRemaining}:</span>
                <span dir="ltr" className="font-mono-tabular font-bold">
                  {qadaSummary.remaining.toLocaleString()}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#FFFDF7] text-balance hero-title-shadow">
                {t.toolkitPageTitle}
              </h1>
              <p className="text-xs sm:text-sm font-medium text-stone-100/95 mt-1 max-w-2xl">
                {t.toolkitPageSubtitle}
              </p>
            </div>
            <span dir="ltr" className="font-mono-tabular text-xs font-bold text-amber-200 shrink-0">
              {selectedDate}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 bg-black/40 backdrop-blur-md p-1.5 rounded-2xl border border-white/15">
            <button
              type="button"
              onClick={() => setSubTab('qada')}
              className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                subTab === 'qada'
                  ? 'bg-gradient-to-b from-emerald-700 to-emerald-800 text-white border border-amber-300/35 shadow-sm'
                  : 'text-stone-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Calculator className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.tabQadaUmri}</span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('azkar')}
              className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                subTab === 'azkar'
                  ? 'bg-gradient-to-b from-emerald-700 to-emerald-800 text-white border border-amber-300/35 shadow-sm'
                  : 'text-stone-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.tabMasnoonAzkar}</span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('quran')}
              className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                subTab === 'quran'
                  ? 'bg-gradient-to-b from-emerald-700 to-emerald-800 text-white border border-amber-300/35 shadow-sm'
                  : 'text-stone-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.tabQuranKhatam}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 1. QADA-E-UMRI CALCULATOR & TRACKER */}
      {subTab === 'qada' && (
        <section className="relative overflow-hidden rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-5 sm:p-6 space-y-5 card-elevated">
          <CornerFiligree className="absolute top-2 right-2 w-7 h-7 text-amber-700/35 rotate-90 pointer-events-none" />

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-emerald-950 dark:text-amber-50">
                {t.qadaUmriTitle}
              </h2>
              <p className="text-xs font-medium text-stone-600 dark:text-stone-300 mt-1">{t.qadaUmriDesc}</p>
            </div>
            <div className="flex items-center gap-2">
              {qadaSummary.totalTarget > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (soundEnabled) playTasbihTapSound(true);
                      triggerHaptic(15);
                      onLogFullDayQada();
                    }}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-emerald-700 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    {t.logFullDayQada}
                  </button>
                  <button
                    type="button"
                    onClick={onResetQadaUmri}
                    className="min-h-[40px] px-3 py-2 rounded-xl border border-stone-200 dark:border-emerald-900/60 text-xs font-medium text-stone-600 dark:text-stone-300 hover:text-rose-700 transition-colors"
                  >
                    {t.resetQadaBtn}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Calculator Form */}
          <form
            onSubmit={handleCalculateQada}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl bg-stone-50/80 dark:bg-[#0B1210] border border-stone-200/80 dark:border-emerald-950/60 p-4 items-end"
          >
            <label className="block">
              <span className="text-xs font-medium text-stone-600 dark:text-stone-300 block mb-1">
                {t.yearsMissed}
              </span>
              <input
                type="number"
                min={0}
                max={80}
                step="0.5"
                dir="ltr"
                value={yearsInput}
                onChange={(e) => setYearsInput(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-white dark:bg-[#0F1A17] font-mono-tabular text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-stone-600 dark:text-stone-300 block mb-1">
                {t.monthsMissed}
              </span>
              <input
                type="number"
                min={0}
                max={11}
                dir="ltr"
                value={monthsInput}
                onChange={(e) => setMonthsInput(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-white dark:bg-[#0F1A17] font-mono-tabular text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
              />
            </label>

            <button
              type="submit"
              className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-700 text-white hover:bg-amber-800 dark:bg-amber-600 text-xs font-semibold transition-colors"
            >
              {t.applyToCalculator}
            </button>
          </form>

          {/* Overall Progress Strip */}
          {qadaSummary.totalTarget > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular">
                <span className="text-emerald-800 dark:text-emerald-400 font-semibold">
                  {t.qadaCompleted}: {qadaSummary.totalCompleted.toLocaleString()} /{' '}
                  {qadaSummary.totalTarget.toLocaleString()} ({qadaSummary.pct}%)
                </span>
                <span className="text-amber-800 dark:text-amber-300 font-semibold">
                  {t.qadaRemaining}: {qadaSummary.remaining.toLocaleString()}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-stone-200/80 dark:bg-[#0B1210] overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-800 dark:bg-emerald-500 transition-all duration-300"
                  style={{ width: `${qadaSummary.pct}%` }}
                />
              </div>
            </div>
          )}

          {/* Per-Prayer Qada Counters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {PRAYERS_META.map((prayer) => {
              const target = qadaUmri.targets[prayer.id] || 0;
              const done = qadaUmri.completed[prayer.id] || 0;
              const rem = Math.max(0, target - done);
              const pct = target > 0 ? Math.min(100, Math.round((done / target) * 100)) : 0;

              return (
                <div
                  key={prayer.id}
                  className="rounded-2xl border border-stone-200/80 dark:border-emerald-950/60 bg-stone-50/70 dark:bg-[#0B1210] p-4 space-y-3"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-display text-base font-bold text-stone-950 dark:text-white">
                      {t.prayerNames[prayer.id]}
                    </span>
                    <span dir="ltr" className="font-mono-tabular text-xs font-bold text-stone-600 dark:text-stone-300">
                      {pct}%
                    </span>
                  </div>

                  <div>
                    <div className="text-[11px] font-semibold text-stone-600 dark:text-stone-300">
                      {t.qadaRemaining}
                    </div>
                    <div
                      dir="ltr"
                      className="font-mono-tabular text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-white"
                    >
                      {rem.toLocaleString()}
                    </div>
                    <div className="text-[11px] font-mono-tabular font-semibold text-stone-600 dark:text-stone-300">
                      {t.qadaCompleted}: {done.toLocaleString()} / {target.toLocaleString()}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (soundEnabled) playTasbihTapSound(false);
                        triggerHaptic(8);
                        onAdjustQadaCompleted(prayer.id, 1);
                      }}
                      disabled={target === 0 || rem === 0}
                      className="flex-1 min-h-[38px] rounded-xl bg-emerald-800 text-white hover:bg-emerald-900 disabled:opacity-40 dark:bg-emerald-700 text-xs font-semibold transition-colors"
                    >
                      {t.logOneQada}
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustQadaCompleted(prayer.id, -1)}
                      disabled={done <= 0}
                      className="min-h-[38px] px-2.5 rounded-xl border border-stone-200 dark:border-emerald-900/60 text-xs font-medium text-stone-600 dark:text-stone-300 disabled:opacity-40"
                    >
                      {t.undoOneQada}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. MASNOON MORNING & EVENING AZKAR */}
      {subTab === 'azkar' && (
        <section className="rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-5 sm:p-6 space-y-5 card-elevated">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-emerald-950 dark:text-amber-50">
                {t.masnoonAzkarTitle}
              </h2>
              <p className="text-xs font-medium text-stone-600 dark:text-stone-300 mt-0.5">
                {t.masnoonAzkarDesc}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-stone-100 dark:bg-[#0B1210] p-1 rounded-xl border border-stone-200/70 dark:border-emerald-950/60">
                <button
                  type="button"
                  onClick={() => setAzkarPeriod('morning')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                    azkarPeriod === 'morning'
                      ? 'bg-amber-700 text-white dark:bg-amber-600'
                      : 'text-stone-700 dark:text-stone-200'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>{t.morningAzkar}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAzkarPeriod('evening')}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                    azkarPeriod === 'evening'
                      ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                      : 'text-stone-700 dark:text-stone-200'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>{t.eveningAzkar}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onResetDayAzkar(selectedDate)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-stone-200 dark:border-emerald-900/60 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:text-rose-700 inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.resetTodayAzkar}</span>
              </button>
            </div>
          </div>

          <div className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
            {t.azkarCompletedSummary(azkarDoneCount, visibleAzkar.length)}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {visibleAzkar.map((item) => {
              const count = record.azkar?.[item.id] || 0;
              const isDone = count >= item.targetCount;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 space-y-3 transition-colors ${
                    isDone
                      ? 'bg-emerald-50/70 border-emerald-300/80 dark:bg-emerald-950/30 dark:border-emerald-800/70'
                      : 'bg-stone-50/80 border-stone-200/80 dark:bg-[#0B1210] dark:border-emerald-950/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-stone-950 dark:text-white">
                        {language === 'ur' ? item.titleUr : item.titleEn}
                      </h3>
                      <p className="text-xs font-medium text-stone-600 dark:text-stone-300 mt-0.5">
                        {language === 'ur' ? item.meaningUr : item.meaningEn}
                      </p>
                    </div>
                    <span
                      dir="ltr"
                      className={`font-mono-tabular text-xs font-bold px-2 py-1 rounded-lg shrink-0 ${
                        isDone
                          ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                          : 'bg-white dark:bg-[#0F1A17] text-stone-800 dark:text-stone-100 border border-stone-200 dark:border-emerald-900/60'
                      }`}
                    >
                      {count}/{item.targetCount}
                    </span>
                  </div>

                  <p
                    lang="ar"
                    dir="rtl"
                    className="font-arabic text-2xl font-bold text-emerald-950 dark:text-amber-200 leading-loose"
                  >
                    {item.arabic}
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const next = isDone ? 0 : count + 1;
                        if (soundEnabled) playTasbihTapSound(next === item.targetCount);
                        triggerHaptic(next === item.targetCount ? 16 : 8);
                        onUpdateAzkarCount(selectedDate, item.id, next);
                      }}
                      className={`flex-1 min-h-[40px] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                        isDone
                          ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                          : 'bg-white border border-stone-200 text-stone-800 hover:border-emerald-700 dark:bg-[#0F1A17] dark:border-emerald-900/60 dark:text-stone-100'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{t.completedLabel}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>+1</span>
                        </>
                      )}
                    </button>

                    {!isDone && item.targetCount > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          if (soundEnabled) playTasbihTapSound(true);
                          triggerHaptic(16);
                          onUpdateAzkarCount(selectedDate, item.id, item.targetCount);
                        }}
                        className="min-h-[40px] px-3 rounded-xl bg-amber-700 text-white hover:bg-amber-800 dark:bg-amber-600 text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5 inline me-1" />
                        {item.targetCount}x
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. QURAN KHATAM (30 JUZ) & DAILY PAGES TRACKER */}
      {subTab === 'quran' && (
        <section className="rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-5 sm:p-6 space-y-5 card-elevated">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-emerald-950 dark:text-amber-50">
                {t.quranTrackerTitle}
              </h2>
              <p className="text-xs font-medium text-stone-600 dark:text-stone-300 mt-0.5">
                {t.quranTrackerDesc}
              </p>
            </div>
            <div className="text-end">
              <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                {t.khatamsCompletedLabel(quranKhatam.khatamCount)}
              </div>
              <div dir="ltr" className="font-mono-tabular text-lg font-bold text-emerald-900 dark:text-emerald-400">
                {completedJuzCount}/30 ({quranPct}%)
              </div>
            </div>
          </div>

          {/* Daily Pages Counter */}
          <div className="rounded-2xl border border-stone-200/80 dark:border-emerald-950/60 bg-stone-50/80 dark:bg-[#0B1210] p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-stone-800 dark:text-stone-100">
                {t.dailyPagesLabel}
              </div>
              <div dir="ltr" className="font-mono-tabular text-3xl font-bold text-emerald-900 dark:text-emerald-400 mt-0.5">
                {dailyPages}
              </div>
            </div>
            <div className="flex items-center gap-2" dir="ltr">
              <button
                type="button"
                onClick={() => onSetQuranPages(selectedDate, Math.max(0, dailyPages - 1))}
                disabled={dailyPages <= 0}
                className="min-h-[40px] px-3 rounded-xl border border-stone-200 dark:border-emerald-900/60 text-xs font-semibold text-stone-700 dark:text-stone-200 disabled:opacity-40"
              >
                -1
              </button>
              {[1, 2, 4, 10].map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => {
                    if (soundEnabled) playTasbihTapSound(false);
                    onSetQuranPages(selectedDate, dailyPages + step);
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-emerald-700 text-xs font-semibold transition-colors"
                >
                  +{step}
                </button>
              ))}
            </div>
          </div>

          <GeometricDivider />

          {/* 30 Juz Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5" dir="ltr">
            {Array.from({ length: 30 }, (_, idx) => idx + 1).map((juz) => {
              const done = quranKhatam.completedJuz.includes(juz);
              return (
                <button
                  key={juz}
                  type="button"
                  onClick={() => {
                    if (soundEnabled) playTasbihTapSound(!done);
                    triggerHaptic(!done ? 12 : 6);
                    onToggleJuz(juz);
                  }}
                  aria-pressed={done}
                  className={`min-h-[54px] rounded-xl border p-2.5 flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
                    done
                      ? 'bg-emerald-800 border-emerald-800 text-white dark:bg-emerald-700 dark:border-emerald-600 shadow-xs'
                      : 'bg-stone-50 border-stone-200/80 text-stone-700 hover:border-emerald-700/50 dark:bg-[#0B1210] dark:border-emerald-950/70 dark:text-stone-200'
                  }`}
                >
                  <span className="font-mono-tabular text-xs font-semibold">{t.juzWord(juz)}</span>
                  {done && <Check className="w-3.5 h-3.5 text-amber-300" />}
                </button>
              );
            })}
          </div>

          {completedJuzCount === 30 && (
            <button
              type="button"
              onClick={onStartNewKhatam}
              className="w-full min-h-[46px] rounded-xl bg-amber-700 text-white hover:bg-amber-800 dark:bg-amber-600 text-xs font-semibold transition-colors"
            >
              {t.startNewKhatam}
            </button>
          )}
        </section>
      )}
    </div>
  );
};
