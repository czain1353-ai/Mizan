import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  BarChart3,
  BookMarked,
  BookOpenCheck,
  CircleDot,
  Languages,
  Menu,
  Moon,
  Sun,
} from 'lucide-react';
import {
  AppLanguage,
  BackgroundThemeId,
  CompanionStore,
  CustomDhikrItem,
  DhikrType,
  PRAYERS_META,
  PrayerLocationPrefs,
  PrayerName,
  PrayerStatus,
} from './types/companion';
import {
  createDefaultQadaUmri,
  createDefaultStore,
  createEmptyDailyRecord,
  getLocalDateKey,
  loadStoreAsync,
  loadStoreSync,
  persistStore,
} from './utils/storage';
import { PrayerTracker } from './components/PrayerTracker';
import { TasbihSection } from './components/TasbihSection';
import { ToolkitSubTab, WorshipToolkitSection } from './components/WorshipToolkitSection';
import { CumulativeDashboard } from './components/CumulativeDashboard';
import { DataBackupModal } from './components/DataBackupModal';
import { ShareAppModal } from './components/ShareAppModal';
import { AccountModal } from './components/AccountModal';
import { AppMenuDrawer } from './components/AppMenuDrawer';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { RubElHizbIcon } from './components/GeometricMotif';
import { getTranslations } from './utils/i18n';
import { auth, googleProvider } from './firebase';
import {
  bootstrapUserAndSyncLocal,
  createCustomDhikrInCloud,
  deleteCustomDhikrFromCloud,
  subscribeToCloudSync,
  syncDailyRecordToCloud,
  syncProfileToCloud,
} from './utils/cloudSync';

type AppTab = 'prayers' | 'tasbih' | 'toolkit' | 'dashboard';

