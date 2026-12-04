import React, { useEffect, useMemo } from 'react';
import type { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  BookMarked,
  BookOpen,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Cloud,
  CloudOff,
  Compass,
  Database,
  Languages,
  Moon,
  Palette,
  Share2,
  Sparkles,
  Sun,
  User as UserIcon,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AppLanguage,
  BackgroundThemeId,
  BG_THEMES_META,
  CompanionStore,
  PRAYERS_META,
} from '../types/companion';
import { createEmptyDailyRecord } from '../utils/storage';
import { getTranslations } from '../utils/i18n';
import { RubElHizbIcon } from './GeometricMotif';
import { PWAInstallButton } from './PWAInstallButton';
import type { ToolkitSubTab } from './WorshipToolkitSection';

export type MainAppTab = 'prayers' | 'tasbih' | 'toolkit' | 'dashboard';

interface AppMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: MainAppTab;
  toolkitSubTab: ToolkitSubTab;
  selectedDate: string;
  store: CompanionStore;
  user: User | null;
  onNavigateTab: (tab: MainAppTab) => void;
  onNavigateToolkit: (subTab: ToolkitSubTab) => void;
  onOpenAccount: () => void;
  onOpenShare: () => void;
  onOpenBackup: () => void;
  onSetLanguage: (lang: AppLanguage) => void;
  onSetBgTheme: (bgTheme: BackgroundThemeId) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
}

