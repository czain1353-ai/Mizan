import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BackgroundThemeId,
  BG_THEMES_META,
  CompanionPreferences,
  CompanionStore,
  CustomDhikrItem,
  DailyRecord,
  PRAYERS_META,
  PrayerName,
  PrayerStatus,
  QadaUmriState,
  QuranKhatamState,
} from '../types/companion';
import { createEmptyDailyRecord } from './storage';

const clampInt = (val: unknown, min: number, max: number): number => {
  if (typeof val !== 'number' || !Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.floor(val)));
};

const VALID_BG_THEMES = new Set<BackgroundThemeId>(BG_THEMES_META.map((t) => t.id));

function sanitizePreferencesForCloud(prefs: CompanionPreferences): CompanionPreferences {
  const bgTheme: BackgroundThemeId =
    prefs.bgTheme && VALID_BG_THEMES.has(prefs.bgTheme) ? prefs.bgTheme : 'emerald';

  return {
    theme: prefs.theme === 'dark' ? 'dark' : 'light',
    bgTheme,
    soundEnabled: prefs.soundEnabled !== false,
    dailyDhikrTarget: clampInt(prefs.dailyDhikrTarget, 1, 100000),
    language: prefs.language === 'ur' ? 'ur' : 'en',
    prayerLocation: {
      cityId: String(prefs.prayerLocation?.cityId || 'karachi').slice(0, 40),
      name: String(prefs.prayerLocation?.name || 'Karachi').slice(0, 80),
      lat: Math.max(-90, Math.min(90, Number(prefs.prayerLocation?.lat) || 24.8607)),
      lng: Math.max(-180, Math.min(180, Number(prefs.prayerLocation?.lng) || 67.0011)),
      method: prefs.prayerLocation?.method || 'karachi',
      asrJuristic: prefs.prayerLocation?.asrJuristic === 'standard' ? 'standard' : 'hanafi',
    },
  };
}

function sanitizeQadaForCloud(qada: QadaUmriState): QadaUmriState {
  const targets = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 } as Record<PrayerName, number>;
  const completed = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 } as Record<PrayerName, number>;
  for (const p of PRAYERS_META) {
    targets[p.id] = clampInt(qada?.targets?.[p.id], 0, 50000);
    completed[p.id] = clampInt(qada?.completed?.[p.id], 0, 50000);
  }
  return { targets, completed };
}

function sanitizeQuranForCloud(quran: QuranKhatamState): QuranKhatamState {
  const uniqueJuz = Array.from(
    new Set(
      (quran?.completedJuz || [])
        .map((j) => clampInt(j, 1, 30))
        .filter((j) => j >= 1 && j <= 30)
    )
  )
    .sort((a, b) => a - b)
    .slice(0, 30);
  return {
    completedJuz: uniqueJuz,
    khatamCount: clampInt(quran?.khatamCount, 0, 5000),
  };
}

function sanitizeMapCounts(raw: Record<string, number> | undefined, maxEntries = 30): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw).slice(0, maxEntries)) {
    const cleanKey = String(k).slice(0, 64);
    if (cleanKey) {
      out[cleanKey] = clampInt(v, 0, 1000000);
    }
  }
  return out;
}

function buildDailyRecordPayload(uid: string, record: DailyRecord) {
  const cleanPrayers: Record<string, { status: PrayerStatus; updatedAt?: string }> = {};
  for (const p of PRAYERS_META) {
    const entry = record.prayers[p.id];
    const status: PrayerStatus =
      entry?.status === 'prayed' || entry?.status === 'missed' || entry?.status === 'qada'
        ? entry.status
        : 'pending';
    cleanPrayers[p.id] = entry?.updatedAt
      ? { status, updatedAt: String(entry.updatedAt).slice(0, 40) }
      : { status };
  }

  return {
    uid,
    date: record.date,
    prayers: cleanPrayers,
    dhikr: {
      subhanallah: clampInt(record.dhikr?.subhanallah, 0, 1000000),
      alhamdulillah: clampInt(record.dhikr?.alhamdulillah, 0, 1000000),
      allahuakbar: clampInt(record.dhikr?.allahuakbar, 0, 1000000),
      durood: clampInt(record.dhikr?.durood, 0, 1000000),
    },
    customDhikr: sanitizeMapCounts(record.customDhikr, 30),
    azkar: sanitizeMapCounts(record.azkar, 30),
    quranPages: clampInt(record.quranPages, 0, 5000),
    note: String(record.note || '').slice(0, 2000),
    updatedAt: serverTimestamp(),
  };
}

