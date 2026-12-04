export type PrayerName = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type PrayerStatus = 'pending' | 'prayed' | 'missed' | 'qada';

export type DhikrType = 'subhanallah' | 'alhamdulillah' | 'allahuakbar' | 'durood';

export interface PrayerEntry {
  status: PrayerStatus;
  updatedAt?: string;
}

export type DailyPrayers = Record<PrayerName, PrayerEntry>;

export type DailyDhikr = Record<DhikrType, number>;

export interface CustomDhikrItem {
  id: string;
  name: string;
  arabic?: string;
  dailyTarget: number;
}

export type CalcMethodId = 'karachi' | 'mwl' | 'isna' | 'egypt' | 'makkah';

export interface PrayerLocationPrefs {
  cityId: string;
  name: string;
  lat: number;
  lng: number;
  method: CalcMethodId;
  asrJuristic: 'standard' | 'hanafi';
}

export interface QadaUmriState {
  targets: Record<PrayerName, number>;
  completed: Record<PrayerName, number>;
}

export interface QuranKhatamState {
  completedJuz: number[]; // 1..30
  khatamCount: number;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD in local time
  prayers: DailyPrayers;
  dhikr: DailyDhikr;
  customDhikr?: Record<string, number>;
  azkar?: Record<string, number>;
  quranPages?: number;
  note?: string;
  updatedAt: string;
}

export type AppLanguage = 'en' | 'ur';

export type BackgroundThemeId = 'emerald' | 'gold' | 'sapphire' | 'rose' | 'slate';

export interface BackgroundThemeMeta {
  id: BackgroundThemeId;
  lightBg: string;
  lightAccent: string;
  darkBg: string;
  darkAccent: string;
}

export const BG_THEMES_META: BackgroundThemeMeta[] = [
  {
    id: 'emerald',
    lightBg: '#EAE6DA',
    lightAccent: '#0F5132',
    darkBg: '#060D0B',
    darkAccent: '#10B981',
  },
  {
    id: 'gold',
    lightBg: '#F4EAD2',
    lightAccent: '#B47616',
    darkBg: '#120E07',
    darkAccent: '#F59E0B',
  },
  {
    id: 'sapphire',
    lightBg: '#DFE8F5',
    lightAccent: '#1E4D8C',
    darkBg: '#060B16',
    darkAccent: '#38BDF8',
  },
  {
    id: 'rose',
    lightBg: '#F2DFE4',
    lightAccent: '#9F2B48',
    darkBg: '#14090D',
    darkAccent: '#FB7185',
  },
  {
    id: 'slate',
    lightBg: '#E2E6EC',
    lightAccent: '#334155',
    darkBg: '#090B0E',
    darkAccent: '#94A3B8',
  },
];

export interface CompanionPreferences {
  theme: 'light' | 'dark';
  bgTheme?: BackgroundThemeId;
  soundEnabled: boolean;
  dailyDhikrTarget: number;
  language: AppLanguage;
  prayerLocation: PrayerLocationPrefs;
}

export interface CompanionStore {
  version: number;
  records: Record<string, DailyRecord>;
  customDhikr: CustomDhikrItem[];
  qadaUmri: QadaUmriState;
  quranKhatam: QuranKhatamState;
  preferences: CompanionPreferences;
}

export interface PrayerMeta {
  id: PrayerName;
  name: string;
  arabic: string;
  windowLabel: string;
  rakahSummary: string;
}

export interface DhikrMeta {
  id: DhikrType;
  name: string;
  arabic: string;
  meaning: string;
  recommendedDaily: number;
}

export const PRAYERS_META: PrayerMeta[] = [
  {
    id: 'fajr',
    name: 'Fajr',
    arabic: 'الفجر',
    windowLabel: 'Dawn before sunrise',
    rakahSummary: '2 Fard',
  },
  {
    id: 'dhuhr',
    name: 'Dhuhr',
    arabic: 'الظهر',
    windowLabel: 'Midday after zenith',
    rakahSummary: '4 Fard',
  },
  {
    id: 'asr',
    name: 'Asr',
    arabic: 'العصر',
    windowLabel: 'Late afternoon',
    rakahSummary: '4 Fard',
  },
  {
    id: 'maghrib',
    name: 'Maghrib',
    arabic: 'المغرب',
    windowLabel: 'Just after sunset',
    rakahSummary: '3 Fard',
  },
  {
    id: 'isha',
    name: 'Isha',
    arabic: 'العشاء',
    windowLabel: 'Nightfall until dawn',
    rakahSummary: '4 Fard',
  },
];

export const DHIKR_META: DhikrMeta[] = [
  {
    id: 'subhanallah',
    name: 'SubhanAllah',
    arabic: 'سُبْحَانَ اللَّهِ',
    meaning: 'Glory be to Allah',
    recommendedDaily: 33,
  },
  {
    id: 'alhamdulillah',
    name: 'Alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    meaning: 'All praise belongs to Allah',
    recommendedDaily: 33,
  },
  {
    id: 'allahuakbar',
    name: 'Allahu Akbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    meaning: 'Allah is the Greatest',
    recommendedDaily: 34,
  },
  {
    id: 'durood',
    name: 'Durood Sharif',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    meaning: 'Peace & blessings upon the Prophet ﷺ',
    recommendedDaily: 100,
  },
];

export const MILESTONE_NUMBERS = new Set([33, 99, 100, 200, 300, 500, 700, 1000]);