export const AppMenuDrawer: React.FC<AppMenuDrawerProps> = ({
  isOpen,
  onClose,
  activeTab,
  toolkitSubTab,
  selectedDate,
  store,
  user,
  onNavigateTab,
  onNavigateToolkit,
  onOpenAccount,
  onOpenShare,
  onOpenBackup,
  onSetLanguage,
  onSetBgTheme,
  onToggleTheme,
  onToggleSound,
}) => {
  const lang = store.preferences.language ?? 'en';
  const isRtl = lang === 'ur';
  const t = useMemo(() => getTranslations(lang), [lang]);
  const Chevron = isRtl ? ChevronLeft : ChevronRight;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const todayStats = useMemo(() => {
    const rec = store.records[selectedDate] ?? createEmptyDailyRecord(selectedDate);
    let prayed = 0;
    for (const p of PRAYERS_META) {
      const st = rec.prayers[p.id]?.status;
      if (st === 'prayed' || st === 'qada') prayed += 1;
    }
    const coreDhikr =
      (rec.dhikr.subhanallah || 0) +
      (rec.dhikr.alhamdulillah || 0) +
      (rec.dhikr.allahuakbar || 0) +
      (rec.dhikr.durood || 0);
    const customDhikr = Object.values(rec.customDhikr || {}).reduce((acc, v) => acc + v, 0);
    return {
      prayed,
      dhikr: coreDhikr + customDhikr,
      juz: store.quranKhatam.completedJuz.length,
    };
  }, [store, selectedDate]);

  const handleGoTab = (tab: MainAppTab) => {
    onNavigateTab(tab);
    onClose();
  };

  const handleGoToolkit = (sub: ToolkitSubTab) => {
    onNavigateToolkit(sub);
    onClose();
  };

  const navItems: {
    id: string;
    label: string;
    desc: string;
    icon: React.ReactNode;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'prayers',
      label: t.navPrayers,
      desc: t.menuPrayersDesc,
      icon: <BookMarked className="w-4 h-4" />,
      active: activeTab === 'prayers',
      onClick: () => handleGoTab('prayers'),
    },
    {
      id: 'tasbih',
      label: t.navTasbih,
      desc: t.menuTasbihDesc,
      icon: <CircleDot className="w-4 h-4" />,
      active: activeTab === 'tasbih',
      onClick: () => handleGoTab('tasbih'),
    },
    {
      id: 'qada',
      label: t.tabQadaUmri,
      desc: t.menuQadaDesc,
      icon: <Calculator className="w-4 h-4" />,
      active: activeTab === 'toolkit' && toolkitSubTab === 'qada',
      onClick: () => handleGoToolkit('qada'),
    },
    {
      id: 'azkar',
      label: t.tabMasnoonAzkar,
      desc: t.menuAzkarDesc,
      icon: <Sparkles className="w-4 h-4" />,
      active: activeTab === 'toolkit' && toolkitSubTab === 'azkar',
      onClick: () => handleGoToolkit('azkar'),
    },
    {
      id: 'quran',
      label: t.tabQuranKhatam,
      desc: t.menuQuranDesc,
      icon: <BookOpen className="w-4 h-4" />,
      active: activeTab === 'toolkit' && toolkitSubTab === 'quran',
      onClick: () => handleGoToolkit('quran'),
    },
    {
      id: 'dashboard',
      label: t.navDashboard,
      desc: t.menuDashboardDesc,
      icon: <BarChart3 className="w-4 h-4" />,
      active: activeTab === 'dashboard',
      onClick: () => handleGoTab('dashboard'),
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-menu-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Slide-over Drawer Panel (Right in LTR, Left in RTL via flex justify-end) */}
          <motion.aside
            initial={{ x: isRtl ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? '-100%' : '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[360px] h-full theme-drawer border-s shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200/70 dark:border-emerald-950/70 shrink-0">
              <div className="flex items-center gap-2.5">
                <RubElHizbIcon className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0" />
                <h2
                  id="app-menu-title"
                  className="font-display text-xl sm:text-2xl font-bold text-emerald-950 dark:text-amber-50"
                >
                  {t.menuTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.closeBtn}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-emerald-950/50 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Account & Cloud Sync Card */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAccount();
                }}
                className={`w-full text-start rounded-2xl border p-3.5 flex items-center gap-3 transition-colors ${
                  user
                    ? 'border-emerald-200/90 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/35 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/55'
                    : 'border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] hover:border-emerald-700/50'
                }`}
              >
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Account'}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full border border-emerald-300 dark:border-emerald-700 object-cover shrink-0"
                  />
                ) : (
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      user
                        ? 'bg-emerald-800 text-white'
                        : 'bg-stone-200/80 dark:bg-emerald-950 text-stone-600 dark:text-emerald-300'
                    }`}
                  >
                    {user ? <UserIcon className="w-4 h-4" /> : <CloudOff className="w-4 h-4" />}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">
                    {user ? user.displayName || user.email : t.accountBtnGuest}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-stone-400 truncate mt-0.5">
                    {user ? (
                      <>
                        <Cloud className="w-3 h-3 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        <span dir="ltr" className="truncate">
                          {user.email}
                        </span>
                      </>
                    ) : (
                      <span>{t.continueWithGoogleBtn}</span>
                    )}
                  </div>
                </div>
                <Chevron className="w-4 h-4 text-stone-400 shrink-0" />
              </button>

              {/* Today's Unboxed Live Snapshot */}
              <div className="flex items-center justify-between text-xs text-stone-600 dark:text-stone-300 px-1 pb-3 border-b border-stone-200/70 dark:border-emerald-950/60">
                <div className="flex flex-col">
                  <span className="text-[11px] text-stone-500 dark:text-stone-400">
                    {t.menuTodayPrayersLabel}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-semibold text-stone-900 dark:text-stone-100">
                    {todayStats.prayed}/5
                  </span>
                </div>
                <span aria-hidden="true" className="text-stone-300 dark:text-emerald-900">
                  ·
                </span>
                <div className="flex flex-col">
                  <span className="text-[11px] text-stone-500 dark:text-stone-400">
                    {t.menuTodayDhikrLabel}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-semibold text-stone-900 dark:text-stone-100">
                    {todayStats.dhikr.toLocaleString()}
                  </span>
                </div>
                <span aria-hidden="true" className="text-stone-300 dark:text-emerald-900">
                  ·
                </span>
                <div className="flex flex-col">
                  <span className="text-[11px] text-stone-500 dark:text-stone-400">
                    {t.menuQuranJuzLabel}
                  </span>
                  <span dir="ltr" className="font-mono-tabular font-semibold text-stone-900 dark:text-stone-100">
                    {todayStats.juz}/30
                  </span>
                </div>
              </div>

              {/* Dedicated Background Color Theme & Light/Dark Panel (Immediately Visible in Menu) */}
              <div className="rounded-2xl border border-stone-200/80 dark:border-emerald-900/60 bg-stone-50/75 dark:bg-[#0B1210]/85 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">
                      <Palette className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                      <span className="truncate">{t.bgThemeLabel}</span>
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate mt-0.5">
                      {t.bgThemes[store.preferences.bgTheme ?? 'emerald'].name}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    aria-label={store.preferences.theme === 'dark' ? t.lightMode : t.darkMode}
                    className="min-h-[36px] px-2.5 py-1.5 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-white dark:bg-[#101C18] flex items-center gap-1.5 text-[11px] font-semibold text-stone-800 dark:text-stone-100 hover:border-emerald-700/50 transition-colors shrink-0"
                  >
                    {store.preferences.theme === 'dark' ? (
                      <>
                        <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{t.lightMode}</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
                        <span>{t.darkMode}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-2" role="group" aria-label={t.bgThemeLabel}>
                  {BG_THEMES_META.map((themeItem) => {
                    const activeBgTheme = store.preferences.bgTheme ?? 'emerald';
                    const selected = activeBgTheme === themeItem.id;
                    const meta = t.bgThemes[themeItem.id];
                    const isDark = store.preferences.theme === 'dark';
                    return (
                      <button
                        key={themeItem.id}
                        type="button"
                        onClick={() => onSetBgTheme(themeItem.id)}
                        title={`${meta.name} — ${meta.subtitle}`}
                        aria-label={`${t.bgThemeLabel}: ${meta.name}`}
                        aria-pressed={selected}
                        className={`min-h-[46px] rounded-xl border flex items-center justify-center transition-all ${
                          selected
                            ? 'border-amber-600 dark:border-amber-400 bg-amber-50/90 dark:bg-amber-950/30 ring-2 ring-amber-500/35 shadow-xs scale-[1.03]'
                            : 'border-stone-200/80 dark:border-emerald-900/50 bg-white/80 dark:bg-[#0F1916] hover:border-emerald-700/40'
                        }`}
                      >
                        <span
                          className="w-7 h-7 rounded-full border border-black/15 dark:border-white/25 flex items-center justify-center shadow-xs"
                          style={{
                            background: isDark
                              ? `linear-gradient(135deg, ${themeItem.darkBg} 46%, ${themeItem.darkAccent} 54%)`
                              : `linear-gradient(135deg, ${themeItem.lightBg} 46%, ${themeItem.lightAccent} 54%)`,
                          }}
                        >
                          {selected && (
                            <Check className="w-3.5 h-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Navigation Sections */}
              <div className="space-y-1.5">
                <h3 className="text-[11px] font-semibold text-stone-500 dark:text-stone-400 px-1">
                  {t.menuSectionsLabel}
                </h3>
                <div className="divide-y divide-stone-100 dark:divide-emerald-950/50">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.onClick}
                      className={`w-full min-h-[52px] px-2.5 py-2.5 rounded-xl flex items-center gap-3 text-start transition-colors ${
                        item.active
                          ? 'bg-emerald-50/90 dark:bg-emerald-950/45 text-emerald-950 dark:text-emerald-100'
                          : 'hover:bg-stone-100/70 dark:hover:bg-emerald-950/25 text-stone-800 dark:text-stone-200'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          item.active
                            ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                            : 'bg-stone-100 dark:bg-[#0B1210] text-emerald-800 dark:text-emerald-400'
                        }`}
                      >
                        {item.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold truncate">{item.label}</div>
                        <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                          {item.desc}
                        </div>
                      </div>
                      <Chevron className="w-4 h-4 text-stone-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Preferences */}
              <div className="space-y-2.5 pt-2 border-t border-stone-200/70 dark:border-emerald-950/60">
                <h3 className="text-[11px] font-semibold text-stone-500 dark:text-stone-400 px-1">
                  {t.menuPrefsLabel}
                </h3>

                {/* Language Segmented Control */}
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-stone-100 dark:bg-[#0B1210] border border-stone-200/70 dark:border-emerald-950/60">
                  <button
                    type="button"
                    onClick={() => onSetLanguage('en')}
                    className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      lang === 'en'
                        ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                        : 'text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    <Languages className="w-3.5 h-3.5" />
                    <span>English</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetLanguage('ur')}
                    className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      lang === 'ur'
                        ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                        : 'text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    <span>اردو</span>
                  </button>
                </div>

                {/* Theme & Sound Row */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] flex items-center justify-between text-xs font-medium text-stone-800 dark:text-stone-100 hover:border-emerald-700/50 transition-colors"
                  >
                    <span className="truncate">
                      {store.preferences.theme === 'dark' ? t.lightMode : t.darkMode}
                    </span>
                    {store.preferences.theme === 'dark' ? (
                      <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : (
                      <Moon className="w-4 h-4 text-emerald-800 shrink-0" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleSound}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] flex items-center justify-between text-xs font-medium text-stone-800 dark:text-stone-100 hover:border-emerald-700/50 transition-colors"
                  >
                    <span className="truncate">
                      {store.preferences.soundEnabled ? t.soundOn : t.muted}
                    </span>
                    {store.preferences.soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-stone-400 shrink-0" />
                    )}
                  </button>
                </div>
              </div>

              {/* Tools & Utilities */}
              <div className="space-y-1.5 pt-2 border-t border-stone-200/70 dark:border-emerald-950/60">
                <h3 className="text-[11px] font-semibold text-stone-500 dark:text-stone-400 px-1">
                  {t.menuToolsLabel}
                </h3>

                <button
                  type="button"
                  onClick={() => handleGoTab('prayers')}
                  className="w-full min-h-[48px] px-2.5 py-2 rounded-xl flex items-center gap-3 text-start hover:bg-stone-100/70 dark:hover:bg-emerald-950/25 text-stone-800 dark:text-stone-200 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-stone-100 dark:bg-[#0B1210] text-emerald-800 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Compass className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold truncate">{t.prayerTimesTitle}</div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                      {store.preferences.prayerLocation.name}
                    </div>
                  </div>
                  <Chevron className="w-4 h-4 text-stone-400 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenShare();
                  }}
                  className="w-full min-h-[48px] px-2.5 py-2 rounded-xl flex items-center gap-3 text-start hover:bg-stone-100/70 dark:hover:bg-emerald-950/25 text-stone-800 dark:text-stone-200 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-stone-100 dark:bg-[#0B1210] text-emerald-800 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Share2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold truncate">{t.shareApp}</div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                      {t.menuShareDesc}
                    </div>
                  </div>
                  <Chevron className="w-4 h-4 text-stone-400 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenBackup();
                  }}
                  className="w-full min-h-[48px] px-2.5 py-2 rounded-xl flex items-center gap-3 text-start hover:bg-stone-100/70 dark:hover:bg-emerald-950/25 text-stone-800 dark:text-stone-200 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-stone-100 dark:bg-[#0B1210] text-emerald-800 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Database className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold truncate">{t.dataAndTheme}</div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                      {t.menuBackupDesc}
                    </div>
                  </div>
                  <Chevron className="w-4 h-4 text-stone-400 shrink-0" />
                </button>

                <div className="pt-1">
                  <PWAInstallButton language={lang} variant="modal" />
                </div>
              </div>
            </div>

            {/* Quiet Footer */}
            <div className="px-5 py-3 border-t border-stone-200/70 dark:border-emerald-950/60 flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400 shrink-0">
              <span>{t.footerTagline}</span>
              <span dir="ltr" className="font-mono-tabular">
                {selectedDate}
              </span>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
