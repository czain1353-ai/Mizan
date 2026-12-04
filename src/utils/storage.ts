import {
  BackgroundThemeId,
  BG_THEMES_META,
  CompanionStore,
  DailyDhikr,
  DailyPrayers,
  DailyRecord,
  DhikrType,
  PrayerName,
  PrayerStatus,
} from '../types/companion';

const LOCAL_STORAGE_KEY = 'mizan_companion_store_v1';
const IDB_NAME = 'mizan_companion_db';
const IDB_VERSION = 1;
const IDB_STORE = 'companion_state';
const IDB_RECORD_KEY = 'primary_store';

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + deltaDays);
  return getLocalDateKey(date);
}

export function formatGregorianDate(dateKey: string, language: 'en' | 'ur' = 'en'): string {
  const date = parseDateKey(dateKey);
  const locale = language === 'ur' ? 'ur-PK' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatHijriDate(dateKey: string, language: 'en' | 'ur' = 'en'): string {
  const date = parseDateKey(dateKey);
  const base = language === 'ur' ? 'ur-PK' : 'en';
  try {
    return new Intl.DateTimeFormat(`${base}-u-ca-islamic-umalqura`, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat(`${base}-u-ca-islamic`, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(date);
    } catch {
      return '';
    }
  }
}

export function createEmptyDailyPrayers(): DailyPrayers {
  return {
    fajr: { status: 'pending' },
    dhuhr: { status: 'pending' },
    asr: { status: 'pending' },
    maghrib: { status: 'pending' },
    isha: { status: 'pending' },
  };
}

export function createEmptyDailyDhikr(): DailyDhikr {
  return {
    subhanallah: 0,
    alhamdulillah: 0,
    allahuakbar: 0,
    durood: 0,
  };
}

export function createEmptyDailyRecord(date: string): DailyRecord {
  return {
    date,
    prayers: createEmptyDailyPrayers(),
    dhikr: createEmptyDailyDhikr(),
    customDhikr: {},
    azkar: {},
    quranPages: 0,
    note: '',
    updatedAt: new Date().toISOString(),
  };
}

export function createDefaultQadaUmri(): CompanionStore['qadaUmri'] {
  return {
    targets: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
    completed: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
  };
}

export function createDefaultStore(): CompanionStore {
  return {
    version: 2,
    records: {},
    customDhikr: [],
    qadaUmri: createDefaultQadaUmri(),
    quranKhatam: {
      completedJuz: [],
      khatamCount: 0,
    },
    preferences: {
      theme: 'light',
      bgTheme: 'emerald',
      soundEnabled: true,
      dailyDhikrTarget: 100,
      language: 'en',
      prayerLocation: {
        cityId: 'karachi',
        name: 'Karachi',
        lat: 24.8607,
        lng: 67.0011,
        method: 'karachi',
        asrJuristic: 'hanafi',
      },
    },
  };
}

function sanitizeStore(raw: unknown): CompanionStore {
  const fallback = createDefaultStore();
  if (!raw || typeof raw !== 'object') return fallback;

  const obj = raw as Partial<CompanionStore>;
  const records: Record<string, DailyRecord> = {};
  const prayerNames: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

  if (obj.records && typeof obj.records === 'object') {
    for (const [dateKey, rec] of Object.entries(obj.records)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !rec || typeof rec !== 'object') continue;
      const base = createEmptyDailyRecord(dateKey);
      const r = rec as Partial<DailyRecord>;

      for (const p of prayerNames) {
        const entry = r.prayers?.[p];
        if (entry && typeof entry === 'object') {
          const validStatuses: PrayerStatus[] = ['pending', 'prayed', 'missed', 'qada'];
          const status = validStatuses.includes(entry.status as PrayerStatus)
            ? (entry.status as PrayerStatus)
            : 'pending';
          base.prayers[p] = {
            status,
            updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : undefined,
          };
        }
      }

      const dhikrNames: DhikrType[] = ['subhanallah', 'alhamdulillah', 'allahuakbar', 'durood'];
      for (const d of dhikrNames) {
        const val = r.dhikr?.[d];
        base.dhikr[d] = typeof val === 'number' && Number.isFinite(val) && val >= 0 ? Math.floor(val) : 0;
      }

      if (r.customDhikr && typeof r.customDhikr === 'object') {
        const customMap: Record<string, number> = {};
        for (const [cId, val] of Object.entries(r.customDhikr)) {
          if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
            customMap[cId] = Math.floor(val);
          }
        }
        base.customDhikr = customMap;
      }

      if (r.azkar && typeof r.azkar === 'object') {
        const azkarMap: Record<string, number> = {};
        for (const [aId, val] of Object.entries(r.azkar)) {
          if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
            azkarMap[aId] = Math.floor(val);
          }
        }
        base.azkar = azkarMap;
      }

      base.quranPages =
        typeof r.quranPages === 'number' && Number.isFinite(r.quranPages) && r.quranPages >= 0
          ? Math.floor(r.quranPages)
          : 0;

      base.note = typeof r.note === 'string' ? r.note : '';
      base.updatedAt = typeof r.updatedAt === 'string' ? r.updatedAt : new Date().toISOString();
      records[dateKey] = base;
    }
  }

  const customDhikr: CompanionStore['customDhikr'] = [];
  if (Array.isArray(obj.customDhikr)) {
    for (const item of obj.customDhikr) {
      if (item && typeof item === 'object' && typeof item.id === 'string' && typeof item.name === 'string') {
        customDhikr.push({
          id: item.id,
          name: item.name.trim().slice(0, 60),
          arabic: typeof item.arabic === 'string' ? item.arabic.trim().slice(0, 80) : undefined,
          dailyTarget:
            typeof item.dailyTarget === 'number' && Number.isFinite(item.dailyTarget) && item.dailyTarget > 0
              ? Math.min(10000, Math.floor(item.dailyTarget))
              : 100,
        });
      }
    }
  }

  const qadaUmri = createDefaultQadaUmri();
  if (obj.qadaUmri && typeof obj.qadaUmri === 'object') {
    for (const p of prayerNames) {
      const tVal = obj.qadaUmri.targets?.[p];
      const cVal = obj.qadaUmri.completed?.[p];
      qadaUmri.targets[p] = typeof tVal === 'number' && Number.isFinite(tVal) && tVal >= 0 ? Math.floor(tVal) : 0;
      qadaUmri.completed[p] = typeof cVal === 'number' && Number.isFinite(cVal) && cVal >= 0 ? Math.floor(cVal) : 0;
    }
  }

  const completedJuzSet = new Set<number>();
  if (obj.quranKhatam && Array.isArray(obj.quranKhatam.completedJuz)) {
    for (const j of obj.quranKhatam.completedJuz) {
      if (typeof j === 'number' && Number.isInteger(j) && j >= 1 && j <= 30) {
        completedJuzSet.add(j);
      }
    }
  }
  const khatamCount =
    obj.quranKhatam &&
    typeof obj.quranKhatam.khatamCount === 'number' &&
    Number.isFinite(obj.quranKhatam.khatamCount) &&
    obj.quranKhatam.khatamCount >= 0
      ? Math.floor(obj.quranKhatam.khatamCount)
      : 0;

  const rawLoc = obj.preferences?.prayerLocation;
  const validMethods = ['karachi', 'mwl', 'isna', 'egypt', 'makkah'] as const;
  const prayerLocation: CompanionStore['preferences']['prayerLocation'] =
    rawLoc &&
    typeof rawLoc === 'object' &&
    typeof rawLoc.lat === 'number' &&
    typeof rawLoc.lng === 'number'
      ? {
          cityId: typeof rawLoc.cityId === 'string' ? rawLoc.cityId : 'custom',
          name: typeof rawLoc.name === 'string' ? rawLoc.name : 'My Location',
          lat: rawLoc.lat,
          lng: rawLoc.lng,
          method: validMethods.includes(rawLoc.method) ? rawLoc.method : 'karachi',
          asrJuristic: rawLoc.asrJuristic === 'standard' ? 'standard' : 'hanafi',
        }
      : fallback.preferences.prayerLocation;

  const validBgThemes = new Set<BackgroundThemeId>(BG_THEMES_META.map((t) => t.id));
  const rawBgTheme = obj.preferences?.bgTheme;
  const bgTheme: BackgroundThemeId =
    rawBgTheme && validBgThemes.has(rawBgTheme) ? rawBgTheme : 'emerald';

  return {
    version: 2,
    records,
    customDhikr,
    qadaUmri,
    quranKhatam: {
      completedJuz: Array.from(completedJuzSet).sort((a, b) => a - b),
      khatamCount,
    },
    preferences: {
      theme: obj.preferences?.theme === 'dark' ? 'dark' : 'light',
      bgTheme,
      soundEnabled: obj.preferences?.soundEnabled !== false,
      dailyDhikrTarget:
        typeof obj.preferences?.dailyDhikrTarget === 'number' && obj.preferences.dailyDhikrTarget > 0
          ? obj.preferences.dailyDhikrTarget
          : 100,
      language: obj.preferences?.language === 'ur' ? 'ur' : 'en',
      prayerLocation,
    },
  };
}

