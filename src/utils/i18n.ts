import { AppLanguage, BackgroundThemeId, DhikrType, PrayerName } from '../types/companion';

export interface Translations {
  brand: string;
  navPrayers: string;
  navTasbih: string;
  navDashboard: string;
  mobilePrayers: string;
  mobileTasbih: string;
  mobileDashboard: string;
  dataAndTheme: string;
  activeDiaryDate: string;
  lightMode: string;
  darkMode: string;
  footerTagline: string;
  footerLocalNote: string;
  shareApp: string;
  shareModalTitle: string;
  shareModalSubtitle: string;
  shareModeInvite: string;
  shareModeProgress: string;
  shareInviteMessage: (url: string) => string;
  shareProgressMessage: (params: {
    date: string;
    prayed: number;
    todayDhikr: number;
    allTimeDhikr: number;
    url: string;
  }) => string;
  shareLinkLabel: string;
  shareMessagePreview: string;
  shareNativeBtn: string;
  shareWhatsappBtn: string;
  shareCopyMessageBtn: string;
  shareCopyLinkBtn: string;
  shareCopiedMsg: string;
  shareCopiedLink: string;
  shareFailedMsg: string;
  shareInstallTipTitle: string;
  shareInstallTipDesc: string;
  shareWithFriendsBtn: string;

  // Prayer Tracker
  todaysPrayerDiary: string;
  upcomingSpecialDate: string;
  historicalDiaryEntry: string;
  heroInstruction: string;
  dailyCompletion: string;
  all5Fulfilled: string;
  missedLabelShort: string;
  remaining: string;
  selectDiaryDate: string;
  jumpToToday: string;
  anyDate: string;
  fiveObligatoryPrayers: string;
  prayerInstruction: string;
  markAllPrayed: string;
  statusPrayed: string;
  statusMissed: string;
  statusQada: string;
  statusPending: string;
  missedNeedsQada: string;
  madeUpQada: string;
  completedLabel: string;
  missedPrayersAlertTitle: (count: number) => string;
  missedPrayersAlertDesc: string;
  dailyReflectionTitle: string;
  dailyReflectionDesc: (dateLabel: string) => string;
  todayWord: string;
  reflectionPlaceholder: string;
  savedAutoNote: string;
  upcomingSacredDays: string;
  hijriCalendar: string;
  tomorrow: string;
  inDays: (n: number) => string;
  diaryStatusKey: string;
  completedOnTime: string;
  needsQadaMakeup: string;
  madeUpLater: string;
  notYetLogged: string;

  // Date Picker
  chooseDiaryDate: string;
  prevMonth: string;
  nextMonth: string;
  regularDailyLog: string;
  goldHighlightsNote: string;
  todayBtn: string;
  weekdaysShort: string[];

  // Tasbih
  dailyTasbihTitle: string;
  loggingForToday: string;
  loggingForDate: (d: string) => string;
  combinedToday: string;
  soundOn: string;
  muted: string;
  totalPrefix: string;
  activeCounter: string;
  milestonePrefix: string;
  tapToCount: string;
  undoMinusOne: string;
  resetBtn: string;
  confirmZero: string;
  quickLogGridTitle: string;
  quickLogGridDesc: (name: string) => string;
  logCountBtn: string;
  all1To1000: string;
  filledLegend: (upto: number) => string;
  goldLegend: string;
  above1000Note: (extra: number) => string;

  // Dashboard
  dashboardTitle: string;
  dashboardSubtitle: string;
  daysRecorded: (n: number) => string;
  totalPrayersFulfilled: string;
  loggedOf: (pct: number, total: string) => string;
  cumulativeDhikr: string;
  avgPerActiveDay: (avg: string) => string;
  fivePrayerStreak: string;
  bestStreak: (n: number) => string;
  dayUnit: (n: number) => string;
  missedPrayersPending: string;
  qadaAndPerfect: (qada: number, perfect: number) => string;
  allTimeDhikrTotals: string;
  accumulatedEverySession: string;
  totalWord: string;
  avgPerDay: (avg: string) => string;
  prayerConsistencyBySalah: string;
  identifyFocus: string;
  fulfilledCount: (n: number) => string;
  missedCountLabel: (n: number) => string;
  consistencyMatrixTitle: string;
  consistencyMatrixDesc: string;
  qadaQueueTitle: string;
  qadaQueueDesc: string;
  pendingCount: (n: number) => string;
  noMissedPrayers: string;
  noMissedPrayersDesc: string;
  markQadaBtn: string;
  accumulatedDailyRecords: string;
  chronologicalHistory: string;
  filterAll: string;
  filterComplete: string;
  filterMissed: string;
  noMatchingRecords: string;
  colDate: string;
  colPrayers: string;
  colTotal: string;
  colAction: string;
  openBtn: string;
  allTimeRow: string;

  // Modal
  modalTitle: string;
  modalSubtitle: (days: number) => string;
  appearanceAndFeedback: string;
  languageLabel: string;
  bgThemeLabel: string;
  bgThemeDesc: string;
  bgThemes: Record<BackgroundThemeId, { name: string; subtitle: string }>;
  alabasterLight: string;
  midnightDark: string;
  tasbihSoundOn: string;
  soundMuted: string;
  portableBackupTitle: string;
  portableBackupDesc: string;
  exportBackup: string;
  restoreBackup: string;
  eraseLocalRecords: string;
  resetArchive: string;
  confirmErase: string;
  backupDownloaded: string;
  backupExportFailed: string;
  restoredDays: (n: number) => string;
  allRecordsCleared: string;

  // Navigation Toolkit
  navToolkit: string;
  mobileToolkit: string;

  // PWA & Offline
  installAppBtn: string;
  installIosBtn: string;
  installAppMenuTitle: string;
  installAppMenuDesc: string;
  installGuideTitle: string;
  installAndroidTitle: string;
  installAndroidSteps: string;
  installWindowsTitle: string;
  installWindowsSteps: string;
  installApkNote: string;
  openStandaloneInstallBtn: string;
  iosInstallTitle: string;
  iosInstallStep1: string;
  iosInstallStep2: string;
  closeBtn: string;
  offlineNotice: string;

  // Prayer Times & Qibla
  prayerTimesTitle: string;
  nextPrayerIn: (name: string) => string;
  useGpsBtn: string;
  locatingGps: string;
  selectCityLabel: string;
  calcMethodLabel: string;
  asrSchoolLabel: string;
  hanafiLabel: string;
  standardLabel: string;
  sunriseLabel: string;
  qiblaDirectionLabel: string;
  distanceToKaaba: (km: string) => string;
  enableCompassBtn: string;
  compassLive: string;
  compassUnsupported: string;
  compassWaiting: string;
  compassNoSensor: string;
  compassNoMagnetometer: string;
  compassPermissionDenied: string;
  compassStalled: string;
  compassCalibrationHint: string;
  compassRelativeNotice: string;
  compassManualHint: string;
  compassFacingLabel: (deg: number, dir: string) => string;
  compassResetNorth: string;
  compassOpenNewTab: string;
  qiblaAlignedLabel: string;
  gpsAccuracyLabel: (meters: number) => string;
  gpsPermissionDeniedMsg: string;
  gpsSignalUnavailableMsg: string;
  gpsTimeoutMsg: string;
  gpsUnsupportedMsg: string;
  atKaabaLabel: string;
  customLocationOption: string;
  customLocationTitle: string;
  customCityNameLabel: string;
  customCityPlaceholder: string;
  searchCityBtn: string;
  searchingCityText: string;
  latitudeLabel: string;
  longitudeLabel: string;
  saveLocationBtn: string;
  cityNotFoundMsg: string;
  invalidCoordsMsg: string;

