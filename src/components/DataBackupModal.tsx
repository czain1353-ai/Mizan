import React, { useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Cloud,
  Download,
  Languages,
  Moon,
  Palette,
  Share2,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AppLanguage,
  BackgroundThemeId,
  BG_THEMES_META,
  CompanionStore,
} from '../types/companion';
import { getLocalDateKey, parseImportedBackup } from '../utils/storage';
import { getTranslations } from '../utils/i18n';
import { PWAInstallButton } from './PWAInstallButton';

interface DataBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: CompanionStore;
  user?: User | null;
  onToggleTheme: () => void;
  onSetBgTheme: (bgTheme: BackgroundThemeId) => void;
  onToggleSound: () => void;
  onSetLanguage: (lang: AppLanguage) => void;
  onImportStore: (nextStore: CompanionStore) => void;
  onClearAllData: () => void;
  onOpenShare?: () => void;
  onOpenAccount?: () => void;
}

export const DataBackupModal: React.FC<DataBackupModalProps> = ({
  isOpen,
  onClose,
  store,
  user,
  onToggleTheme,
  onSetBgTheme,
  onToggleSound,
  onSetLanguage,
  onImportStore,
  onClearAllData,
  onOpenShare,
  onOpenAccount,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isOpen) return null;

  const lang = store.preferences.language ?? 'en';
  const t = getTranslations(lang);
  const totalDays = Object.keys(store.records).length;

  const handleExport = () => {
    try {
      const payload = JSON.stringify(store, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `mizan-companion-backup-${getLocalDateKey()}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      setFeedback({ type: 'success', message: t.backupDownloaded });
    } catch {
      setFeedback({ type: 'error', message: t.backupExportFailed });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = parseImportedBackup(text);
      onImportStore(restored);
      setFeedback({
        type: 'success',
        message: t.restoredDays(Object.keys(restored.records).length),
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : t.backupExportFailed,
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl theme-drawer border shadow-xl">
        <div className="sm:hidden w-10 h-1.5 bg-stone-300 dark:bg-emerald-900 rounded-full mx-auto mt-3" />

        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 dark:border-emerald-950/60">
          <div>
            <h2
              id="backup-modal-title"
              className="font-display text-xl font-semibold text-stone-900 dark:text-stone-100"
            >
              {t.modalTitle}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {t.modalSubtitle(totalDays)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-emerald-950/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Language Switcher */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5" />
              <span>{t.languageLabel}</span>
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onSetLanguage('en')}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                  lang === 'en'
                    ? 'bg-emerald-800 border-emerald-800 text-white dark:bg-emerald-700 dark:border-emerald-600'
                    : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-emerald-700/40 dark:bg-[#0B1210] dark:border-emerald-900/60 dark:text-stone-200'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onSetLanguage('ur')}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                  lang === 'ur'
                    ? 'bg-emerald-800 border-emerald-800 text-white dark:bg-emerald-700 dark:border-emerald-600'
                    : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-emerald-700/40 dark:bg-[#0B1210] dark:border-emerald-900/60 dark:text-stone-200'
                }`}
              >
                اردو (Urdu)
              </button>
            </div>
          </div>

          {/* Appearance & Sound Controls */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-stone-500 dark:text-stone-400">
              {t.appearanceAndFeedback}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onToggleTheme}
                className="min-h-[48px] flex items-center justify-between px-4 py-2.5 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] text-xs font-medium text-stone-800 dark:text-stone-100 hover:border-emerald-700/50 transition-colors"
              >
                <span>
                  {store.preferences.theme === 'dark' ? t.midnightDark : t.alabasterLight}
                </span>
                {store.preferences.theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-amber-400" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-600" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                className="min-h-[48px] flex items-center justify-between px-4 py-2.5 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] text-xs font-medium text-stone-800 dark:text-stone-100 hover:border-emerald-700/50 transition-colors"
              >
                <span>
                  {store.preferences.soundEnabled ? t.tasbihSoundOn : t.soundMuted}
                </span>
                {store.preferences.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-stone-400" />
                )}
              </button>
            </div>

            {/* Background Color Theme Grid */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold text-stone-600 dark:text-stone-300 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                  <span>{t.bgThemeLabel}</span>
                </h4>
                <span className="text-[11px] text-stone-500 dark:text-stone-400">
                  {t.bgThemeDesc}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                      aria-pressed={selected}
                      className={`min-h-[48px] flex items-center gap-3 px-3 py-2 rounded-xl border text-start transition-colors ${
                        selected
                          ? 'border-amber-600 dark:border-amber-400 bg-amber-50/75 dark:bg-amber-950/25 text-stone-950 dark:text-amber-50'
                          : 'border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] text-stone-800 dark:text-stone-200 hover:border-emerald-700/50'
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-full border border-black/15 dark:border-white/25 shrink-0 shadow-xs"
                        style={{
                          background: isDark
                            ? `linear-gradient(135deg, ${themeItem.darkBg} 46%, ${themeItem.darkAccent} 54%)`
                            : `linear-gradient(135deg, ${themeItem.lightBg} 46%, ${themeItem.lightAccent} 54%)`,
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate">{meta.name}</div>
                        <div className="text-[10px] text-stone-500 dark:text-stone-400 truncate">
                          {meta.subtitle}
                        </div>
                      </div>
                      {selected && (
                        <Check className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Portable Backup Controls */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-stone-500 dark:text-stone-400">
              {t.portableBackupTitle}
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              {t.portableBackupDesc}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={handleExport}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 text-white text-xs font-medium hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>{t.exportBackup}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] text-xs font-medium text-stone-800 dark:text-stone-100 hover:border-emerald-700/50 transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>{t.restoreBackup}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
              }`}
            >
              {feedback.message}
            </div>
          )}

          <PWAInstallButton language={lang} variant="modal" />

          {onOpenAccount && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAccount();
              }}
              className="w-full min-h-[46px] inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] text-xs font-semibold text-stone-800 dark:text-stone-100 hover:border-emerald-700/50 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Cloud className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>{t.manageAccountBtn}</span>
              </span>
              <span dir="ltr" className="text-[11px] font-medium text-emerald-800 dark:text-emerald-400 truncate max-w-[160px]">
                {user?.email || t.accountBtnGuest}
              </span>
            </button>
          )}

          {onOpenShare && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenShare();
              }}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-xs font-semibold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/50 transition-colors"
            >
              <Share2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>{t.shareWithFriendsBtn}</span>
            </button>
          )}

          {/* Danger Zone: Clear Data */}
          <div className="pt-4 border-t border-stone-100 dark:border-emerald-950/60 flex items-center justify-between gap-3">
            <span className="text-xs text-stone-500 dark:text-stone-400">
              {t.eraseLocalRecords}
            </span>
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/60 text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.resetArchive}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClearAllData();
                  setConfirmClear(false);
                  setFeedback({ type: 'success', message: t.allRecordsCleared });
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t.confirmErase}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