function buildUserIdentityFields(user: User) {
  return {
    displayName: String(user.displayName || user.email?.split('@')[0] || 'Mizan User').slice(0, 100),
    email: String(user.email || '').slice(0, 160),
    photoURL: String(user.photoURL || '').slice(0, 500),
  };
}

export async function bootstrapUserAndSyncLocal(
  user: User,
  localStore: CompanionStore
): Promise<void> {
  if (!user.emailVerified) return;
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const identity = buildUserIdentityFields(user);

  let existingSnap;
  try {
    existingSnap = await getDoc(userRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  if (!existingSnap.exists()) {
    try {
      await setDoc(userRef, {
        uid: user.uid,
        ...identity,
        preferences: sanitizePreferencesForCloud(localStore.preferences),
        qadaUmri: sanitizeQadaForCloud(localStore.qadaUmri),
        quranKhatam: sanitizeQuranForCloud(localStore.quranKhatam),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, userPath);
    }
  } else {
    // Ensure identity fields stay fresh
    try {
      await updateDoc(userRef, {
        ...identity,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, userPath);
    }
  }

  // Merge any local customDhikr items that don't yet exist in cloud
  const customPath = `users/${user.uid}/customDhikr`;
  let existingCustomIds = new Set<string>();
  try {
    const customSnap = await getDocs(
      query(collection(db, 'users', user.uid, 'customDhikr'), where('uid', '==', user.uid))
    );
    existingCustomIds = new Set(customSnap.docs.map((d) => d.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, customPath);
  }

  for (const item of localStore.customDhikr) {
    if (!existingCustomIds.has(item.id)) {
      const itemPath = `${customPath}/${item.id}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'customDhikr', item.id), {
          uid: user.uid,
          id: item.id.slice(0, 64),
          name: item.name.trim().slice(0, 60) || 'Wazifa',
          arabic: String(item.arabic || '').slice(0, 120),
          dailyTarget: clampInt(item.dailyTarget, 1, 10000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, itemPath);
      }
    }
  }

  // Merge any local daily records that don't yet exist in cloud
  const recordsPath = `users/${user.uid}/dailyRecords`;
  let existingDateKeys = new Set<string>();
  try {
    const recSnap = await getDocs(
      query(collection(db, 'users', user.uid, 'dailyRecords'), where('uid', '==', user.uid))
    );
    existingDateKeys = new Set(recSnap.docs.map((d) => d.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, recordsPath);
  }

  const missingLocalRecords = Object.values(localStore.records).filter(
    (rec) => /^\d{4}-\d{2}-\d{2}$/.test(rec.date) && !existingDateKeys.has(rec.date)
  );

  // Batch writes (max 400 per batch)
  for (let i = 0; i < missingLocalRecords.length; i += 400) {
    const chunk = missingLocalRecords.slice(i, i + 400);
    const batch = writeBatch(db);
    for (const rec of chunk) {
      const ref = doc(db, 'users', user.uid, 'dailyRecords', rec.date);
      batch.set(ref, buildDailyRecordPayload(user.uid, rec));
    }
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, recordsPath);
    }
  }
}

export async function syncProfileToCloud(user: User, store: CompanionStore): Promise<void> {
  if (!user.emailVerified) return;
  const userPath = `users/${user.uid}`;
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      ...buildUserIdentityFields(user),
      preferences: sanitizePreferencesForCloud(store.preferences),
      qadaUmri: sanitizeQadaForCloud(store.qadaUmri),
      quranKhatam: sanitizeQuranForCloud(store.quranKhatam),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function syncDailyRecordToCloud(uid: string, record: DailyRecord): Promise<void> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(record.date)) return;
  const path = `users/${uid}/dailyRecords/${record.date}`;
  try {
    await setDoc(doc(db, 'users', uid, 'dailyRecords', record.date), buildDailyRecordPayload(uid, record));
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function createCustomDhikrInCloud(uid: string, item: CustomDhikrItem): Promise<void> {
  const path = `users/${uid}/customDhikr/${item.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'customDhikr', item.id), {
      uid,
      id: item.id.slice(0, 64),
      name: item.name.trim().slice(0, 60) || 'Wazifa',
      arabic: String(item.arabic || '').slice(0, 120),
      dailyTarget: clampInt(item.dailyTarget, 1, 10000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteCustomDhikrFromCloud(uid: string, customId: string): Promise<void> {
  const path = `users/${uid}/customDhikr/${customId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'customDhikr', customId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export interface CloudSyncCallbacks {
  onProfileData: (data: {
    preferences?: CompanionPreferences;
    qadaUmri?: QadaUmriState;
    quranKhatam?: QuranKhatamState;
  }) => void;
  onRecordsData: (records: Record<string, DailyRecord>) => void;
  onCustomDhikrData: (items: CustomDhikrItem[]) => void;
}

export function subscribeToCloudSync(uid: string, callbacks: CloudSyncCallbacks): () => void {
  const userPath = `users/${uid}`;
  const unsubProfile = onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      callbacks.onProfileData({
        preferences: d.preferences as CompanionPreferences | undefined,
        qadaUmri: d.qadaUmri as QadaUmriState | undefined,
        quranKhatam: d.quranKhatam as QuranKhatamState | undefined,
      });
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, userPath);
    }
  );

  const recordsPath = `users/${uid}/dailyRecords`;
  const unsubRecords = onSnapshot(
    query(collection(db, 'users', uid, 'dailyRecords'), where('uid', '==', uid)),
    (snapshot) => {
      const nextRecords: Record<string, DailyRecord> = {};
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        const dateKey = docSnap.id;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;
        const base = createEmptyDailyRecord(dateKey);
        const ts = d.updatedAt as Timestamp | undefined;
        nextRecords[dateKey] = {
          ...base,
          prayers: (d.prayers as DailyRecord['prayers']) || base.prayers,
          dhikr: (d.dhikr as DailyRecord['dhikr']) || base.dhikr,
          customDhikr: (d.customDhikr as Record<string, number>) || {},
          azkar: (d.azkar as Record<string, number>) || {},
          quranPages: typeof d.quranPages === 'number' ? d.quranPages : 0,
          note: typeof d.note === 'string' ? d.note : '',
          updatedAt: ts && typeof ts.toDate === 'function' ? ts.toDate().toISOString() : base.updatedAt,
        };
      });
      callbacks.onRecordsData(nextRecords);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, recordsPath);
    }
  );

  const customPath = `users/${uid}/customDhikr`;
  const unsubCustom = onSnapshot(
    query(collection(db, 'users', uid, 'customDhikr'), where('uid', '==', uid)),
    (snapshot) => {
      const items: CustomDhikrItem[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        items.push({
          id: docSnap.id,
          name: String(d.name || ''),
          arabic: d.arabic ? String(d.arabic) : undefined,
          dailyTarget: typeof d.dailyTarget === 'number' ? d.dailyTarget : 100,
        });
      });
      callbacks.onCustomDhikrData(items);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, customPath);
    }
  );

  return () => {
    unsubProfile();
    unsubRecords();
    unsubCustom();
  };
}