export default function App() {
  const [store, setStore] = useState<CompanionStore>(() => loadStoreSync());
  const storeRef = useRef<CompanionStore>(store);
  const [localHydrated, setLocalHydrated] = useState(false);
  const hasLocalMutationRef = useRef(false);

  const [user, setUser] = useState<User | null>(null);
  const userRef = useRef<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [, setAsyncError] = useState<unknown>(null);

  const [activeTab, setActiveTab] = useState<AppTab>('prayers');
  const [toolkitSubTab, setToolkitSubTab] = useState<ToolkitSubTab>('qada');
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateKey());
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  const language: AppLanguage = store.preferences.language ?? 'en';
  const t = useMemo(() => getTranslations(language), [language]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Listen for Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      userRef.current = nextUser;
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Hydrate from IndexedDB on mount for indefinite multi-session persistence
  useEffect(() => {
    let mounted = true;
    loadStoreAsync().then((loaded) => {
      if (mounted) {
        if (!hasLocalMutationRef.current) {
          storeRef.current = loaded;
          setStore(loaded);
        }
        setLocalHydrated(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Bootstrap and subscribe to real-time Firestore cloud sync when signed in
  useEffect(() => {
    if (!authReady || !localHydrated || !user || !user.emailVerified) {
      return;
    }

    let active = true;
    let unsubscribeCloud: (() => void) | null = null;

    const initCloud = async () => {
      setIsSyncing(true);
      try {
        await bootstrapUserAndSyncLocal(user, storeRef.current);
        if (!active) return;

        unsubscribeCloud = subscribeToCloudSync(user.uid, {
          onProfileData: (profile) => {
            if (!active) return;
            const prev = storeRef.current;
            const next: CompanionStore = {
              ...prev,
              preferences: profile.preferences ?? prev.preferences,
              qadaUmri: profile.qadaUmri ?? prev.qadaUmri,
              quranKhatam: profile.quranKhatam ?? prev.quranKhatam,
            };
            storeRef.current = next;
            setStore(next);
            persistStore(next);
          },
          onRecordsData: (cloudRecords) => {
            if (!active) return;
            const prev = storeRef.current;
            const next: CompanionStore = {
              ...prev,
              records: {
                ...prev.records,
                ...cloudRecords,
              },
            };
            storeRef.current = next;
            setStore(next);
            persistStore(next);
          },
          onCustomDhikrData: (items) => {
            if (!active) return;
            const prev = storeRef.current;
            const next: CompanionStore = {
              ...prev,
              customDhikr: items,
            };
            storeRef.current = next;
            setStore(next);
            persistStore(next);
          },
        });
      } catch (err) {
        if (active) {
          setAsyncError(() => {
            throw err;
          });
        }
      } finally {
        if (active) setIsSyncing(false);
      }
    };

    initCloud();

    return () => {
      active = false;
      if (unsubscribeCloud) {
        unsubscribeCloud();
      }
    };
  }, [authReady, localHydrated, user]);

  const activeBgTheme: BackgroundThemeId = store.preferences.bgTheme ?? 'emerald';

  // Sync Tailwind .dark class + data-bg-theme + lang/dir attributes on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (store.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.bgTheme = activeBgTheme;
    root.lang = language;
    root.dir = language === 'ur' ? 'rtl' : 'ltr';
  }, [store.preferences.theme, activeBgTheme, language]);

  const runCloudSync = useCallback((task: (activeUser: User) => Promise<void>) => {
    const activeUser = userRef.current;
    if (!activeUser || !activeUser.emailVerified) return;
    task(activeUser).catch((err) => {
      setAsyncError(() => {
        throw err;
      });
    });
  }, []);

  const commitStore = useCallback(
    (updater: (prev: CompanionStore) => CompanionStore): CompanionStore => {
      hasLocalMutationRef.current = true;
      const next = updater(storeRef.current);
      storeRef.current = next;
      setStore(next);
      persistStore(next);
      return next;
    },
    []
  );

  const handleSignInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
  }, []);

  const handleManualSync = useCallback(async () => {
    const activeUser = userRef.current;
    if (!activeUser || !activeUser.emailVerified) return;
    setIsSyncing(true);
    try {
      await bootstrapUserAndSyncLocal(activeUser, storeRef.current);
      await syncProfileToCloud(activeUser, storeRef.current);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const currentRecord = store.records[selectedDate] ?? createEmptyDailyRecord(selectedDate);

  const handleUpdatePrayer = useCallback(
    (dateKey: string, prayer: PrayerName, status: PrayerStatus) => {
      const next = commitStore((prev) => {
        const existing = prev.records[dateKey] ?? createEmptyDailyRecord(dateKey);
        const nowIso = new Date().toISOString();
        return {
          ...prev,
          records: {
            ...prev.records,
            [dateKey]: {
              ...existing,
              prayers: {
                ...existing.prayers,
                [prayer]: {
                  status,
                  updatedAt: nowIso,
                },
              },
              updatedAt: nowIso,
            },
          },
        };
      });
      runCloudSync((u) => syncDailyRecordToCloud(u.uid, next.records[dateKey]));
    },
    [commitStore, runCloudSync]
  );

  const handleMarkAllPrayed = useCallback(
    (dateKey: string) => {
      const next = commitStore((prev) => {
        const existing = prev.records[dateKey] ?? createEmptyDailyRecord(dateKey);
        const nowIso = new Date().toISOString();
        return {
          ...prev,
          records: {
            ...prev.records,
            [dateKey]: {
              ...existing,
              prayers: {
                fajr: { status: 'prayed', updatedAt: nowIso },
                dhuhr: { status: 'prayed', updatedAt: nowIso },
                asr: { status: 'prayed', updatedAt: nowIso },
                maghrib: { status: 'prayed', updatedAt: nowIso },
                isha: { status: 'prayed', updatedAt: nowIso },
              },
              updatedAt: nowIso,
            },
          },
        };
      });
      runCloudSync((u) => syncDailyRecordToCloud(u.uid, next.records[dateKey]));
    },
    [commitStore, runCloudSync]
  );

  const handleUpdateNote = useCallback(
    (dateKey: string, note: string) => {
      const next = commitStore((prev) => {
        const existing = prev.records[dateKey] ?? createEmptyDailyRecord(dateKey);
        const nowIso = new Date().toISOString();
        return {
          ...prev,
          records: {
            ...prev.records,
            [dateKey]: {
              ...existing,
              note,
              updatedAt: nowIso,
            },
          },
        };
      });
      runCloudSync((u) => syncDailyRecordToCloud(u.uid, next.records[dateKey]));
    },
    [commitStore, runCloudSync]
  );

  const handleSetDhikrCount = useCallback(
    (dateKey: string, dhikr: DhikrType, count: number) => {
      const next = commitStore((prev) => {
        const existing = prev.records[dateKey] ?? createEmptyDailyRecord(dateKey);
        const nowIso = new Date().toISOString();
        return {
          ...prev,
          records: {
            ...prev.records,
            [dateKey]: {
              ...existing,
              dhikr: {
                ...existing.dhikr,
                [dhikr]: Math.max(0, Math.floor(count)),
              },
              updatedAt: nowIso,
            },
          },
        };
      });
      runCloudSync((u) => syncDailyRecordToCloud(u.uid, next.records[dateKey]));
    },
    [commitStore, runCloudSync]
  );

  const handleSetCustomDhikrCount = useCallback(
    (dateKey: string, customId: string, count: number) => {
      const next = commitStore((prev) => {
        const existing = prev.records[dateKey] ?? createEmptyDailyRecord(dateKey);
        const nowIso = new Date().toISOString();
        return {
          ...prev,
          records: {
            ...prev.records,
            [dateKey]: {
              ...existing,
              customDhikr: {
                ...(existing.customDhikr || {}),
                [customId]: Math.max(0, Math.floor(count)),
              },
              updatedAt: nowIso,
            },
          },
        };
      });
      runCloudSync((u) => syncDailyRecordToCloud(u.uid, next.records[dateKey]));
    },
    [commitStore, runCloudSync]
  );

  const handleAddCustomDhikr = useCallback(
    (item: Omit<CustomDhikrItem, 'id'>) => {
      const id = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const newItem: CustomDhikrItem = { ...item, id };
      commitStore((prev) => ({
        ...prev,
        customDhikr: [...prev.customDhikr, newItem],
      }));
      runCloudSync((u) => createCustomDhikrInCloud(u.uid, newItem));
    },
    [commitStore, runCloudSync]
  );

  const handleDeleteCustomDhikr = useCallback(
    (customId: string) => {
      commitStore((prev) => ({
        ...prev,
        customDhikr: prev.customDhikr.filter((c) => c.id !== customId),
      }));
      runCloudSync((u) => deleteCustomDhikrFromCloud(u.uid, customId));
    },
    [commitStore, runCloudSync]
  );

  // Qada-e-Umri Handlers
  const handleSetQadaTargets = useCallback(
    (targets: Record<PrayerName, number>) => {
      const next = commitStore((prev) => ({
        ...prev,
        qadaUmri: {
          targets,
          completed: {
            fajr: Math.min(targets.fajr, prev.qadaUmri.completed.fajr),
            dhuhr: Math.min(targets.dhuhr, prev.qadaUmri.completed.dhuhr),
            asr: Math.min(targets.asr, prev.qadaUmri.completed.asr),
            maghrib: Math.min(targets.maghrib, prev.qadaUmri.completed.maghrib),
            isha: Math.min(targets.isha, prev.qadaUmri.completed.isha),
          },
        },
      }));
      runCloudSync((u) => syncProfileToCloud(u, next));
    },
    [commitStore, runCloudSync]
  );

  const handleAdjustQadaCompleted = useCallback(
    (prayer: PrayerName, delta: number) => {
      const next = commitStore((prev) => {
        const target = prev.qadaUmri.targets[prayer] || 0;
        const nextVal = Math.max(0, Math.min(target, (prev.qadaUmri.completed[prayer] || 0) + delta));
        return {
          ...prev,
          qadaUmri: {
            ...prev.qadaUmri,
            completed: {
              ...prev.qadaUmri.completed,
              [prayer]: nextVal,
            },
          },
        };
      });
      runCloudSync((u) => syncProfileToCloud(u, next));
    },
    [commitStore, runCloudSync]
  );

  const handleLogFullDayQada = useCallback(() => {
    const next = commitStore((prev) => {
      const nextCompleted = { ...prev.qadaUmri.completed };
      for (const p of PRAYERS_META) {
        const target = prev.qadaUmri.targets[p.id] || 0;
        nextCompleted[p.id] = Math.min(target, (nextCompleted[p.id] || 0) + 1);
      }
      return {
        ...prev,
        qadaUmri: {
          ...prev.qadaUmri,
          completed: nextCompleted,
        },
      };
    });
    runCloudSync((u) => syncProfileToCloud(u, next));
  }, [commitStore, runCloudSync]);

  const handleResetQadaUmri = useCallback(() => {
    const next = commitStore((prev) => ({
      ...prev,
      qadaUmri: createDefaultQadaUmri(),
    }));
    runCloudSync((u) => syncProfileToCloud(u, next));
  }, [commitStore, runCloudSync]);

  // Masnoon Azkar Handlers
  const handleUpdateAzkarCount = useCallback(
    (dateKey: string, azkarId: string, count: number) => {
      const next = commitStore((prev) => {
        const existing = prev.records[dateKey] ?? createEmptyDailyRecord(dateKey);
        const nowIso = new Date().toISOString();
        return {
          ...prev,
          records: {
            ...prev.records,
            [dateKey]: {
              ...existing,
              azkar: {
                ...(existing.azkar || {}),
                [azkarId]: Math.max(0, Math.floor(count)),
              },
              updatedAt: nowIso,
            },
          },
        };
      });
      runCloudSync((u) => syncDailyRecordToCloud(u.uid, next.records[dateKey]));
    },
    [commitStore, runCloudSync]
  );

  const handleResetDayAzkar = useCallback(
    (dateKey: string) => {
      const next = commitStore((prev) => {
        const existing = prev.records[dateKey] ?? createEmptyDailyRecord(dateKey);
        return {
          ...prev,
          records: {
            ...prev.records,
            [dateKey]: {
              ...existing,
              azkar: {},
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
      runCloudSync((u) => syncDailyRecordToCloud(u.uid, next.records[dateKey]));
    },
    [commitStore, runCloudSync]
  );

  // Quran Khatam & Daily Pages Handlers
  const handleToggleJuz = useCallback(
    (juzNumber: number) => {
      const next = commitStore((prev) => {
        const exists = prev.quranKhatam.completedJuz.includes(juzNumber);
        const nextJuz = exists
          ? prev.quranKhatam.completedJuz.filter((j) => j !== juzNumber)
          : [...prev.quranKhatam.completedJuz, juzNumber].sort((a, b) => a - b);
        return {
          ...prev,
          quranKhatam: {
            ...prev.quranKhatam,
            completedJuz: nextJuz,
          },
        };
      });
      runCloudSync((u) => syncProfileToCloud(u, next));
    },
    [commitStore, runCloudSync]
  );

  const handleStartNewKhatam = useCallback(() => {
    const next = commitStore((prev) => ({
      ...prev,
      quranKhatam: {
        completedJuz: [],
        khatamCount: prev.quranKhatam.khatamCount + 1,
      },
    }));
    runCloudSync((u) => syncProfileToCloud(u, next));
  }, [commitStore, runCloudSync]);

  const handleSetQuranPages = useCallback(
    (dateKey: string, pages: number) => {
      const next = commitStore((prev) => {
        const existing = prev.records[dateKey] ?? createEmptyDailyRecord(dateKey);
        return {
          ...prev,
          records: {
            ...prev.records,
            [dateKey]: {
              ...existing,
              quranPages: Math.max(0, Math.floor(pages)),
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
      runCloudSync((u) => syncDailyRecordToCloud(u.uid, next.records[dateKey]));
    },
    [commitStore, runCloudSync]
  );

  // Location & Preferences
  const handleUpdateLocation = useCallback(
    (nextLoc: PrayerLocationPrefs) => {
      const next = commitStore((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          prayerLocation: nextLoc,
        },
      }));
      runCloudSync((u) => syncProfileToCloud(u, next));
    },
    [commitStore, runCloudSync]
  );

  const handleToggleTheme = useCallback(() => {
    const next = commitStore((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        theme: prev.preferences.theme === 'dark' ? 'light' : 'dark',
      },
    }));
    runCloudSync((u) => syncProfileToCloud(u, next));
  }, [commitStore, runCloudSync]);

  const handleToggleSound = useCallback(() => {
    const next = commitStore((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        soundEnabled: !prev.preferences.soundEnabled,
      },
    }));
    runCloudSync((u) => syncProfileToCloud(u, next));
  }, [commitStore, runCloudSync]);

  const handleSetLanguage = useCallback(
    (nextLang: AppLanguage) => {
      const next = commitStore((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          language: nextLang,
        },
      }));
      runCloudSync((u) => syncProfileToCloud(u, next));
    },
    [commitStore, runCloudSync]
  );

  const handleSetBgTheme = useCallback(
    (nextBgTheme: BackgroundThemeId) => {
      const next = commitStore((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          bgTheme: nextBgTheme,
        },
      }));
      runCloudSync((u) => syncProfileToCloud(u, next));
    },
    [commitStore, runCloudSync]
  );

  const handleImportStore = useCallback(
    (imported: CompanionStore) => {
      const next = commitStore(() => imported);
      runCloudSync(async (u) => {
        await bootstrapUserAndSyncLocal(u, next);
        await syncProfileToCloud(u, next);
      });
    },
    [commitStore, runCloudSync]
  );

  const handleClearAllData = useCallback(() => {
    const next = commitStore((prev) => ({
      ...createDefaultStore(),
      preferences: prev.preferences,
    }));
    runCloudSync((u) => syncProfileToCloud(u, next));
  }, [commitStore, runCloudSync]);

  const handleNavigateToDate = useCallback((dateKey: string) => {
    setSelectedDate(dateKey);
    setActiveTab('prayers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col text-[#131B17] dark:text-[#ECF2EE] islamic-lattice-bg transition-colors duration-200">
        {/* Top Bar: Clean 3-Zone Contract on Desktop, Non-Sticky Compact Header on Mobile */}
        <header className="border-b theme-glass backdrop-blur-sm will-change-transform lg:sticky lg:top-0 z-30 shadow-[0_1px_12px_rgba(6,78,59,0.05)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 lg:h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single-line Wordmark */}
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('prayers');
              }}
              className="font-display text-2xl sm:text-[28px] font-extrabold tracking-tight text-emerald-950 dark:text-amber-50 whitespace-nowrap shrink-0 flex items-center gap-2.5"
            >
              <RubElHizbIcon className="w-6 h-6 text-amber-700 dark:text-amber-400 shrink-0" />
              <span>{t.brand}</span>
            </a>

            {/* Zone 2: Concise Single-Line Nav Links (Desktop) */}
            <nav
              className="hidden lg:flex items-center gap-7 text-[15px] font-semibold"
              aria-label="Primary sections"
            >
              <button
                type="button"
                onClick={() => setActiveTab('prayers')}
                className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === 'prayers'
                    ? 'border-amber-700 text-emerald-950 dark:border-amber-400 dark:text-white font-bold'
                    : 'border-transparent text-stone-700 hover:text-emerald-950 dark:text-stone-300 dark:hover:text-white'
                }`}
              >
                {t.navPrayers}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tasbih')}
                className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === 'tasbih'
                    ? 'border-amber-700 text-emerald-950 dark:border-amber-400 dark:text-white font-bold'
                    : 'border-transparent text-stone-700 hover:text-emerald-950 dark:text-stone-300 dark:hover:text-white'
                }`}
              >
                {t.navTasbih}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('toolkit')}
                className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === 'toolkit'
                    ? 'border-amber-700 text-emerald-950 dark:border-amber-400 dark:text-white font-bold'
                    : 'border-transparent text-stone-700 hover:text-emerald-950 dark:text-stone-300 dark:hover:text-white'
                }`}
              >
                {t.navToolkit}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  activeTab === 'dashboard'
                    ? 'border-amber-700 text-emerald-950 dark:border-amber-400 dark:text-white font-bold'
                    : 'border-transparent text-stone-700 hover:text-emerald-950 dark:text-stone-300 dark:hover:text-white'
                }`}
              >
                {t.navDashboard}
              </button>
            </nav>

            {/* Zone 3: Single Primary Action (App Menu Drawer) */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => setIsMenuOpen(true)}
                aria-label={t.menuTitle}
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-b from-emerald-800 to-emerald-900 text-white hover:from-emerald-900 hover:to-emerald-950 border border-amber-400/35 shadow-sm dark:from-emerald-700 dark:to-emerald-800 text-xs font-bold tracking-wide transition-all whitespace-nowrap shrink-0"
              >
                <Menu className="w-4 h-4 text-amber-200" />
                <span>{t.menuBtn}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Offline Connectivity Indicator */}
        <OfflineIndicator language={language} />

        {/* Workspace Sub-Toolbar (Date + PWA Install + Language + Theme Switchers below Header) */}
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="rounded-2xl theme-glass border px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-stone-700 dark:text-stone-200">
            <div className="flex items-center gap-2 truncate">
              <span>{t.activeDiaryDate}</span>
              <span dir="ltr" className="font-mono-tabular font-bold text-emerald-900 dark:text-amber-300">
                {selectedDate}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 shrink-0">
              <PWAInstallButton language={language} />
              <button
                type="button"
                onClick={() => handleSetLanguage(language === 'en' ? 'ur' : 'en')}
                aria-label="Switch language between English and Urdu"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900 hover:text-emerald-950 dark:text-amber-300 dark:hover:text-amber-200 transition-colors whitespace-nowrap py-1"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>{language === 'en' ? 'اردو' : 'English'}</span>
              </button>
              <span aria-hidden="true" className="text-stone-300 dark:text-emerald-900">
                |
              </span>
              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label="Toggle light and dark theme"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 hover:text-stone-950 dark:text-stone-200 dark:hover:text-white transition-colors whitespace-nowrap py-1"
              >
                {store.preferences.theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>{t.lightMode}</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-emerald-800" />
                    <span>{t.darkMode}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-24 lg:pb-12">
          <motion.div
            key={`${activeTab}-${language}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'prayers' && (
              <PrayerTracker
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                record={currentRecord}
                allRecords={store.records}
                language={language}
                prayerLocation={store.preferences.prayerLocation}
                onUpdateLocation={handleUpdateLocation}
                onUpdatePrayer={handleUpdatePrayer}
                onMarkAllPrayed={handleMarkAllPrayed}
                onUpdateNote={handleUpdateNote}
              />
            )}

            {activeTab === 'tasbih' && (
              <TasbihSection
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                record={currentRecord}
                allRecords={store.records}
                customDhikr={store.customDhikr}
                language={language}
                soundEnabled={store.preferences.soundEnabled}
                onToggleSound={handleToggleSound}
                onSetDhikrCount={handleSetDhikrCount}
                onSetCustomDhikrCount={handleSetCustomDhikrCount}
                onAddCustomDhikr={handleAddCustomDhikr}
                onDeleteCustomDhikr={handleDeleteCustomDhikr}
              />
            )}

            {activeTab === 'toolkit' && (
              <WorshipToolkitSection
                selectedDate={selectedDate}
                record={currentRecord}
                qadaUmri={store.qadaUmri}
                quranKhatam={store.quranKhatam}
                language={language}
                soundEnabled={store.preferences.soundEnabled}
                activeSubTab={toolkitSubTab}
                onChangeSubTab={setToolkitSubTab}
                onSetQadaTargets={handleSetQadaTargets}
                onAdjustQadaCompleted={handleAdjustQadaCompleted}
                onLogFullDayQada={handleLogFullDayQada}
                onResetQadaUmri={handleResetQadaUmri}
                onUpdateAzkarCount={handleUpdateAzkarCount}
                onResetDayAzkar={handleResetDayAzkar}
                onToggleJuz={handleToggleJuz}
                onStartNewKhatam={handleStartNewKhatam}
                onSetQuranPages={handleSetQuranPages}
              />
            )}

            {activeTab === 'dashboard' && (
              <CumulativeDashboard
                records={store.records}
                customDhikr={store.customDhikr}
                selectedDate={selectedDate}
                language={language}
                onNavigateToDate={handleNavigateToDate}
                onUpdatePrayer={handleUpdatePrayer}
              />
            )}
          </motion.div>
        </main>

        {/* Desktop Quiet Footer */}
        <footer className="hidden lg:block border-t border-stone-200/80 dark:border-emerald-950/60 py-5 px-8 text-xs text-stone-500 dark:text-stone-400">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <span>{t.footerTagline}</span>
            <span>{t.footerLocalNote}</span>
          </div>
        </footer>

        {/* Mobile Fixed Bottom Tab Bar (56px, 4 concise tabs) */}
        <nav
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 theme-glass backdrop-blur-sm will-change-transform border-t pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
          aria-label="Mobile bottom navigation"
        >
          <div className="grid grid-cols-4 h-14 items-center">
            <button
              type="button"
              onClick={() => setActiveTab('prayers')}
              className={`relative h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                activeTab === 'prayers'
                  ? 'text-emerald-900 dark:text-amber-300 font-semibold'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              {activeTab === 'prayers' && (
                <span className="absolute top-0 inset-x-4 h-0.5 bg-amber-600 dark:bg-amber-400 rounded-full" />
              )}
              <BookMarked className="w-5 h-5" strokeWidth={activeTab === 'prayers' ? 2.25 : 1.75} />
              <span className="text-[11px] tracking-tight whitespace-nowrap">{t.mobilePrayers}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('tasbih')}
              className={`relative h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                activeTab === 'tasbih'
                  ? 'text-emerald-900 dark:text-amber-300 font-semibold'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              {activeTab === 'tasbih' && (
                <span className="absolute top-0 inset-x-4 h-0.5 bg-amber-600 dark:bg-amber-400 rounded-full" />
              )}
              <CircleDot className="w-5 h-5" strokeWidth={activeTab === 'tasbih' ? 2.25 : 1.75} />
              <span className="text-[11px] tracking-tight whitespace-nowrap">{t.mobileTasbih}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('toolkit')}
              className={`relative h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                activeTab === 'toolkit'
                  ? 'text-emerald-900 dark:text-amber-300 font-semibold'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              {activeTab === 'toolkit' && (
                <span className="absolute top-0 inset-x-4 h-0.5 bg-amber-600 dark:bg-amber-400 rounded-full" />
              )}
              <BookOpenCheck className="w-5 h-5" strokeWidth={activeTab === 'toolkit' ? 2.25 : 1.75} />
              <span className="text-[11px] tracking-tight whitespace-nowrap">{t.mobileToolkit}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`relative h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                activeTab === 'dashboard'
                  ? 'text-emerald-900 dark:text-amber-300 font-semibold'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              {activeTab === 'dashboard' && (
                <span className="absolute top-0 inset-x-4 h-0.5 bg-amber-600 dark:bg-amber-400 rounded-full" />
              )}
              <BarChart3 className="w-5 h-5" strokeWidth={activeTab === 'dashboard' ? 2.25 : 1.75} />
              <span className="text-[11px] tracking-tight whitespace-nowrap">{t.mobileDashboard}</span>
            </button>
          </div>
        </nav>

        {/* Preferences & Indefinite Backup Modal */}
        <DataBackupModal
          isOpen={isBackupOpen}
          onClose={() => setIsBackupOpen(false)}
          store={store}
          user={user}
          onToggleTheme={handleToggleTheme}
          onSetBgTheme={handleSetBgTheme}
          onToggleSound={handleToggleSound}
          onSetLanguage={handleSetLanguage}
          onImportStore={handleImportStore}
          onClearAllData={handleClearAllData}
          onOpenShare={() => setIsShareOpen(true)}
          onOpenAccount={() => setIsAccountOpen(true)}
        />

        {/* Share App & Milestone Card Modal */}
        <ShareAppModal
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          store={store}
          selectedDate={selectedDate}
        />

        {/* Cloud Account & Sync Modal */}
        <AccountModal
          isOpen={isAccountOpen}
          onClose={() => setIsAccountOpen(false)}
          user={user}
          language={language}
          recordsCount={Object.keys(store.records).length}
          isSyncing={isSyncing}
          onSignInWithGoogle={handleSignInWithGoogle}
          onSignOut={handleSignOut}
          onManualSync={handleManualSync}
        />

        {/* Slide-Over App Navigation Menu Drawer */}
        <AppMenuDrawer
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          activeTab={activeTab}
          toolkitSubTab={toolkitSubTab}
          selectedDate={selectedDate}
          store={store}
          user={user}
          onNavigateTab={(tab) => {
            setActiveTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateToolkit={(sub) => {
            setToolkitSubTab(sub);
            setActiveTab('toolkit');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenAccount={() => setIsAccountOpen(true)}
          onOpenShare={() => setIsShareOpen(true)}
          onOpenBackup={() => setIsBackupOpen(true)}
          onSetLanguage={handleSetLanguage}
          onSetBgTheme={handleSetBgTheme}
          onToggleTheme={handleToggleTheme}
          onToggleSound={handleToggleSound}
        />
      </div>
    </MotionConfig>
  );
}
