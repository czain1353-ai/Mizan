import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Cloud,
  CloudOff,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AppLanguage } from '../types/companion';
import { getTranslations } from '../utils/i18n';
import { RubElHizbIcon } from './GeometricMotif';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  language: AppLanguage;
  recordsCount: number;
  isSyncing: boolean;
  onSignInWithGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onManualSync: () => Promise<void>;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  user,
  language,
  recordsCount,
  isSyncing,
  onSignInWithGoogle,
  onSignOut,
  onManualSync,
}) => {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const t = useMemo(() => getTranslations(language), [language]);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await onSignInWithGoogle();
      setFeedback({ type: 'success', message: t.syncedSuccessMsg });
    } catch {
      setFeedback({ type: 'error', message: t.authPopupFailedMsg });
    } finally {
      setBusy(false);
    }
  };

  const handleSyncClick = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await onManualSync();
      setFeedback({ type: 'success', message: t.syncedSuccessMsg });
    } catch {
      setFeedback({ type: 'error', message: t.authPopupFailedMsg });
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await onSignOut();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] shadow-xl overflow-hidden">
        <div className="sm:hidden w-10 h-1.5 bg-stone-300 dark:bg-emerald-900 rounded-full mx-auto mt-3" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 dark:border-emerald-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/50 flex items-center justify-center shrink-0">
              <RubElHizbIcon className="w-4 h-4 text-emerald-800 dark:text-emerald-400" />
            </div>
            <div>
              <h2
                id="account-modal-title"
                className="font-display text-xl font-semibold text-stone-900 dark:text-stone-100"
              >
                {t.accountModalTitle}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {t.modalSubtitle(recordsCount)}
              </p>
            </div>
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

        <div className="p-6 space-y-5">
          {user ? (
            <>
              {/* Signed-In Profile Card */}
              <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex items-center gap-3.5">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Account avatar'}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full border border-emerald-300 dark:border-emerald-700 object-cover shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-emerald-800 text-white flex items-center justify-center shrink-0">
                    <UserIcon className="w-5 h-5" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                    {user.displayName || user.email}
                  </div>
                  <div dir="ltr" className="text-xs text-stone-600 dark:text-stone-300 truncate">
                    {user.email}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-400 mt-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.cloudConnectedLabel}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleSyncClick}
                  disabled={busy || isSyncing}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 disabled:opacity-50 dark:bg-emerald-700 transition-colors"
                >
                  <RefreshCw className={`w-4 h-4 ${busy || isSyncing ? 'animate-spin' : ''}`} />
                  <span>{busy || isSyncing ? t.syncingText : t.syncNowBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={busy}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] text-xs font-semibold text-stone-700 dark:text-stone-200 hover:text-rose-700 hover:border-rose-300 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t.signOutBtn}</span>
                </button>
              </div>

              <p className="text-[11px] text-stone-500 dark:text-stone-400 text-center">
                {t.signOutNote}
              </p>
            </>
          ) : (
            <>
              {/* Guest Mode Card */}
              <div className="rounded-2xl border border-stone-200/80 dark:border-emerald-950/60 bg-stone-50/80 dark:bg-[#0B1210] p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-800 dark:text-stone-200">
                  <CloudOff className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                  <span>{t.accountGuestTitle}</span>
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                  {t.accountGuestDesc}
                </p>
              </div>

              {/* Benefits */}
              <ul className="space-y-2.5 text-xs text-stone-700 dark:text-stone-300">
                <li className="flex items-start gap-2.5">
                  <Cloud className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{t.accountBenefitSync}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{t.accountBenefitMerge}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Smartphone className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{t.accountBenefitOffline}</span>
                </li>
              </ul>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={busy}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 disabled:opacity-50 dark:bg-emerald-700 dark:hover:bg-emerald-600 transition-colors shadow-xs"
              >
                <LogIn className="w-4 h-4" />
                <span>{busy ? t.signingInText : t.continueWithGoogleBtn}</span>
              </button>
            </>
          )}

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
        </div>
      </div>
    </div>
  );
};
