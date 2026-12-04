import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Link2,
  MessageCircle,
  Share2,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { AppLanguage, CompanionStore, PRAYERS_META } from '../types/companion';
import { getDailyDhikrTotal, getLocalDateKey, getPrayerCompletedCount, shiftDateKey } from '../utils/storage';
import { getTranslations } from '../utils/i18n';
import { renderStatusCardToCanvas, StatusCardTheme } from '../utils/statusCard';
import { RubElHizbIcon } from './GeometricMotif';

interface ShareAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: CompanionStore;
  selectedDate: string;
}

type ShareMode = 'invite' | 'progress' | 'card';

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const ShareAppModal: React.FC<ShareAppModalProps> = ({
  isOpen,
  onClose,
  store,
  selectedDate,
}) => {
  const [mode, setMode] = useState<ShareMode>('invite');
  const [cardTheme, setCardTheme] = useState<StatusCardTheme>('daily');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const lang: AppLanguage = store.preferences.language ?? 'en';
  const t = useMemo(() => getTranslations(lang), [lang]);

  const appUrl = useMemo(() => {
    if (typeof window === 'undefined') return 'https://mizan.app';
    const cleanPath = window.location.pathname === '/' ? '' : window.location.pathname;
    return `${window.location.origin}${cleanPath}`;
  }, []);

  const summary = useMemo(() => {
    const current = store.records[selectedDate];
    const prayedToday = current
      ? PRAYERS_META.filter(
          (p) =>
            current.prayers[p.id]?.status === 'prayed' ||
            current.prayers[p.id]?.status === 'qada'
        ).length
      : 0;
    const todayDhikr = getDailyDhikrTotal(current);
    const allTimeDhikr = Object.values(store.records).reduce(
      (sum, rec) => sum + getDailyDhikrTotal(rec),
      0
    );

    const todayKey = getLocalDateKey();
    let currentStreak = 0;
    let checkDate = todayKey;
    if (getPrayerCompletedCount(store.records[todayKey]) === 5) {
      while (getPrayerCompletedCount(store.records[checkDate]) === 5) {
        currentStreak++;
        checkDate = shiftDateKey(checkDate, -1);
      }
    } else {
      checkDate = shiftDateKey(todayKey, -1);
      while (getPrayerCompletedCount(store.records[checkDate]) === 5) {
        currentStreak++;
        checkDate = shiftDateKey(checkDate, -1);
      }
    }

    return {
      prayedToday,
      todayDhikr,
      allTimeDhikr,
      currentStreak,
      completedJuz: store.quranKhatam.completedJuz.length,
      khatamCount: store.quranKhatam.khatamCount,
    };
  }, [store.records, store.quranKhatam, selectedDate]);

  useEffect(() => {
    if (!isOpen || mode !== 'card' || !canvasRef.current) return;
    renderStatusCardToCanvas(canvasRef.current, {
      theme: cardTheme,
      language: lang,
      date: selectedDate,
      prayedToday: summary.prayedToday,
      todayDhikr: summary.todayDhikr,
      allTimeDhikr: summary.allTimeDhikr,
      currentStreak: summary.currentStreak,
      completedJuz: summary.completedJuz,
      khatamCount: summary.khatamCount,
      appUrl,
    });
  }, [isOpen, mode, cardTheme, lang, selectedDate, summary, appUrl]);

  if (!isOpen) return null;

  const shareMessage =
    mode === 'invite'
      ? t.shareInviteMessage(appUrl)
      : t.shareProgressMessage({
          date: selectedDate,
          prayed: summary.prayedToday,
          todayDhikr: summary.todayDhikr,
          allTimeDhikr: summary.allTimeDhikr,
          url: appUrl,
        });

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: t.brand,
        text: shareMessage,
        url: appUrl,
      });
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      const copied = await copyTextSafely(shareMessage);
      setFeedback(
        copied
          ? { type: 'success', message: t.shareCopiedMsg }
          : { type: 'error', message: t.shareFailedMsg }
      );
    }
  };

  const handleDownloadCard = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `mizan-milestone-${selectedDate}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setFeedback({ type: 'success', message: t.cardSavedMsg });
  };

  const handleShareCardFile = async () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], `mizan-milestone-${selectedDate}.png`, { type: 'image/png' });
      const nav = navigator as Navigator & {
        canShare?: (data: { files?: File[] }) => boolean;
      };
      if (canNativeShare && nav.canShare?.({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: t.brand,
            text: t.shareInviteMessage(appUrl),
          });
          return;
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') return;
        }
      }
      handleDownloadCard();
    }, 'image/png');
  };

  const handleCopyMessage = async () => {
    const ok = await copyTextSafely(shareMessage);
    setFeedback(
      ok
        ? { type: 'success', message: t.shareCopiedMsg }
        : { type: 'error', message: t.shareFailedMsg }
    );
  };

  const handleCopyLink = async () => {
    const ok = await copyTextSafely(appUrl);
    setFeedback(
      ok
        ? { type: 'success', message: t.shareCopiedLink }
        : { type: 'error', message: t.shareFailedMsg }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] shadow-xl">
        <div className="sm:hidden w-10 h-1.5 bg-stone-300 dark:bg-emerald-900 rounded-full mx-auto mt-3" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-stone-100 dark:border-emerald-950/60">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/50 flex items-center justify-center shrink-0">
              <RubElHizbIcon className="w-4 h-4 text-emerald-800 dark:text-emerald-400" />
            </div>
            <div>
              <h2
                id="share-modal-title"
                className="font-display text-xl font-semibold text-stone-900 dark:text-stone-100"
              >
                {t.shareModalTitle}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                {t.shareModalSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-emerald-950/50 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Mode Switcher (3 modes) */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('invite');
                setFeedback(null);
              }}
              className={`min-h-[42px] px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors inline-flex items-center justify-center gap-1.5 ${
                mode === 'invite'
                  ? 'bg-emerald-800 border-emerald-800 text-white dark:bg-emerald-700 dark:border-emerald-600'
                  : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-emerald-700/40 dark:bg-[#0B1210] dark:border-emerald-900/60 dark:text-stone-200'
              }`}
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.shareModeInvite}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('progress');
                setFeedback(null);
              }}
              className={`min-h-[42px] px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors inline-flex items-center justify-center gap-1.5 ${
                mode === 'progress'
                  ? 'bg-emerald-800 border-emerald-800 text-white dark:bg-emerald-700 dark:border-emerald-600'
                  : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-emerald-700/40 dark:bg-[#0B1210] dark:border-emerald-900/60 dark:text-stone-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.shareModeProgress}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('card');
                setFeedback(null);
              }}
              className={`min-h-[42px] px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors inline-flex items-center justify-center gap-1.5 ${
                mode === 'card'
                  ? 'bg-amber-700 border-amber-700 text-white dark:bg-amber-600 dark:border-amber-500'
                  : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-amber-700/40 dark:bg-[#0B1210] dark:border-emerald-900/60 dark:text-stone-200'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.shareModeCard}</span>
            </button>
          </div>

          {mode === 'card' ? (
            <div className="space-y-4">
              {/* Theme Selector */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'daily', label: t.cardThemeDaily },
                    { id: 'streak', label: t.cardThemeStreak },
                    { id: 'dhikr', label: t.cardThemeDhikr },
                    { id: 'quran', label: t.cardThemeQuran },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCardTheme(item.id)}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                      cardTheme === item.id
                        ? 'bg-emerald-800 border-emerald-800 text-white dark:bg-emerald-700'
                        : 'bg-stone-50 border-stone-200 text-stone-700 dark:bg-[#0B1210] dark:border-emerald-900/60 dark:text-stone-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Live Status Card Canvas Preview */}
              <div className="flex justify-center bg-stone-100/80 dark:bg-[#08100E] rounded-2xl p-3 border border-stone-200/80 dark:border-emerald-950/60">
                <canvas
                  ref={canvasRef}
                  className="w-full max-w-[260px] h-auto rounded-xl shadow-md"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadCard}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 dark:bg-emerald-700 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.downloadCardBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShareCardFile}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-700 text-white text-xs font-semibold hover:bg-amber-800 dark:bg-amber-600 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{t.shareCardBtn}</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Direct URL Row */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" />
                  <span>{t.shareLinkLabel}</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    dir="ltr"
                    value={appUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    className="flex-1 min-w-0 min-h-[42px] px-3 py-2 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] text-xs font-mono-tabular text-stone-700 dark:text-stone-200 focus:outline-none focus:border-emerald-700"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-white dark:bg-[#0B1210] hover:border-emerald-700/60 text-xs font-semibold text-stone-800 dark:text-stone-100 inline-flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>{t.shareCopyLinkBtn}</span>
                  </button>
                </div>
              </div>

              {/* Message Preview */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-stone-500 dark:text-stone-400 block">
                  {t.shareMessagePreview}
                </span>
                <div className="rounded-2xl border border-stone-200/90 dark:border-emerald-900/60 bg-stone-50/80 dark:bg-[#0B1210] p-3.5 text-xs text-stone-700 dark:text-stone-200 whitespace-pre-line leading-relaxed select-all">
                  {shareMessage}
                </div>
              </div>

              {/* Primary Share Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {canNativeShare && (
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="sm:col-span-2 min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 transition-colors"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>{t.shareNativeBtn}</span>
                  </button>
                )}

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F7A4D] text-white text-xs font-semibold hover:bg-[#19643F] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t.shareWhatsappBtn}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-emerald-900/60 bg-stone-50 dark:bg-[#0B1210] text-xs font-semibold text-stone-800 dark:text-stone-100 hover:border-emerald-700/50 transition-colors"
                >
                  <Copy className="w-4 h-4 text-emerald-800 dark:text-emerald-400" />
                  <span>{t.shareCopyMessageBtn}</span>
                </button>
              </div>
            </>
          )}

          {feedback && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-medium flex items-center gap-2 ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
              }`}
            >
              {feedback.type === 'success' && <Check className="w-3.5 h-3.5 shrink-0" />}
              <span>{feedback.message}</span>
            </div>
          )}

          {/* Mobile App Tip */}
          <div className="rounded-2xl border border-amber-200/80 dark:border-amber-800/40 bg-amber-50/70 dark:bg-amber-950/20 px-4 py-3 flex items-start gap-2.5">
            <Smartphone className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <p className="font-semibold text-amber-900 dark:text-amber-200">
                {t.shareInstallTipTitle}
              </p>
              <p className="text-amber-800/90 dark:text-amber-300/85 mt-0.5">
                {t.shareInstallTipDesc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
