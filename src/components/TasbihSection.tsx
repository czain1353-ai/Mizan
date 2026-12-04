import React, { useMemo, useState } from 'react';
import {
  Check,
  Hash,
  Plus,
  RotateCcw,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AppLanguage,
  CustomDhikrItem,
  DHIKR_META,
  DailyRecord,
  DhikrType,
  MILESTONE_NUMBERS,
} from '../types/companion';
import { getDailyDhikrTotal, getLocalDateKey } from '../utils/storage';
import { playTasbihTapSound, triggerHaptic } from '../utils/sound';
import {
  AstrolabeDialTicks,
  CornerFiligree,
  GeometricDivider,
  RubElHizbIcon,
} from './GeometricMotif';
import { DatePickerButton } from './DatePickerButton';
import { getSpecialIslamicDay } from '../utils/islamicDates';
import { getTranslations } from '../utils/i18n';
import { WAZIFA_PRESETS } from '../utils/azkarData';

interface TasbihSectionProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  record: DailyRecord;
  allRecords: Record<string, DailyRecord>;
  customDhikr: CustomDhikrItem[];
  language: AppLanguage;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSetDhikrCount: (dateKey: string, dhikr: DhikrType, count: number) => void;
  onSetCustomDhikrCount: (dateKey: string, customId: string, count: number) => void;
  onAddCustomDhikr: (item: Omit<CustomDhikrItem, 'id'>) => void;
  onDeleteCustomDhikr: (customId: string) => void;
}

type GridRange =
  | 'all'
  | '1-100'
  | '101-200'
  | '201-300'
  | '301-400'
  | '401-500'
  | '501-600'
  | '601-700'
  | '701-800'
  | '801-900'
  | '901-1000';

const GRID_RANGES: { id: GridRange; label: string; start: number; end: number }[] = [
  { id: '1-100', label: '1–100', start: 1, end: 100 },
  { id: '101-200', label: '101–200', start: 101, end: 200 },
  { id: '201-300', label: '201–300', start: 201, end: 300 },
  { id: '301-400', label: '301–400', start: 301, end: 400 },
  { id: '401-500', label: '401–500', start: 401, end: 500 },
  { id: '501-600', label: '501–600', start: 501, end: 600 },
  { id: '601-700', label: '601–700', start: 601, end: 700 },
  { id: '701-800', label: '701–800', start: 701, end: 800 },
  { id: '801-900', label: '801–900', start: 801, end: 900 },
  { id: '901-1000', label: '901–1000', start: 901, end: 1000 },
  { id: 'all', label: 'All 1–1000', start: 1, end: 1000 },
];

const CORE_DHIKR_IDS = new Set<string>(['subhanallah', 'alhamdulillah', 'allahuakbar', 'durood']);
const TASBIH_BANNER_PATH = '/src/assets/images/tasbih_amber_beads_1796267383598.jpg';