  // Custom Wazifa
  addCustomWazifa: string;
  customWazifaTitle: string;
  customWazifaName: string;
  customWazifaArabic: string;
  dailyTargetLabel: string;
  quickPresetsLabel: string;
  saveWazifaBtn: string;
  cancelBtn: string;
  deleteWazifaBtn: string;
  customWazifaBadge: string;

  // Worship Toolkit (Qada-e-Umri, Masnoon Azkar, Quran Khatam)
  toolkitPageTitle: string;
  toolkitPageSubtitle: string;
  tabQadaUmri: string;
  tabMasnoonAzkar: string;
  tabQuranKhatam: string;
  qadaUmriTitle: string;
  qadaUmriDesc: string;
  yearsMissed: string;
  monthsMissed: string;
  applyToCalculator: string;
  qadaRemaining: string;
  qadaCompleted: string;
  qadaTotalTarget: string;
  logFullDayQada: string;
  logOneQada: string;
  undoOneQada: string;
  resetQadaBtn: string;
  masnoonAzkarTitle: string;
  masnoonAzkarDesc: string;
  morningAzkar: string;
  eveningAzkar: string;
  azkarCompletedSummary: (done: number, total: number) => string;
  resetTodayAzkar: string;
  quranTrackerTitle: string;
  quranTrackerDesc: string;
  juzWord: (n: number) => string;
  khatamsCompletedLabel: (n: number) => string;
  dailyPagesLabel: string;
  startNewKhatam: string;

  // Status Card Share
  shareModeCard: string;
  cardThemeDaily: string;
  cardThemeStreak: string;
  cardThemeDhikr: string;
  cardThemeQuran: string;
  downloadCardBtn: string;
  shareCardBtn: string;
  cardSavedMsg: string;

  // Account & Cloud Sync
  accountBtnGuest: string;
  accountBtnSynced: string;
  accountModalTitle: string;
  accountGuestTitle: string;
  accountGuestDesc: string;
  accountBenefitSync: string;
  accountBenefitMerge: string;
  accountBenefitOffline: string;
  continueWithGoogleBtn: string;
  signingInText: string;
  cloudConnectedLabel: string;
  syncNowBtn: string;
  syncingText: string;
  syncedSuccessMsg: string;
  signOutBtn: string;
  signOutNote: string;
  authPopupFailedMsg: string;
  manageAccountBtn: string;

  // App Navigation Menu Drawer
  menuBtn: string;
  menuTitle: string;
  menuSectionsLabel: string;
  menuPrefsLabel: string;
  menuToolsLabel: string;
  menuPrayersDesc: string;
  menuTasbihDesc: string;
  menuQadaDesc: string;
  menuAzkarDesc: string;
  menuQuranDesc: string;
  menuDashboardDesc: string;
  menuShareDesc: string;
  menuBackupDesc: string;
  menuTodayPrayersLabel: string;
  menuTodayDhikrLabel: string;
  menuQuranJuzLabel: string;

  // Domain Names
  prayerNames: Record<PrayerName, string>;
  prayerWindows: Record<PrayerName, string>;
  prayerRakahs: Record<PrayerName, string>;
  dhikrNames: Record<DhikrType, string>;
  dhikrMeanings: Record<DhikrType, string>;
}

