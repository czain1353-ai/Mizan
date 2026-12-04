import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Monitor,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { AppLanguage } from '../types/companion';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { getTranslations } from '../utils/i18n';

interface PWAInstallButtonProps {
  language: AppLanguage;
  variant?: 'toolbar' | 'modal';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  variant = 'toolbar',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const t = useMemo(() => getTranslations(language), [language]);
  const Chevron = language === 'ur' ? ChevronLeft : ChevronRight;

  const isInIframe = useMemo(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  }, []);

  if (isInstalled) return null;

  const handleInstallClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) return;
    }
    setShowGuide(true);
  };

  const guideModal =
    showGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-sm rounded-3xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] p-5 shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-emerald-950 dark:text-amber-50">
                  {t.installGuideTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label={t.closeBtn}
                  className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-emerald-950/50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isInIframe && typeof window !== 'undefined' && (
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 dark:bg-emerald-700 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.openStandaloneInstallBtn}</span>
                </a>
              )}

              <div className="space-y-2.5 text-xs text-stone-700 dark:text-stone-300">
                <div className="rounded-xl border border-stone-200/80 dark:border-emerald-900/50 bg-stone-50/80 dark:bg-[#0B1210] p-3 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-900 dark:text-emerald-300">
                    <Smartphone className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.installAndroidTitle}</span>
                  </div>
                  <p className="text-[11px] leading-relaxed">{t.installAndroidSteps}</p>
                </div>

                <div className="rounded-xl border border-stone-200/80 dark:border-emerald-900/50 bg-stone-50/80 dark:bg-[#0B1210] p-3 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-900 dark:text-emerald-300">
                    <Monitor className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.installWindowsTitle}</span>
                  </div>
                  <p className="text-[11px] leading-relaxed">{t.installWindowsSteps}</p>
                </div>

                {isIOS && (
                  <div className="rounded-xl border border-stone-200/80 dark:border-emerald-900/50 bg-stone-50/80 dark:bg-[#0B1210] p-3 space-y-1">
                    <div className="font-bold text-emerald-900 dark:text-emerald-300">
                      {t.iosInstallTitle}
                    </div>
                    <p className="text-[11px] leading-relaxed">{t.iosInstallStep1}</p>
                    <p className="text-[11px] leading-relaxed">{t.iosInstallStep2}</p>
                  </div>
                )}

                <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed pt-0.5">
                  {t.installApkNote}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full min-h-[42px] rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-stone-100 dark:bg-[#0B1210] text-stone-800 dark:text-stone-100 text-xs font-semibold hover:bg-stone-200/70 transition-colors"
              >
                {t.closeBtn}
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  if (variant === 'modal') {
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full min-h-[48px] px-2.5 py-2 rounded-xl flex items-center gap-3 text-start hover:bg-stone-100/70 dark:hover:bg-emerald-950/25 text-stone-800 dark:text-stone-200 transition-colors"
        >
          <div className="w-9 h-9 rounded-full bg-emerald-800 text-white dark:bg-emerald-700 flex items-center justify-center shrink-0">
            <Download className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold truncate">{t.installAppMenuTitle}</div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
              {t.installAppMenuDesc}
            </div>
          </div>
          <Chevron className="w-4 h-4 text-stone-400 shrink-0" />
        </button>
        {guideModal}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-950 dark:text-emerald-400 dark:hover:text-emerald-200 transition-colors whitespace-nowrap py-1"
      >
        {isIOS && !isInstallable ? (
          <Smartphone className="w-3.5 h-3.5" />
        ) : (
          <Download className="w-3.5 h-3.5" />
        )}
        <span>{isIOS && !isInstallable ? t.installIosBtn : t.installAppBtn}</span>
      </button>
      {guideModal}
    </>
  );
};

export const OfflineIndicator: React.FC<{ language: AppLanguage }> = ({ language }) => {
  const isOnline = useOnlineStatus();
  const t = useMemo(() => getTranslations(language), [language]);

  if (isOnline) return null;

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-2">
      <div className="rounded-xl border border-amber-300/80 dark:border-amber-800/60 bg-amber-50/90 dark:bg-amber-950/40 px-3.5 py-2 text-xs font-medium text-amber-900 dark:text-amber-200 flex items-center gap-2">
        <WifiOff className="w-3.5 h-3.5 shrink-0" />
        <span>{t.offlineNotice}</span>
      </div>
    </div>
  );
};