export const TasbihSection: React.FC<TasbihSectionProps> = ({
  selectedDate,
  onSelectDate,
  record,
  allRecords,
  customDhikr,
  language,
  soundEnabled,
  onToggleSound,
  onSetDhikrCount,
  onSetCustomDhikrCount,
  onAddCustomDhikr,
  onDeleteCustomDhikr,
}) => {
  const [activeId, setActiveId] = useState<string>('subhanallah');
  const [bannerFailed, setBannerFailed] = useState(false);
  const [gridRange, setGridRange] = useState<GridRange>('all');
  const [jumpInput, setJumpInput] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Custom Wazifa creator state
  const [isAddingWazifa, setIsAddingWazifa] = useState(false);
  const [newName, setNewName] = useState('');
  const [newArabic, setNewArabic] = useState('');
  const [newTarget, setNewTarget] = useState('100');

  const t = useMemo(() => getTranslations(language), [language]);
  const todayKey = getLocalDateKey();
  const isToday = selectedDate === todayKey;
  const specialDay = useMemo(
    () => getSpecialIslamicDay(selectedDate, language),
    [selectedDate, language]
  );

  // Separate all-time cumulative calculation for core + custom zikr
  const cumulativeByCore = useMemo(() => {
    const totals: Record<DhikrType, number> = {
      subhanallah: 0,
      alhamdulillah: 0,
      allahuakbar: 0,
      durood: 0,
    };
    for (const rec of Object.values(allRecords)) {
      totals.subhanallah += rec.dhikr?.subhanallah || 0;
      totals.alhamdulillah += rec.dhikr?.alhamdulillah || 0;
      totals.allahuakbar += rec.dhikr?.allahuakbar || 0;
      totals.durood += rec.dhikr?.durood || 0;
    }
    return totals;
  }, [allRecords]);

  const cumulativeByCustom = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const item of customDhikr) {
      totals[item.id] = 0;
    }
    for (const rec of Object.values(allRecords)) {
      if (!rec.customDhikr) continue;
      for (const [id, val] of Object.entries(rec.customDhikr)) {
        totals[id] = (totals[id] || 0) + (val || 0);
      }
    }
    return totals;
  }, [allRecords, customDhikr]);

  const isCoreActive = CORE_DHIKR_IDS.has(activeId);
  const activeCoreMeta = isCoreActive
    ? DHIKR_META.find((d) => d.id === activeId) ?? DHIKR_META[0]
    : null;
  const activeCustomItem = !isCoreActive
    ? customDhikr.find((c) => c.id === activeId) ?? null
    : null;

  // Fallback safely if active custom item was deleted
  const effectiveActiveId = activeCoreMeta
    ? activeCoreMeta.id
    : activeCustomItem
    ? activeCustomItem.id
    : 'subhanallah';
  const effectiveIsCore = CORE_DHIKR_IDS.has(effectiveActiveId);

  const activeTitle = effectiveIsCore
    ? t.dhikrNames[effectiveActiveId as DhikrType]
    : activeCustomItem?.name ?? t.dhikrNames.subhanallah;
  const activeArabic = effectiveIsCore
    ? DHIKR_META.find((d) => d.id === effectiveActiveId)?.arabic ?? ''
    : activeCustomItem?.arabic ?? '';
  const activeMeaning = effectiveIsCore
    ? t.dhikrMeanings[effectiveActiveId as DhikrType]
    : t.customWazifaBadge;

  const currentCount = effectiveIsCore
    ? record.dhikr[effectiveActiveId as DhikrType] || 0
    : record.customDhikr?.[effectiveActiveId] || 0;
  const totalDayDhikr = getDailyDhikrTotal(record);

  const applyNewCount = (nextValue: number) => {
    const clamped = Math.max(0, Math.floor(nextValue));
    const isMilestone = MILESTONE_NUMBERS.has(clamped);
    if (soundEnabled) {
      playTasbihTapSound(isMilestone);
    }
    triggerHaptic(isMilestone ? [12, 30, 18] : 8);
    if (effectiveIsCore) {
      onSetDhikrCount(selectedDate, effectiveActiveId as DhikrType, clamped);
    } else {
      onSetCustomDhikrCount(selectedDate, effectiveActiveId, clamped);
    }
    setConfirmReset(false);
  };

  const handleGridCellClick = (num: number) => {
    if (currentCount === num) {
      applyNewCount(num - 1);
    } else {
      applyNewCount(num);
    }
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(jumpInput, 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 1000) {
      applyNewCount(parsed);
      setJumpInput('');
    }
  };

  const handleCreateWazifa = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    if (!trimmedName) return;
    const parsedTarget = Math.max(1, Math.min(10000, Number.parseInt(newTarget, 10) || 100));
    onAddCustomDhikr({
      name: trimmedName,
      arabic: newArabic.trim() || undefined,
      dailyTarget: parsedTarget,
    });
    setNewName('');
    setNewArabic('');
    setNewTarget('100');
    setIsAddingWazifa(false);
  };

  const visibleNumbers = useMemo(() => {
    const selectedRange = GRID_RANGES.find((r) => r.id === gridRange) ?? GRID_RANGES[0];
    const list: number[] = [];
    for (let i = selectedRange.start; i <= selectedRange.end; i++) {
      list.push(i);
    }
    return list;
  }, [gridRange]);

  const customTarget = activeCustomItem?.dailyTarget ?? 100;
  const targetForRing = effectiveIsCore
    ? currentCount <= 33
      ? 33
      : currentCount <= 100
      ? 100
      : 1000
    : currentCount <= customTarget
    ? customTarget
    : 1000;
  const ringProgress = Math.min(1, currentCount / Math.max(1, targetForRing));
  const ringRadius = 74;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference - ringProgress * ringCircumference;

  return (
    <div className="space-y-6">
      {/* Illuminated Tasbih Sanctuary Header Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#D8D3C4] dark:border-emerald-900/70 bg-emerald-950 text-white card-elevated">
        {!bannerFailed ? (
          <img
            src={TASBIH_BANNER_PATH}
            alt="Handcrafted emerald jade and antique brass misbahah prayer beads on travertine limestone"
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

        <div className="relative z-10 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs sm:text-sm font-semibold text-amber-200 hero-title-shadow">
              {isToday ? t.loggingForToday : t.loggingForDate(selectedDate)}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#FFFDF7] text-balance hero-title-shadow">
              {t.dailyTasbihTitle}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-stone-100/95">
              {t.combinedToday}{' '}
              <span dir="ltr" className="font-mono-tabular font-bold text-amber-200">
                {totalDayDhikr.toLocaleString()}
              </span>
            </p>
            {specialDay && (
              <p className="text-xs font-bold text-amber-300 pt-0.5">
                {specialDay.title} — {specialDay.subtitle}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isToday && (
              <button
                type="button"
                onClick={() => onSelectDate(todayKey)}
                className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium bg-white/15 text-white hover:bg-white/25 backdrop-blur-sm border border-white/20 transition-colors whitespace-nowrap"
              >
                {t.todayBtn}
              </button>
            )}
            <DatePickerButton
              selectedDate={selectedDate}
              onSelectDate={onSelectDate}
              allRecords={allRecords}
              label={selectedDate}
              language={language}
            />
            <button
              type="button"
              onClick={onToggleSound}
              className="min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/20 bg-black/35 backdrop-blur-sm text-xs font-medium text-white hover:bg-black/50 transition-colors whitespace-nowrap"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-emerald-300" />
                  <span>{t.soundOn}</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-stone-300" />
                  <span>{t.muted}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsAddingWazifa((v) => !v)}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 text-white hover:bg-amber-500 border border-amber-300/40 text-xs font-semibold transition-colors whitespace-nowrap shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addCustomWazifa.replace('+ ', '')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Dhikr Selector Strip */}
      <section className="rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-4 sm:p-5 card-elevated space-y-4">

        {/* Inline Custom Wazifa Builder */}
        {isAddingWazifa && (
          <form
            onSubmit={handleCreateWazifa}
            className="rounded-2xl border border-amber-300/70 dark:border-amber-800/50 bg-amber-50/50 dark:bg-amber-950/15 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                {t.customWazifaTitle}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-stone-500 dark:text-stone-400">
                  {t.quickPresetsLabel}:
                </span>
                {WAZIFA_PRESETS.map((preset) => (
                  <button
                    key={preset.nameEn}
                    type="button"
                    onClick={() => {
                      setNewName(language === 'ur' ? preset.nameUr : preset.nameEn);
                      setNewArabic(preset.arabic);
                      setNewTarget(String(preset.target));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#0B1210] border border-stone-200 dark:border-emerald-900/60 text-[11px] font-medium text-stone-700 dark:text-stone-200 hover:border-emerald-700 transition-colors"
                  >
                    {language === 'ur' ? preset.nameUr : preset.nameEn}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
              <label className="sm:col-span-5 block">
                <span className="text-[11px] text-stone-600 dark:text-stone-300 block mb-1">
                  {t.customWazifaName}
                </span>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Astaghfirullah"
                  className="w-full min-h-[40px] px-3 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-white dark:bg-[#0B1210] text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
                />
              </label>

              <label className="sm:col-span-4 block">
                <span className="text-[11px] text-stone-600 dark:text-stone-300 block mb-1">
                  {t.customWazifaArabic}
                </span>
                <input
                  type="text"
                  dir="rtl"
                  value={newArabic}
                  onChange={(e) => setNewArabic(e.target.value)}
                  placeholder="أَسْتَغْفِرُ اللَّهَ"
                  className="w-full min-h-[40px] px-3 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-white dark:bg-[#0B1210] text-xs font-arabic text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
                />
              </label>

              <label className="sm:col-span-3 block">
                <span className="text-[11px] text-stone-600 dark:text-stone-300 block mb-1">
                  {t.dailyTargetLabel}
                </span>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  dir="ltr"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-white dark:bg-[#0B1210] font-mono-tabular text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-emerald-700"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddingWazifa(false)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-stone-200 dark:border-emerald-900/60 text-xs font-medium text-stone-600 dark:text-stone-300"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-emerald-700 text-xs font-semibold transition-colors"
              >
                {t.saveWazifaBtn}
              </button>
            </div>
          </form>
        )}

        {/* 4 Core Dhikr Cards + Any Custom Wazifa Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {DHIKR_META.map((item) => {
            const active = item.id === effectiveActiveId;
            const dailyVal = record.dhikr[item.id] || 0;
            const allTimeVal = cumulativeByCore[item.id] || 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveId(item.id);
                  setConfirmReset(false);
                }}
                className={`min-h-[98px] flex flex-col justify-between text-start rounded-xl p-3.5 border transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                  active
                    ? 'bg-gradient-to-br from-emerald-800 to-emerald-950 border-amber-400/50 text-white dark:from-emerald-700 dark:to-emerald-900 shadow-md'
                    : 'bg-[#F7F5EE] border-[#E4E2DA] text-stone-800 hover:border-emerald-700/45 dark:bg-[#0E1714] dark:border-emerald-950/60 dark:text-stone-100'
                }`}
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <span className="font-display text-base sm:text-lg font-bold truncate">
                    {t.dhikrNames[item.id]}
                  </span>
                  <span
                    dir="ltr"
                    className={`font-mono-tabular text-lg font-bold shrink-0 ${
                      active ? 'text-amber-200' : 'text-emerald-900 dark:text-emerald-300'
                    }`}
                  >
                    {dailyVal.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2 mt-1.5 w-full">
                  <span
                    lang="ar"
                    dir="rtl"
                    className={`font-arabic text-lg sm:text-xl font-bold leading-none ${
                      active ? 'text-amber-100' : 'text-stone-800 dark:text-stone-100'
                    }`}
                  >
                    {item.arabic}
                  </span>
                  <span
                    className={`text-[11px] font-mono-tabular font-semibold ${
                      active ? 'text-emerald-200' : 'text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    {t.totalPrefix} {allTimeVal.toLocaleString()}
                  </span>
                </div>
              </button>
            );
          })}

          {customDhikr.map((item) => {
            const active = item.id === effectiveActiveId;
            const dailyVal = record.customDhikr?.[item.id] || 0;
            const allTimeVal = cumulativeByCustom[item.id] || 0;

            return (
              <div
                key={item.id}
                className={`relative min-h-[96px] flex flex-col justify-between rounded-xl p-3.5 border transition-all ${
                  active
                    ? 'bg-amber-800 border-amber-800 text-white dark:bg-amber-700 dark:border-amber-600 shadow-sm'
                    : 'bg-amber-50/40 border-amber-200/80 text-stone-800 hover:border-amber-600/50 dark:bg-[#0E1714] dark:border-amber-900/50 dark:text-stone-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(item.id);
                    setConfirmReset(false);
                  }}
                  className="text-start flex-1 flex flex-col justify-between w-full"
                >
                  <div className="flex items-start justify-between gap-2 w-full">
                    <span className="text-sm font-semibold truncate">{item.name}</span>
                    <span
                      dir="ltr"
                      className={`font-mono-tabular text-base font-semibold shrink-0 ${
                        active ? 'text-amber-100' : 'text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {dailyVal.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 mt-1.5 w-full">
                    <span
                      className={`text-[11px] truncate ${
                        active ? 'text-amber-100' : 'text-stone-500 dark:text-stone-400'
                      }`}
                    >
                      {item.arabic ? item.arabic : `${t.dailyTargetLabel}: ${item.dailyTarget}`}
                    </span>
                    <span
                      className={`text-[11px] font-mono-tabular shrink-0 ${
                        active ? 'text-amber-200' : 'text-stone-500 dark:text-stone-400'
                      }`}
                    >
                      {t.totalPrefix} {allTimeVal.toLocaleString()}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (effectiveActiveId === item.id) setActiveId('subhanallah');
                    onDeleteCustomDhikr(item.id);
                  }}
                  aria-label={t.deleteWazifaBtn}
                  title={t.deleteWazifaBtn}
                  className={`mt-1.5 self-end text-[10px] inline-flex items-center gap-1 opacity-75 hover:opacity-100 ${
                    active ? 'text-amber-100' : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{t.deleteWazifaBtn}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Split: Tactile Bead Counter (Left) + 1 to 1000 Clickable Grid (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Panel: Dedicated Astrolabe Bead Counter */}
        <section className="relative overflow-hidden lg:col-span-4 rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-5 sm:p-6 flex flex-col items-center text-center card-elevated">
          <CornerFiligree className="absolute top-2 left-2 w-7 h-7 text-amber-700/45 dark:text-amber-400/35 pointer-events-none" />
          <CornerFiligree className="absolute top-2 right-2 w-7 h-7 text-amber-700/45 dark:text-amber-400/35 rotate-90 pointer-events-none" />

          <div className="w-full flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300 mb-3 relative z-10">
            <span>{t.activeCounter}</span>
            <span dir="ltr" className="font-mono-tabular font-bold">
              {t.milestonePrefix} {currentCount}/{targetForRing}
            </span>
          </div>

          {activeArabic && (
            <p
              lang="ar"
              dir="rtl"
              className="font-arabic text-3xl sm:text-4xl font-bold text-emerald-950 dark:text-amber-200 leading-relaxed mt-1"
            >
              {activeArabic}
            </p>
          )}
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-950 dark:text-white mt-1">
            {activeTitle}
          </h2>
          <p className="text-xs font-semibold text-stone-600 dark:text-stone-300 mt-0.5">{activeMeaning}</p>

          <GeometricDivider className="w-full mt-4" />

          {/* Interactive Illuminated Astrolabe Tasbih Tap Bead */}
          <div className="relative my-5 flex items-center justify-center">
            <AstrolabeDialTicks className="w-60 h-60 text-amber-700 dark:text-amber-400 pointer-events-none" />
            <button
              type="button"
              onClick={() => applyNewCount(currentCount + 1)}
              aria-label={`${activeTitle} ${currentCount}`}
              className="group absolute w-48 h-48 rounded-full flex flex-col items-center justify-center bg-gradient-to-b from-[#FAF8F2] to-[#EEECE2] dark:from-[#0F1C18] dark:to-[#070E0C] border border-amber-700/25 dark:border-amber-400/25 astrolabe-orb active:scale-[0.96] transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 select-none"
            >
              <svg
                className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                viewBox="0 0 168 168"
                aria-hidden="true"
              >
                <circle
                  cx="84"
                  cy="84"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  className="text-stone-200/80 dark:text-emerald-950"
                />
                <circle
                  cx="84"
                  cy="84"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                  className="text-emerald-800 dark:text-emerald-400 transition-all duration-200"
                />
              </svg>

              <RubElHizbIcon className="w-5 h-5 text-amber-700/80 dark:text-amber-400/80 mb-1" />
              <span dir="ltr" className="font-mono-tabular text-5xl font-bold text-emerald-950 dark:text-white tracking-tight">
                {currentCount.toLocaleString()}
              </span>
              <span className="text-xs font-bold text-emerald-800 dark:text-amber-300 mt-1.5 group-hover:underline">
                {t.tapToCount}
              </span>
            </button>
          </div>

          {/* Quick Increment Buttons */}
          <div className="grid grid-cols-4 gap-2 w-full" dir="ltr">
            {[1, 10, 33, 100].map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => applyNewCount(currentCount + step)}
                className="min-h-[44px] rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/70 dark:text-emerald-200 font-mono-tabular text-xs font-semibold transition-colors active:scale-[0.97]"
              >
                +{step}
              </button>
            ))}
          </div>

          {/* Undo & Reset Controls */}
          <div className="flex items-center justify-between gap-2 w-full mt-4 pt-4 border-t border-stone-100 dark:border-emerald-950/60">
            <button
              type="button"
              onClick={() => applyNewCount(currentCount - 1)}
              disabled={currentCount <= 0}
              className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 dark:border-emerald-900/60 text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-emerald-950/40 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>{t.undoMinusOne}</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={currentCount <= 0}
                className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 dark:border-emerald-900/60 text-xs font-medium text-stone-600 dark:text-stone-300 hover:text-rose-700 hover:border-rose-300 dark:hover:text-rose-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.resetBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => applyNewCount(0)}
                className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t.confirmZero}</span>
              </button>
            )}
          </div>
        </section>

        {/* Right Panel: Clickable Number Grid from 1 to 1000 */}
        <section className="lg:col-span-8 rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-4 sm:p-6 space-y-4 card-elevated">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-emerald-950 dark:text-amber-50">
                {t.quickLogGridTitle}
              </h2>
              <p className="text-xs font-medium text-stone-600 dark:text-stone-300 mt-0.5">
                {t.quickLogGridDesc(activeTitle)}
              </p>
            </div>

            <form onSubmit={handleJumpSubmit} className="flex items-center gap-2 shrink-0">
              <div className="relative" dir="ltr">
                <Hash className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={jumpInput}
                  onChange={(e) => setJumpInput(e.target.value)}
                  placeholder="1–1000"
                  aria-label="1 to 1000"
                  className="w-28 min-h-[42px] pl-8 pr-2.5 rounded-xl border border-stone-200 dark:border-emerald-900/70 bg-stone-50 dark:bg-[#0B1210] font-mono-tabular text-xs text-stone-900 dark:text-stone-100 focus:border-emerald-700 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-medium hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 transition-colors whitespace-nowrap"
              >
                {t.logCountBtn}
              </button>
            </form>
          </div>

          {/* Range Filter Tabs */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
            role="tablist"
            dir="ltr"
          >
            {GRID_RANGES.map((range) => {
              const active = gridRange === range.id;
              return (
                <button
                  key={range.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setGridRange(range.id)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg font-mono-tabular text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70 dark:bg-[#0B1210] dark:text-stone-300 dark:hover:bg-emerald-950/60'
                  }`}
                >
                  {range.id === 'all' ? t.all1To1000 : range.label}
                </button>
              );
            })}
          </div>

          {/* Interactive 1–1000 Grid */}
          <div
            dir="ltr"
            className={`grid grid-cols-5 sm:grid-cols-10 gap-1.5 tasbih-grid-scroll ${
              gridRange === 'all' ? 'max-h-[540px] overflow-y-auto pr-1' : ''
            }`}
          >
            {visibleNumbers.map((num) => {
              const isCompleted = num <= currentCount;
              const isCurrentHead = num === currentCount;
              const isMilestone = MILESTONE_NUMBERS.has(num);

              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleGridCellClick(num)}
                  aria-pressed={isCompleted}
                  className={`tasbih-grid-cell relative min-h-[44px] rounded-lg font-mono-tabular text-xs font-medium transition-colors flex items-center justify-center select-none active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 ${
                    isCurrentHead
                      ? 'bg-amber-600 text-white ring-2 ring-amber-400/70 dark:bg-amber-500 dark:text-stone-950 font-semibold shadow-xs'
                      : isCompleted
                      ? 'bg-emerald-800/90 text-white hover:bg-emerald-700 dark:bg-emerald-700/90 dark:hover:bg-emerald-600'
                      : isMilestone
                      ? 'bg-amber-50/90 border border-amber-300/80 text-amber-900 hover:bg-amber-100 dark:bg-amber-950/30 dark:border-amber-700/60 dark:text-amber-200'
                      : 'bg-stone-50 border border-stone-200/80 text-stone-700 hover:border-emerald-700/50 hover:bg-emerald-50/50 dark:bg-[#0E1714] dark:border-emerald-950/70 dark:text-stone-300 dark:hover:border-emerald-700'
                  }`}
                >
                  <span>{num}</span>
                  {isMilestone && !isCurrentHead && (
                    <span
                      className={`absolute top-1 right-1 w-1.5 h-1.5 rounded-full ${
                        isCompleted ? 'bg-amber-300' : 'bg-amber-600/70 dark:bg-amber-400/70'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-stone-500 dark:text-stone-400 border-t border-stone-100 dark:border-emerald-950/60">
            <div className="flex flex-wrap items-center gap-3">
              <span>{t.filledLegend(Math.min(currentCount, 1000))}</span>
              <span aria-hidden="true">·</span>
              <span>{t.goldLegend}</span>
            </div>
            {currentCount > 1000 && (
              <span className="font-mono-tabular font-semibold text-emerald-800 dark:text-emerald-400">
                {t.above1000Note(currentCount - 1000)}
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