const EN: Translations = {
  brand: 'Mizan',
  navPrayers: 'Prayer Diary',
  navTasbih: 'Tasbih & 1–1000',
  navDashboard: 'Cumulative Dashboard',
  mobilePrayers: 'Prayers',
  mobileTasbih: 'Tasbih',
  mobileDashboard: 'Dashboard',
  dataAndTheme: 'Data & Theme',
  activeDiaryDate: 'Active Diary Date:',
  lightMode: 'Light Mode',
  darkMode: 'Dark Mode',
  footerTagline: 'Mizan — Islamic Daily Companion',
  footerLocalNote: 'All prayer & dhikr records persist locally on your device',
  shareApp: 'Share App',
  shareModalTitle: 'Share Mizan Companion',
  shareModalSubtitle: 'Invite family, friends, or your masjid community — Sadaqah Jariyah',
  shareModeInvite: 'App Invitation',
  shareModeProgress: 'Share My Progress',
  shareInviteMessage: (url) =>
    `Assalamu Alaikum! Try Mizan — a peaceful Islamic Daily Companion for tracking 5 daily prayers, Qada, and 1–1000 daily Tasbih (available in English & Urdu).\n\nOpen here: ${url}`,
  shareProgressMessage: ({ date, prayed, todayDhikr, allTimeDhikr, url }) =>
    `Alhamdulillah! My Mizan Daily Companion update (${date}):\n• Prayers logged: ${prayed}/5\n• Today's Tasbih: ${todayDhikr.toLocaleString()}\n• All-time Dhikr: ${allTimeDhikr.toLocaleString()}\n\nTrack yours here: ${url}`,
  shareLinkLabel: 'Direct App Link',
  shareMessagePreview: 'Message Preview',
  shareNativeBtn: 'Share via Device Menu',
  shareWhatsappBtn: 'Send on WhatsApp',
  shareCopyMessageBtn: 'Copy Invite Message',
  shareCopyLinkBtn: 'Copy Link',
  shareCopiedMsg: 'Invitation message copied to clipboard.',
  shareCopiedLink: 'App link copied to clipboard.',
  shareFailedMsg: 'Could not copy automatically — please select and copy the text above.',
  shareInstallTipTitle: 'Works Like a Mobile App',
  shareInstallTipDesc:
    'Anyone opening this link on Android Chrome or iPhone Safari can tap "Add to Home Screen" to use it like a regular app.',
  shareWithFriendsBtn: 'Share App with Family & Friends',

  todaysPrayerDiary: 'Today’s Prayer Diary',
  upcomingSpecialDate: 'Upcoming Special Date',
  historicalDiaryEntry: 'Historical Diary Entry',
  heroInstruction:
    'Tap any prayer below to mark it completed, or flag missed prayers to follow up with Qada.',
  dailyCompletion: 'Daily Completion',
  all5Fulfilled: 'All 5 fulfilled',
  missedLabelShort: 'missed',
  remaining: 'remaining',
  selectDiaryDate: 'Select Diary Date',
  jumpToToday: 'Jump to Today',
  anyDate: 'Any Date',
  fiveObligatoryPrayers: 'Five Obligatory Prayers',
  prayerInstruction: 'Click a prayer row to toggle status, or choose a state directly.',
  markAllPrayed: 'Mark All Prayed',
  statusPrayed: 'Prayed',
  statusMissed: 'Missed',
  statusQada: 'Qada',
  statusPending: 'Pending',
  missedNeedsQada: 'Missed — needs Qada',
  madeUpQada: 'Made up (Qada)',
  completedLabel: 'Completed',
  missedPrayersAlertTitle: (count) =>
    `${count} Missed ${count === 1 ? 'Prayer' : 'Prayers'} Recorded`,
  missedPrayersAlertDesc:
    'When you make up a missed prayer, tap Qada on that row to log its completion in your permanent record.',
  dailyReflectionTitle: 'Daily Reflection & Notes',
  dailyReflectionDesc: (dateLabel) =>
    `Jot down khushu reflections, Quran reading pages, or duaa intentions for ${dateLabel}.`,
  todayWord: 'today',
  reflectionPlaceholder: 'Write a brief reflection for your diary...',
  savedAutoNote: 'Saved automatically to your local diary archive',
  upcomingSacredDays: 'Upcoming Sacred Days',
  hijriCalendar: 'Hijri Calendar',
  tomorrow: 'Tomorrow',
  inDays: (n) => `In ${n}d`,
  diaryStatusKey: 'Diary Status Key',
  completedOnTime: 'Completed on time',
  needsQadaMakeup: 'Needs Qada makeup',
  madeUpLater: 'Made up later',
  notYetLogged: 'Not yet logged',

  chooseDiaryDate: 'Choose diary date',
  prevMonth: 'Previous month',
  nextMonth: 'Next month',
  regularDailyLog: 'Regular daily log',
  goldHighlightsNote: 'Gold highlights: Special Islamic days',
  todayBtn: 'Today',
  weekdaysShort: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],

  dailyTasbihTitle: 'Daily Tasbih & Dhikr',
  loggingForToday: 'Logging for Today',
  loggingForDate: (d) => `Logging for ${d}`,
  combinedToday: 'Combined Today:',
  soundOn: 'Sound On',
  muted: 'Muted',
  totalPrefix: 'Total:',
  activeCounter: 'Active Counter',
  milestonePrefix: 'Milestone:',
  tapToCount: 'Tap to Count +1',
  undoMinusOne: 'Undo -1',
  resetBtn: 'Reset',
  confirmZero: 'Confirm 0',
  quickLogGridTitle: '1 to 1000 Quick-Log Grid',
  quickLogGridDesc: (name) =>
    `Tap any number from 1 to 1000 to instantly record your daily ${name} count.`,
  logCountBtn: 'Log Count',
  all1To1000: 'All 1–1000',
  filledLegend: (upto) => `Filled: Logged count (1–${upto})`,
  goldLegend: 'Gold marker: Sunnah/century milestones (33, 99, 100, 500, 1000)',
  above1000Note: (extra) => `+${extra} above 1,000 today`,

  dashboardTitle: 'Cumulative Progress & Consistency',
  dashboardSubtitle:
    'All daily prayer logs and dhikr counts accumulate indefinitely in your persistent local ledger.',
  daysRecorded: (n) => `${n} ${n === 1 ? 'day' : 'days'} recorded`,
  totalPrayersFulfilled: 'Total Prayers Fulfilled',
  loggedOf: (pct, total) => `${pct}% of ${total} logged`,
  cumulativeDhikr: 'Cumulative Dhikr',
  avgPerActiveDay: (avg) => `Avg ${avg} / active day`,
  fivePrayerStreak: '5/5 Prayer Streak',
  bestStreak: (n) => `Best streak: ${n} ${n === 1 ? 'day' : 'days'}`,
  dayUnit: (n) => (n === 1 ? 'day' : 'days'),
  missedPrayersPending: 'Missed Prayers Pending',
  qadaAndPerfect: (qada, perfect) => `${qada} Qada made up · ${perfect} perfect days`,
  allTimeDhikrTotals: 'All-Time Dhikr Totals',
  accumulatedEverySession: 'Accumulated count across every session',
  totalWord: 'total',
  avgPerDay: (avg) => `Avg ${avg} / day`,
  prayerConsistencyBySalah: 'Prayer Consistency by Salah',
  identifyFocus: 'Identify which prayers are strongest and which need focus',
  fulfilledCount: (n) => `${n} fulfilled`,
  missedCountLabel: (n) => `${n} missed`,
  consistencyMatrixTitle: '12-Week Consistency Matrix',
  consistencyMatrixDesc: 'Tap any day square to inspect or update its prayer diary entry',
  qadaQueueTitle: 'Missed Prayers (Qada Queue)',
  qadaQueueDesc: 'Prayers marked missed across all dates',
  pendingCount: (n) => `${n} pending`,
  noMissedPrayers: 'No pending missed prayers',
  noMissedPrayersDesc:
    'Every prayer marked as missed will appear here until you complete its Qada.',
  markQadaBtn: 'Mark Qada',
  accumulatedDailyRecords: 'Accumulated Daily Records',
  chronologicalHistory: 'Complete chronological log of your worship history',
  filterAll: 'All',
  filterComplete: '5/5 Days',
  filterMissed: 'Has Missed',
  noMatchingRecords:
    'No daily records match this filter yet. Start logging prayers or tasbih to build your permanent archive.',
  colDate: 'Date',
  colPrayers: 'Prayers',
  colTotal: 'Day Total',
  colAction: 'Action',
  openBtn: 'Open',
  allTimeRow: 'All-Time',

  modalTitle: 'Preferences & Data Archive',
  modalSubtitle: (days) => `${days} ${days === 1 ? 'day' : 'days'} stored locally in IndexedDB`,
  appearanceAndFeedback: 'Appearance, Language & Sound',
  languageLabel: 'App Language',
  bgThemeLabel: 'Background Color Theme',
  bgThemeDesc: 'Transform the canvas, lattice & card palette',
  bgThemes: {
    emerald: { name: 'Madinah Emerald', subtitle: 'Alabaster & Deep Green' },
    gold: { name: 'Haramain Gold', subtitle: 'Sandstone & Amber' },
    sapphire: { name: 'Quba Sapphire', subtitle: 'Marble & Celestial Blue' },
    rose: { name: 'Andalusian Rose', subtitle: 'Rose Stone & Garnet' },
    slate: { name: 'Aqsa Obsidian', subtitle: 'Silver Ashlar & Slate' },
  },
  alabasterLight: 'Alabaster Light',
  midnightDark: 'Midnight Dark',
  tasbihSoundOn: 'Tasbih Sound On',
  soundMuted: 'Sound Muted',
  portableBackupTitle: 'Portable Backup (JSON)',
  portableBackupDesc:
    'Your records accumulate indefinitely on this device. Export a JSON snapshot anytime to transfer or archive your long-term worship history.',
  exportBackup: 'Export Backup',
  restoreBackup: 'Restore Backup',
  eraseLocalRecords: 'Erase all local records',
  resetArchive: 'Reset Archive',
  confirmErase: 'Confirm Erase',
  backupDownloaded: 'Backup JSON downloaded.',
  backupExportFailed: 'Failed to export backup file.',
  restoredDays: (n) => `Restored ${n} diary days.`,
  allRecordsCleared: 'All local records cleared.',

  navToolkit: 'Toolkit & Quran',
  mobileToolkit: 'Toolkit',

  installAppBtn: 'Install App',
  installIosBtn: 'Install on iPhone',
  installAppMenuTitle: 'Install App (Android & Windows)',
  installAppMenuDesc: 'Add as offline app on phone or PC',
  installGuideTitle: 'Install Mizan on Android & Windows',
  installAndroidTitle: 'Android (Chrome / Edge)',
  installAndroidSteps: 'Tap the browser menu (⋮) -> "Install app" or "Add to Home screen" -> Install.',
  installWindowsTitle: 'Windows PC (Chrome / Edge)',
  installWindowsSteps:
    'Click the Install icon in the address bar (or Menu -> Apps -> "Install this site as an app").',
  installApkNote:
    'Note: Web apps install directly on Android & Windows without an .apk/.exe file. Building a standalone .apk requires external Android packaging (e.g. PWABuilder or Capacitor) from your deployed URL.',
  openStandaloneInstallBtn: 'Open App in Standalone Tab to Install',
  iosInstallTitle: 'Install Mizan on iPhone / iPad',
  iosInstallStep1: '1. Tap the Share button in the Safari toolbar.',
  iosInstallStep2: '2. Scroll down and tap "Add to Home Screen".',
  closeBtn: 'Close',
  offlineNotice: 'Offline Mode — Saved records & tools work locally',

  prayerTimesTitle: 'Prayer Times & Qibla',
  nextPrayerIn: (name) => `Next: ${name} in`,
  useGpsBtn: 'Use GPS',
  locatingGps: 'Locating...',
  selectCityLabel: 'City',
  calcMethodLabel: 'Method',
  asrSchoolLabel: 'Asr School',
  hanafiLabel: 'Hanafi (2x)',
  standardLabel: 'Standard (1x)',
  sunriseLabel: 'Sunrise',
  qiblaDirectionLabel: 'Qibla Direction',
  distanceToKaaba: (km) => `${km} km to Makkah`,
  enableCompassBtn: 'Live Compass',
  compassLive: 'Live Compass On',
  compassUnsupported: 'Face top of phone toward the bearing shown above',
  compassWaiting: 'Calibrating sensor...',
  compassNoSensor: 'No compass sensor here — drag dial or slider below to align North (N).',
  compassNoMagnetometer:
    'Compass sensor (magnetometer) is unavailable here. Use the exact Qibla bearing above or align North (N) manually below.',
  compassPermissionDenied:
    'Compass sensor permission denied. Allow Motion & Orientation access in your browser settings.',
  compassStalled: 'Compass sensor stopped updating. Tap Live Compass to restart.',
  compassCalibrationHint: 'Move phone in a figure-8 motion for best compass accuracy.',
  compassRelativeNotice: 'Gyro active — drag slider to match North (N) if needed.',
  compassManualHint: 'Drag dial or adjust North (N) to preview Qibla direction',
  compassFacingLabel: (deg, dir) => `Facing ${deg}° ${dir}`,
  compassResetNorth: 'Reset N',
  compassOpenNewTab: 'Open directly in browser for phone sensor',
  qiblaAlignedLabel: 'Facing Qibla',
  gpsAccuracyLabel: (meters) => `±${Math.round(meters)}m GPS`,
  gpsPermissionDeniedMsg:
    'Location permission denied — allow Location in browser settings or pick your city below.',
  gpsSignalUnavailableMsg:
    'GPS signal unavailable — turn on device Location/GPS or select your city below.',
  gpsTimeoutMsg: 'GPS signal timed out — try outdoors/near a window or select your city below.',
  gpsUnsupportedMsg: 'GPS is not supported in this browser — select your city below.',
  atKaabaLabel: 'At Masjid al-Haram (Kaaba)',
  customLocationOption: '+ Custom Location...',
  customLocationTitle: 'Custom City or Coordinates',
  customCityNameLabel: 'City / Town Name',
  customCityPlaceholder: 'e.g. Pakpattan, Multan, Sahiwal',
  searchCityBtn: 'Find City',
  searchingCityText: 'Searching...',
  latitudeLabel: 'Latitude',
  longitudeLabel: 'Longitude',
  saveLocationBtn: 'Apply Location',
  cityNotFoundMsg: 'Could not find city online — enter Latitude & Longitude manually below.',
  invalidCoordsMsg: 'Enter valid coordinates (Latitude -90 to 90, Longitude -180 to 180).',

  addCustomWazifa: '+ Add Wazifa',
  customWazifaTitle: 'Add Custom Dhikr / Wazifa',
  customWazifaName: 'Wazifa or Dua Name',
  customWazifaArabic: 'Arabic Text (optional)',
  dailyTargetLabel: 'Daily Target',
  quickPresetsLabel: 'Quick Presets',
  saveWazifaBtn: 'Add to Tasbih',
  cancelBtn: 'Cancel',
  deleteWazifaBtn: 'Remove',
  customWazifaBadge: 'Personal Wazifa',

  toolkitPageTitle: 'Worship Toolkit & Quran',
  toolkitPageSubtitle:
    'Calculate and make up Qada-e-Umri, complete Masnoon morning & evening Azkar, and track your 30-Juz Quran Khatam.',
  tabQadaUmri: 'Qada-e-Umri',
  tabMasnoonAzkar: 'Morning & Evening Azkar',
  tabQuranKhatam: 'Quran 30 Juz',
  qadaUmriTitle: 'Qada-e-Umri Calculator & Tracker',
  qadaUmriDesc:
    'Estimate missed prayers from previous years and gradually fulfill them day by day.',
  yearsMissed: 'Years Missed',
  monthsMissed: 'Extra Months',
  applyToCalculator: 'Calculate & Set Targets',
  qadaRemaining: 'Remaining',
  qadaCompleted: 'Fulfilled',
  qadaTotalTarget: 'Target',
  logFullDayQada: 'Log Full Day (+1 Each)',
  logOneQada: '+1 Qada',
  undoOneQada: '-1',
  resetQadaBtn: 'Reset',
  masnoonAzkarTitle: 'Masnoon Morning & Evening Azkar',
  masnoonAzkarDesc:
    'Authentic daily supplications for protection, barakah, and peace of heart.',
  morningAzkar: 'Morning (Subah)',
  eveningAzkar: 'Evening (Shaam)',
  azkarCompletedSummary: (done, total) => `${done} of ${total} completed`,
  resetTodayAzkar: 'Reset Today',
  quranTrackerTitle: 'Quran Khatam (30 Juz) & Daily Pages',
  quranTrackerDesc:
    'Tap any Juz (Para) you have completed. All progress persists indefinitely.',
  juzWord: (n) => `Juz ${n}`,
  khatamsCompletedLabel: (n) => `${n} Khatam completed`,
  dailyPagesLabel: 'Pages Read Today',
  startNewKhatam: 'Complete & Start New Khatam',

  shareModeCard: 'Status Card (Image)',
  cardThemeDaily: 'Daily Ibadah',
  cardThemeStreak: 'Prayer Streak',
  cardThemeDhikr: 'Total Dhikr',
  cardThemeQuran: 'Quran Juz',
  downloadCardBtn: 'Download PNG Card',
  shareCardBtn: 'Share Card Image',
  cardSavedMsg: 'Milestone card image downloaded.',

  accountBtnGuest: 'Sign In & Sync',
  accountBtnSynced: 'Cloud Synced',
  accountModalTitle: 'Mizan Cloud Account',
  accountGuestTitle: 'Using Guest Mode (Device Only)',
  accountGuestDesc:
    'Your prayers, Tasbih, Qada-e-Umri, and Quran Juz are saved locally on this device. Sign in with Google to back up and sync across all your devices.',
  accountBenefitSync: 'Automatic real-time sync between mobile & desktop',
  accountBenefitMerge: 'Safely keeps all your existing local diary entries',
  accountBenefitOffline: 'Continues working offline with instant local caching',
  continueWithGoogleBtn: 'Continue with Google',
  signingInText: 'Connecting to Google...',
  cloudConnectedLabel: 'Connected & Syncing Live',
  syncNowBtn: 'Sync Now',
  syncingText: 'Syncing...',
  syncedSuccessMsg: 'All records are synced with your cloud account.',
  signOutBtn: 'Sign Out',
  signOutNote: 'Signing out keeps a safe local copy on this device.',
  authPopupFailedMsg: 'Sign-in was cancelled or blocked. Please allow popups and try again.',
  manageAccountBtn: 'Cloud Account & Sync',

  menuBtn: 'Menu',
  menuTitle: 'Mizan Menu',
  menuSectionsLabel: 'Worship & Tracking',
  menuPrefsLabel: 'Quick Preferences',
  menuToolsLabel: 'Account, Share & Backup',
  menuPrayersDesc: '5 daily Salah, prayer times & Qibla compass',
  menuTasbihDesc: 'Bead counter, 1–1000 grid & custom Wazifa',
  menuQadaDesc: 'Estimate & clear past missed prayers',
  menuAzkarDesc: 'Authentic morning & evening supplications',
  menuQuranDesc: 'Track 30 Juz & daily Quran reading pages',
  menuDashboardDesc: 'Streaks, 12-week heatmap & Qada queue',
  menuShareDesc: 'Invite link, WhatsApp & status card image',
  menuBackupDesc: 'Export JSON, restore file or reset data',
  menuTodayPrayersLabel: 'Prayers',
  menuTodayDhikrLabel: 'Dhikr',
  menuQuranJuzLabel: 'Quran Juz',

  prayerNames: {
    fajr: 'Fajr',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
  },
  prayerWindows: {
    fajr: 'Dawn before sunrise',
    dhuhr: 'Midday after zenith',
    asr: 'Late afternoon',
    maghrib: 'Just after sunset',
    isha: 'Nightfall until dawn',
  },
  prayerRakahs: {
    fajr: '2 Fard',
    dhuhr: '4 Fard',
    asr: '4 Fard',
    maghrib: '3 Fard',
    isha: '4 Fard',
  },
  dhikrNames: {
    subhanallah: 'SubhanAllah',
    alhamdulillah: 'Alhamdulillah',
    allahuakbar: 'Allahu Akbar',
    durood: 'Durood Sharif',
  },
  dhikrMeanings: {
    subhanallah: 'Glory be to Allah',
    alhamdulillah: 'All praise belongs to Allah',
    allahuakbar: 'Allah is the Greatest',
    durood: 'Peace & blessings upon the Prophet ﷺ',
  },
};