export function loadStoreSync(): CompanionStore {
  if (typeof window === 'undefined') return createDefaultStore();
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createDefaultStore();
    return sanitizeStore(JSON.parse(raw));
  } catch {
    return createDefaultStore();
  }
}

function openCompanionDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadStoreAsync(): Promise<CompanionStore> {
  const local = loadStoreSync();
  try {
    const db = await openCompanionDB();
    const idbData = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_RECORD_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (idbData) {
      const parsedIdb = sanitizeStore(idbData);
      const mergedRecords: Record<string, DailyRecord> = { ...parsedIdb.records };
      for (const [key, rec] of Object.entries(local.records)) {
        const existing = mergedRecords[key];
        if (!existing || rec.updatedAt > existing.updatedAt) {
          mergedRecords[key] = rec;
        }
      }
      return {
        version: 2,
        records: mergedRecords,
        customDhikr: local.customDhikr.length >= parsedIdb.customDhikr.length ? local.customDhikr : parsedIdb.customDhikr,
        qadaUmri: local.qadaUmri,
        quranKhatam: local.quranKhatam,
        preferences: local.preferences,
      };
    }
  } catch {
    // Fallback gracefully to localStorage
  }
  return local;
}

export async function persistStore(store: CompanionStore): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // localStorage quota exceeded; IndexedDB below handles indefinite storage
  }

  try {
    const db = await openCompanionDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const idbStore = tx.objectStore(IDB_STORE);
      idbStore.put(store, IDB_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB errors if disabled in private mode
  }
}

export function parseImportedBackup(jsonString: string): CompanionStore {
  const parsed = JSON.parse(jsonString);
  if (!parsed || typeof parsed !== 'object' || !('records' in parsed)) {
    throw new Error('Invalid Mizan backup file format.');
  }
  return sanitizeStore(parsed);
}

export function getPrayerCompletedCount(record: DailyRecord | undefined): number {
  if (!record) return 0;
  return Object.values(record.prayers).filter(
    (p) => p.status === 'prayed' || p.status === 'qada'
  ).length;
}

export function getPrayerMissedCount(record: DailyRecord | undefined): number {
  if (!record) return 0;
  return Object.values(record.prayers).filter((p) => p.status === 'missed').length;
}

export function getDailyDhikrTotal(record: DailyRecord | undefined): number {
  if (!record) return 0;
  const core =
    (record.dhikr.subhanallah || 0) +
    (record.dhikr.alhamdulillah || 0) +
    (record.dhikr.allahuakbar || 0) +
    (record.dhikr.durood || 0);
  const custom = record.customDhikr
    ? Object.values(record.customDhikr).reduce((sum, val) => sum + (val || 0), 0)
    : 0;
  return core + custom;
}