const UR: Translations = {
  brand: 'میزان',
  navPrayers: 'نماز ڈائری',
  navTasbih: 'تسبیح و ۱–۱۰۰۰',
  navDashboard: 'مجموعی جائزہ',
  mobilePrayers: 'نمازیں',
  mobileTasbih: 'تسبیح',
  mobileDashboard: 'رپورٹ',
  dataAndTheme: 'ترتیبات و بیک اپ',
  activeDiaryDate: 'منتخب تاریخ:',
  lightMode: 'روشن تھیم',
  darkMode: 'تاریک تھیم',
  footerTagline: 'میزان — روزانہ اسلامی ساتھی',
  footerLocalNote: 'آپ کی نمازوں اور ذکر کا تمام ریکارڈ آپ کے آلے میں محفوظ رہتا ہے',
  shareApp: 'ایپ شیئر کریں',
  shareModalTitle: 'میزان ایپ شیئر کریں',
  shareModalSubtitle: 'اپنے گھر والوں، دوستوں اور واٹس ایپ گروپس میں صدقہ جاریہ کے طور پر شیئر کریں',
  shareModeInvite: 'دعوت نامہ',
  shareModeProgress: 'اپنی کارکردگی شیئر کریں',
  shareInviteMessage: (url) =>
    `السلام علیکم! روزانہ کی پانچ نمازوں، قضا اور ۱ تا ۱۰۰۰ تسبیح و اذکار کا حساب رکھنے کے لیے "میزان" اسلامی ایپ استعمال کریں (اردو اور انگلش دونوں میں دستیاب ہے)۔\n\nلنک کھولیں: ${url}`,
  shareProgressMessage: ({ date, prayed, todayDhikr, allTimeDhikr, url }) =>
    `الحمد للہ! میزان ایپ پر میری کارکردگی (${date}):\n• نمازیں: ${prayed}/5\n• آج کا ذکر: ${todayDhikr.toLocaleString()}\n• مجموعی ذکر: ${allTimeDhikr.toLocaleString()}\n\nآپ بھی استعمال کریں: ${url}`,
  shareLinkLabel: 'ایپ کا براہِ راست لنک',
  shareMessagePreview: 'پیغام کا نمونہ',
  shareNativeBtn: 'فون کے ذریعے شیئر کریں',
  shareWhatsappBtn: 'واٹس ایپ پر بھیجیں',
  shareCopyMessageBtn: 'مکمل پیغام کاپی کریں',
  shareCopyLinkBtn: 'صرف لنک کاپی کریں',
  shareCopiedMsg: 'دعوتی پیغام کاپی ہو گیا ہے۔',
  shareCopiedLink: 'ایپ کا لنک کاپی ہو گیا ہے۔',
  shareFailedMsg: 'خودکار کاپی نہیں ہو سکی — براہِ کرم اوپر سے متن کاپی کریں۔',
  shareInstallTipTitle: 'موبائل ایپ کی طرح چلائیں',
  shareInstallTipDesc:
    'جو بھی اس لنک کو موبائل کے Chrome یا Safari میں کھولے گا، وہ "Add to Home Screen" دبا کر اسے عام ایپ کی طرح سیو کر سکتا ہے۔',
  shareWithFriendsBtn: 'دوستوں اور گھر والوں کے ساتھ شیئر کریں',

  todaysPrayerDiary: 'آج کی نماز ڈائری',
  upcomingSpecialDate: 'آنے والا خاص دن',
  historicalDiaryEntry: 'پچھلا ریکارڈ',
  heroInstruction:
    'کسی بھی نماز کو ادا کرنے کے لیے ٹیپ کریں، یا فوت شدہ نماز کو قضا کے لیے نشان زد کریں۔',
  dailyCompletion: 'آج کی تکمیل',
  all5Fulfilled: 'پانچوں نمازیں ادا',
  missedLabelShort: 'فوت شدہ',
  remaining: 'باقی',
  selectDiaryDate: 'ڈائری کی تاریخ منتخب کریں',
  jumpToToday: 'آج پر جائیں',
  anyDate: 'کوئی بھی تاریخ',
  fiveObligatoryPrayers: 'پانچ فرض نمازیں',
  prayerInstruction: 'حالت بدلنے کے لیے نماز پر ٹیپ کریں یا براہِ راست بٹن منتخب کریں۔',
  markAllPrayed: 'سب ادا نشان زد کریں',
  statusPrayed: 'ادا',
  statusMissed: 'فوت شدہ',
  statusQada: 'قضا',
  statusPending: 'باقی',
  missedNeedsQada: 'فوت شدہ — قضا باقی ہے',
  madeUpQada: 'قضا ادا کر لی گئی',
  completedLabel: 'مکمل',
  missedPrayersAlertTitle: (count) => `${count} فوت شدہ نمازیں درج ہیں`,
  missedPrayersAlertDesc:
    'جب آپ فوت شدہ نماز کی قضا پڑھ لیں تو اس پر "قضا" بٹن دبائیں تاکہ ریکارڈ مکمل ہو جائے۔',
  dailyReflectionTitle: 'روزانہ تاثرات و نوٹس',
  dailyReflectionDesc: (dateLabel) =>
    `${dateLabel} کے لیے تلاوتِ قرآن، دعاؤں یا روحانی کیفیات کے مختصر نوٹس لکھیں۔`,
  todayWord: 'آج',
  reflectionPlaceholder: 'اپنی ڈائری کے لیے مختصر نوٹ تحریر کریں...',
  savedAutoNote: 'آپ کی مقامی ڈائری میں خودکار طور پر محفوظ',
  upcomingSacredDays: 'آنے والے خاص اسلامی ایام',
  hijriCalendar: 'ہجری کیلنڈر',
  tomorrow: 'کل',
  inDays: (n) => `${n} دن بعد`,
  diaryStatusKey: 'نماز کی علامات',
  completedOnTime: 'وقت پر ادا',
  needsQadaMakeup: 'قضا پڑھنی باقی ہے',
  madeUpLater: 'بعد میں قضا ادا کی گئی',
  notYetLogged: 'ابھی درج نہیں ہوئی',

  chooseDiaryDate: 'تاریخ منتخب کریں',
  prevMonth: 'پچھلا مہینہ',
  nextMonth: 'اگلا مہینہ',
  regularDailyLog: 'عام دن کا اندراج',
  goldHighlightsNote: 'سنہری نشان: خاص اسلامی ایام',
  todayBtn: 'آج',
  weekdaysShort: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],

  dailyTasbihTitle: 'روزانہ تسبیح و ذکر',
  loggingForToday: 'آج کا اندراج',
  loggingForDate: (d) => `${d} کا اندراج`,
  combinedToday: 'آج کا کل ذکر:',
  soundOn: 'آواز چالو',
  muted: 'خاموش',
  totalPrefix: 'کل:',
  activeCounter: 'موجودہ تسبیح',
  milestonePrefix: 'ہدف:',
  tapToCount: 'شمار کریں +1',
  undoMinusOne: 'واپس -1',
  resetBtn: 'ری سیٹ',
  confirmZero: 'تصدیق ۰',
  quickLogGridTitle: '۱ تا ۱۰۰۰ فوری اندراج گرڈ',
  quickLogGridDesc: (name) =>
    `${name} کی آج کی تعداد فوری درج کرنے کے لیے ۱ سے ۱۰۰۰ تک کسی بھی عدد پر ٹیپ کریں۔`,
  logCountBtn: 'درج کریں',
  all1To1000: 'تمام ۱–۱۰۰۰',
  filledLegend: (upto) => `رنگین خانے: درج شدہ تعداد (۱–${upto})`,
  goldLegend: 'سنہری نشان: مسنون اور اہم سنگِ میل (33, 99, 100, 500, 1000)',
  above1000Note: (extra) => `آج ۱۰۰۰ سے ${extra} زیادہ`,

  dashboardTitle: 'مجموعی کارکردگی اور تسلسل',
  dashboardSubtitle:
    'آپ کی تمام روزانہ نمازیں اور اذکار مستقل طور پر جمع ہو کر مجموعی ریکارڈ بناتے ہیں۔',
  daysRecorded: (n) => `${n} دنوں کا ریکارڈ`,
  totalPrayersFulfilled: 'کل ادا شدہ نمازیں',
  loggedOf: (pct, total) => `${total} میں سے ${pct}% مکمل`,
  cumulativeDhikr: 'مجموعی ذکر',
  avgPerActiveDay: (avg) => `اوسط ${avg} روزانہ`,
  fivePrayerStreak: 'مسلسل ۵ نمازیں',
  bestStreak: (n) => `بہترین تسلسل: ${n} دن`,
  dayUnit: () => 'دن',
  missedPrayersPending: 'باقی قضا نمازیں',
  qadaAndPerfect: (qada, perfect) => `${qada} قضا ادا · ${perfect} مکمل دن`,
  allTimeDhikrTotals: 'تمام اذکار کا علیحدہ مجموعہ',
  accumulatedEverySession: 'ہر نشست کی جمع شدہ تعداد',
  totalWord: 'کل',
  avgPerDay: (avg) => `اوسط ${avg} فی دن`,
  prayerConsistencyBySalah: 'ہر نماز کی علیحدہ پابندی',
  identifyFocus: 'دیکھیں کون سی نمازیں مضبوط ہیں اور کس پر توجہ درکار ہے',
  fulfilledCount: (n) => `${n} ادا`,
  missedCountLabel: (n) => `${n} فوت شدہ`,
  consistencyMatrixTitle: '۱۲ ہفتوں کا تسلسل چارٹ',
  consistencyMatrixDesc: 'کسی بھی دن کی تفصیل دیکھنے کے لیے اس خانے پر ٹیپ کریں',
  qadaQueueTitle: 'فوت شدہ نمازیں (قضا فہرست)',
  qadaQueueDesc: 'تمام تاریخوں کی باقی قضا نمازیں',
  pendingCount: (n) => `${n} باقی`,
  noMissedPrayers: 'کوئی قضا نماز باقی نہیں',
  noMissedPrayersDesc:
    'فوت شدہ نشان زد کی گئی ہر نماز یہاں نظر آئے گی جب تک آپ اسے قضا ادا نہ کر لیں۔',
  markQadaBtn: 'قضا ادا',
  accumulatedDailyRecords: 'روزانہ کا مکمل ریکارڈ',
  chronologicalHistory: 'ہر دن کی نماز اور ہر ذکر کا علیحدہ حساب',
  filterAll: 'سب',
  filterComplete: '۵/۵ دن',
  filterMissed: 'فوت شدہ',
  noMatchingRecords: 'اس فلٹر کے مطابق ابھی کوئی ریکارڈ موجود نہیں ہے۔',
  colDate: 'تاریخ',
  colPrayers: 'نمازیں',
  colTotal: 'کل ذکر',
  colAction: 'عمل',
  openBtn: 'کھولیں',
  allTimeRow: 'کل میزان',

  modalTitle: 'ترتیبات اور ڈیٹا بیک اپ',
  modalSubtitle: (days) => `${days} دنوں کا ریکارڈ مقامی طور پر محفوظ ہے`,
  appearanceAndFeedback: 'ظاہری شکل، زبان اور آواز',
  languageLabel: 'ایپ کی زبان',
  bgThemeLabel: 'بیک گراؤنڈ کلر تھیم',
  bgThemeDesc: 'پوری ایپ کے بیک گراؤنڈ اور کارڈز کا رنگ تبدیل کریں',
  bgThemes: {
    emerald: { name: 'زمردِ مدینہ', subtitle: 'گہرا سبز اور سفید' },
    gold: { name: 'سنہری حرمین', subtitle: 'شاہی سنہرا اور پتھر' },
    sapphire: { name: 'نیلمِ قبا', subtitle: 'آسمانی نیلا اور مرمر' },
    rose: { name: 'گلِ اندلس', subtitle: 'گلاب اور یاقوتی رنگ' },
    slate: { name: 'سنگِ اقصیٰ', subtitle: 'چاندی اور سرمئی' },
  },
  alabasterLight: 'روشن تھیم',
  midnightDark: 'تاریک تھیم',
  tasbihSoundOn: 'تسبیح آواز چالو',
  soundMuted: 'آواز بند',
  portableBackupTitle: 'محفوظ بیک اپ (JSON)',
  portableBackupDesc:
    'آپ کا ریکارڈ اس آلے میں مستقل جمع ہوتا رہتا ہے۔ کسی دوسرے فون میں منتقل کرنے کے لیے بیک اپ ڈاؤن لوڈ کریں۔',
  exportBackup: 'بیک اپ ڈاؤن لوڈ',
  restoreBackup: 'بیک اپ بحال کریں',
  eraseLocalRecords: 'تمام مقامی ریکارڈ صاف کریں',
  resetArchive: 'ریکارڈ صاف کریں',
  confirmErase: 'تصدیق حذف',
  backupDownloaded: 'بیک اپ فائل ڈاؤن لوڈ ہو گئی۔',
  backupExportFailed: 'بیک اپ فائل بنانے میں مسئلہ پیش آیا۔',
  restoredDays: (n) => `${n} دنوں کا ریکارڈ بحال ہو گیا۔`,
  allRecordsCleared: 'تمام مقامی ریکارڈ صاف کر دیا گیا۔',

  navToolkit: 'عبادات و قرآن',
  mobileToolkit: 'عبادات',

  installAppBtn: 'ایپ انسٹال کریں',
  installIosBtn: 'آئی فون پر انسٹال کریں',
  installAppMenuTitle: 'ایپ انسٹال کریں (اینڈرائیڈ اور ونڈوز)',
  installAppMenuDesc: 'موبائل یا کمپیوٹر پر آف لائن ایپ انسٹال کریں',
  installGuideTitle: 'اینڈرائیڈ اور ونڈوز پر میزان انسٹال کریں',
  installAndroidTitle: 'اینڈرائیڈ موبائل (Chrome / Edge)',
  installAndroidSteps: 'براؤزر کے مینو (⋮) پر جائیں -> "Install app" یا "Add to Home screen" دبائیں۔',
  installWindowsTitle: 'ونڈوز کمپیوٹر (Chrome / Edge)',
  installWindowsSteps:
    'ایڈریس بار میں Install آئیکن دبائیں (یا Menu -> Apps -> "Install this site as an app")۔',
  installApkNote:
    'نوٹ: یہ ایپ بغیر .apk یا .exe فائل کے براہِ راست اینڈرائیڈ اور ونڈوز میں انسٹال ہو کر آف لائن کام کرتی ہے۔ ویب ایپ سے خودکار .apk فائل بنانا ممکن نہیں (اس کے لیے deployed لنک پر PWABuilder یا Android Studio استعمال ہوتا ہے)۔',
  openStandaloneInstallBtn: 'انسٹال کرنے کے لیے نیا ٹیب کھولیں',
  iosInstallTitle: 'آئی فون / آئی پیڈ پر میزان انسٹال کریں',
  iosInstallStep1: '۱۔ سفاری براؤزر میں نیچے Share بٹن دبائیں۔',
  iosInstallStep2: '۲۔ نیچے جا کر "Add to Home Screen" منتخب کریں۔',
  closeBtn: 'بند کریں',
  offlineNotice: 'آف لائن موڈ — آپ کا ریکارڈ اور تسبیح انٹرنیٹ کے بغیر کام کر رہے ہیں',

  prayerTimesTitle: 'اوقاتِ نماز اور قبلہ رخ',
  nextPrayerIn: (name) => `اگلی نماز (${name}) میں باقی:`,
  useGpsBtn: 'GPS لوکیشن',
  locatingGps: 'تلاش جاری...',
  selectCityLabel: 'شہر',
  calcMethodLabel: 'طریقہ',
  asrSchoolLabel: 'عصر کا وقت',
  hanafiLabel: 'حنفی (مثلین)',
  standardLabel: 'جمہور (مثل اول)',
  sunriseLabel: 'طلوعِ آفتاب',
  qiblaDirectionLabel: 'سمتِ قبلہ',
  distanceToKaaba: (km) => `مکہ مکرمہ سے فاصلہ: ${km} کلومیٹر`,
  enableCompassBtn: 'لائیو کمپاس چلائیں',
  compassLive: 'لائیو کمپاس آن',
  compassUnsupported: 'شمال (N) کی طرف رخ کر کے اوپر دیے گئے زاویے کی جانب مڑیں',
  compassWaiting: 'سینسر چیک ہو رہا ہے...',
  compassNoSensor: 'اس ڈیوائس یا فریم میں سینسر دستیاب نہیں — نیچے سے شمال (N) گھما کر قبلہ دیکھیں۔',
  compassNoMagnetometer:
    'اس ڈیوائس یا براؤزر میں مقناطیسی کمپاس سینسر دستیاب نہیں۔ اوپر دیے گئے زاویے کے مطابق رخ متعین کریں یا نیچے سے شمال (N) سیٹ کریں۔',
  compassPermissionDenied:
    'کمپاس سینسر کی اجازت نہیں ملی۔ براؤزر کی سیٹنگز میں Motion/Orientation کی اجازت دیں۔',
  compassStalled: 'کمپاس سینسر رک گیا ہے۔ دوبارہ چلانے کے لیے لائیو کمپاس دبائیں۔',
  compassCalibrationHint: 'بہتر درستگی کے لیے فون کو 8 کی شکل میں گھما کر کیلیبریٹ کریں۔',
  compassRelativeNotice: 'جائرو سینسر آن ہے — ضرورت ہو تو نیچے سے شمال (N) سیدھا کریں۔',
  compassManualHint: 'شمال (N) سیٹ کرنے کے لیے ڈائل گھمائیں یا سلائیڈر چلائیں',
  compassFacingLabel: (deg, dir) => `آپ کا رخ: ${deg}° ${dir}`,
  compassResetNorth: 'شمال سیدھا کریں',
  compassOpenNewTab: 'فون سینسر کے لیے براہِ راست براؤزر میں کھولیں',
  qiblaAlignedLabel: 'قبلہ رخ بالکل درست ہے',
  gpsAccuracyLabel: (meters) => `±${Math.round(meters)}m GPS`,
  gpsPermissionDeniedMsg:
    'لوکیشن کی اجازت نہیں ملی — براؤزر سیٹنگز سے اجازت دیں یا نیچے سے شہر منتخب کریں۔',
  gpsSignalUnavailableMsg:
    'GPS سگنل دستیاب نہیں — فون کی Location آن کریں یا نیچے سے شہر منتخب کریں۔',
  gpsTimeoutMsg:
    'GPS سگنل میں تاخیر ہو رہی ہے — کھلی جگہ پر کوشش کریں یا نیچے سے شہر منتخب کریں۔',
  gpsUnsupportedMsg: 'اس براؤزر میں GPS دستیاب نہیں — نیچے سے شہر منتخب کریں۔',
  atKaabaLabel: 'مسجد الحرام (بیت اللہ)',
  customLocationOption: '+ اپنی مرضی کی لوکیشن...',
  customLocationTitle: 'اپنا شہر یا کوآرڈینیٹس درج کریں',
  customCityNameLabel: 'شہر یا علاقے کا نام',
  customCityPlaceholder: 'مثلاً پاکپتن، ملتان، ساہیوال',
  searchCityBtn: 'شہر تلاش کریں',
  searchingCityText: 'تلاش جاری...',
  latitudeLabel: 'عرض البلد (Lat)',
  longitudeLabel: 'طول البلد (Lng)',
  saveLocationBtn: 'لوکیشن سیٹ کریں',
  cityNotFoundMsg: 'شہر آن لائن نہیں ملا — نیچے خود Latitude اور Longitude درج کریں۔',
  invalidCoordsMsg: 'براہِ کرم درست کوآرڈینیٹس درج کریں (Lat -90..90, Lng -180..180)۔',

  addCustomWazifa: '+ نیا وظیفہ',
  customWazifaTitle: 'اپنا ذاتی ذکر یا وظیفہ شامل کریں',
  customWazifaName: 'وظیفہ یا دعا کا نام',
  customWazifaArabic: 'عربی عبارت (اختیاری)',
  dailyTargetLabel: 'روزانہ ہدف',
  quickPresetsLabel: 'تیار اذکار',
  saveWazifaBtn: 'تسبیح میں شامل کریں',
  cancelBtn: 'منسوخ',
  deleteWazifaBtn: 'حذف',
  customWazifaBadge: 'ذاتی وظیفہ',

  toolkitPageTitle: 'قضائے عمری، اذکار اور قرآن',
  toolkitPageSubtitle:
    'پچھلی فوت شدہ نمازوں (قضائے عمری) کا حساب رکھیں، صبح و شام کے مسنون اذکار پڑھیں اور ۳۰ پاروں کی تکمیل درج کریں۔',
  tabQadaUmri: 'قضائے عمری',
  tabMasnoonAzkar: 'صبح و شام کے اذکار',
  tabQuranKhatam: 'قرآن ۳۰ پارے',
  qadaUmriTitle: 'قضائے عمری کیلکولیٹر اور ٹریکر',
  qadaUmriDesc:
    'پچھلے سالوں کی فوت شدہ نمازوں کا تخمینہ لگائیں اور روزانہ تھوڑی تھوڑی قضا ادا کر کے حساب کم کریں۔',
  yearsMissed: 'فوت شدہ سال',
  monthsMissed: 'اضافی مہینے',
  applyToCalculator: 'حساب لگائیں اور سیٹ کریں',
  qadaRemaining: 'باقی',
  qadaCompleted: 'ادا شدہ',
  qadaTotalTarget: 'کل ہدف',
  logFullDayQada: 'پورا دن قضا (+۱ ہر نماز)',
  logOneQada: '+۱ قضا',
  undoOneQada: '-۱',
  resetQadaBtn: 'ری سیٹ',
  masnoonAzkarTitle: 'صبح و شام کے مسنون اذکار',
  masnoonAzkarDesc:
    'حفاظت، برکت اور دل کے سکون کے لیے مستند روزانہ اذکار کی چیک لسٹ۔',
  morningAzkar: 'صبح کے اذکار',
  eveningAzkar: 'شام کے اذکار',
  azkarCompletedSummary: (done, total) => `${total} میں سے ${done} مکمل`,
  resetTodayAzkar: 'آج کا ری سیٹ',
  quranTrackerTitle: 'ختمِ قرآن (۳۰ پارے) اور روزانہ صفحات',
  quranTrackerDesc:
    'جو پارہ مکمل کر لیں اس پر ٹیپ کریں۔ آپ کا تمام ریکارڈ محفوظ رہے گا۔',
  juzWord: (n) => `پارہ ${n}`,
  khatamsCompletedLabel: (n) => `${n} ختمِ قرآن مکمل`,
  dailyPagesLabel: 'آج پڑھے گئے صفحات',
  startNewKhatam: 'مکمل کریں اور نیا ختم شروع کریں',

  shareModeCard: 'اسٹیٹس کارڈ (تصویر)',
  cardThemeDaily: 'آج کی عبادت',
  cardThemeStreak: 'نماز تسلسل',
  cardThemeDhikr: 'مجموعی ذکر',
  cardThemeQuran: 'قرآن پارے',
  downloadCardBtn: 'کارڈ تصویر ڈاؤن لوڈ',
  shareCardBtn: 'کارڈ شیئر کریں',
  cardSavedMsg: 'اسٹیٹس کارڈ تصویر ڈاؤن لوڈ ہو گئی۔',

  accountBtnGuest: 'اکاؤنٹ / کلاؤڈ سنک',
  accountBtnSynced: 'کلاؤڈ محفوظ',
  accountModalTitle: 'میزان کلاؤڈ اکاؤنٹ',
  accountGuestTitle: 'گیسٹ موڈ (صرف اس فون میں محفوظ)',
  accountGuestDesc:
    'آپ کی نمازیں، تسبیح، قضائے عمری اور قرآن کا ریکارڈ فی الحال صرف اس موبائل میں محفوظ ہے۔ گوگل اکاؤنٹ سے لاگ ان کریں تاکہ ہر فون اور کمپیوٹر پر ریکارڈ خودکار محفوظ رہے۔',
  accountBenefitSync: 'موبائل اور کمپیوٹر کے درمیان فوری لائیو سنک',
  accountBenefitMerge: 'لاگ ان کرنے پر آپ کا موجودہ مقامی ریکارڈ محفوظ رہتا ہے',
  accountBenefitOffline: 'انٹرنیٹ نہ ہونے پر بھی آف لائن کام جاری رہتا ہے',
  continueWithGoogleBtn: 'گوگل سے جاری رکھیں',
  signingInText: 'گوگل سے رابطہ ہو رہا ہے...',
  cloudConnectedLabel: 'اکاؤنٹ منسلک اور لائیو محفوظ ہے',
  syncNowBtn: 'ابھی سنک کریں',
  syncingText: 'سنک جاری...',
  syncedSuccessMsg: 'آپ کا تمام ریکارڈ کلاؤڈ اکاؤنٹ میں محفوظ ہو چکا ہے۔',
  signOutBtn: 'لاگ آؤٹ کریں',
  signOutNote: 'لاگ آؤٹ کرنے کے بعد بھی اس فون پر ریکارڈ کی کاپی محفوظ رہے گی۔',
  authPopupFailedMsg: 'لاگ ان مکمل نہ ہو سکا۔ براہِ کرم پاپ اپ کی اجازت دے کر دوبارہ کوشش کریں۔',
  manageAccountBtn: 'کلاؤڈ اکاؤنٹ اور سنک',

  menuBtn: 'مینو',
  menuTitle: 'میزان مینو',
  menuSectionsLabel: 'عبادات اور ٹریکنگ',
  menuPrefsLabel: 'فوری ترتیبات',
  menuToolsLabel: 'اکاؤنٹ، شیئر اور بیک اپ',
  menuPrayersDesc: 'پانچ نمازیں، اوقاتِ نماز اور سمتِ قبلہ',
  menuTasbihDesc: 'تسبیح کاؤنٹر، ۱–۱۰۰۰ گرڈ اور ذاتی وظائف',
  menuQadaDesc: 'پچھلی فوت شدہ نمازوں کا حساب اور تکمیل',
  menuAzkarDesc: 'صبح و شام کے مستند مسنون اذکار',
  menuQuranDesc: '۳۰ پارے اور روزانہ صفحات کا ریکارڈ',
  menuDashboardDesc: 'تسلسل، ۱۲ ہفتوں کا چارٹ اور قضا فہرست',
  menuShareDesc: 'واٹس ایپ دعوت نامہ اور اسٹیٹس کارڈ تصویر',
  menuBackupDesc: 'بیک اپ فائل ڈاؤن لوڈ، بحال یا ری سیٹ کریں',
  menuTodayPrayersLabel: 'نمازیں',
  menuTodayDhikrLabel: 'ذکر',
  menuQuranJuzLabel: 'پارے',

  prayerNames: {
    fajr: 'فجر',
    dhuhr: 'ظہر',
    asr: 'عصر',
    maghrib: 'مغرب',
    isha: 'عشاء',
  },
  prayerWindows: {
    fajr: 'طلوعِ آفتاب سے قبل',
    dhuhr: 'زوال کے بعد دوپہر',
    asr: 'سہ پہر کا وقت',
    maghrib: 'غروبِ آفتاب کے فوراً بعد',
    isha: 'رات تا طلوعِ فجر',
  },
  prayerRakahs: {
    fajr: '۲ فرض',
    dhuhr: '۴ فرض',
    asr: '۴ فرض',
    maghrib: '۳ فرض',
    isha: '۴ فرض',
  },
  dhikrNames: {
    subhanallah: 'سبحان اللہ',
    alhamdulillah: 'الحمد للہ',
    allahuakbar: 'اللہ اکبر',
    durood: 'درود شریف',
  },
  dhikrMeanings: {
    subhanallah: 'اللہ ہر عیب سے پاک ہے',
    alhamdulillah: 'تمام تعریفیں اللہ کے لیے ہیں',
    allahuakbar: 'اللہ سب سے بڑا ہے',
    durood: 'نبی کریم ﷺ پر درود و سلام',
  },
};

export function getTranslations(lang: AppLanguage): Translations {
  return lang === 'ur' ? UR : EN;
}
