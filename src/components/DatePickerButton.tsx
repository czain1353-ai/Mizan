import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, MoonStar, X } from 'lucide-react';
import { AppLanguage, DailyRecord } from '../types/companion';
import {
  getDailyDhikrTotal,
  getLocalDateKey,
  getPrayerCompletedCount,
  parseDateKey,
} from '../utils/storage';
import { getHijriParts, getSpecialIslamicDay, SpecialIslamicDay } from '../utils/islamicDates';
import { getTranslations } from '../utils/i18n';

interface DatePickerButtonProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  allRecords?: Record<string, DailyRecord>;
  label?: string;
  language?: AppLanguage;
}

export const DatePickerButton: React.FC<DatePickerButtonProps> = ({
  selectedDate,
  onSelectDate,
  allRecords = {},
  label = 'Any Date',
  language = 'en',
}) => {
  const t = useMemo(() => getTranslations(language), [language]);
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredSpecial, setHoveredSpecial] = useState<{
    dateKey: string;
    hijriText: string;
    special: SpecialIslamicDay | null;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const todayKey = getLocalDateKey();
  const initialDate = useMemo(() => parseDateKey(selectedDate), [selectedDate]);
  const [viewYear, setViewYear] = useState(() => initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => initialDate.getMonth());

  useEffect(() => {
    if (isOpen) {
      const d = parseDateKey(selectedDate);
      setViewYear(d.getFullYear());
      setViewMonth(d.getMonth());
      const h = getHijriParts(selectedDate);
      setHoveredSpecial({
        dateKey: selectedDate,
        hijriText: h
          ? language === 'ur'
            ? `${h.day} ${h.monthNameUr} ${h.year} ہجری`
            : `${h.day} ${h.monthName} ${h.year} AH`
          : selectedDate,
        special: getSpecialIslamicDay(selectedDate, language),
      });
    }
  }, [isOpen, selectedDate, language]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat(language === 'ur' ? 'ur-PK' : 'en-US', {
      month: 'long',
      year: 'numeric',
    }).format(new Date(viewYear, viewMonth, 1));
  }, [viewYear, viewMonth, language]);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDayOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: (
      | {
          key: string;
          day: number;
          hasActivity: boolean;
          hijriText: string;
          special: SpecialIslamicDay | null;
        }
      | null
    )[] = [];

    for (let i = 0; i < startWeekday; i++) {
      cells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const mStr = String(viewMonth + 1).padStart(2, '0');
      const dStr = String(day).padStart(2, '0');
      const key = `${viewYear}-${mStr}-${dStr}`;
      const rec = allRecords[key];
      const hasActivity =
        getPrayerCompletedCount(rec) > 0 || getDailyDhikrTotal(rec) > 0 || Boolean(rec?.note?.trim());
      const hijri = getHijriParts(key);
      const special = getSpecialIslamicDay(key, language);

      cells.push({
        key,
        day,
        hasActivity,
        hijriText: hijri
          ? language === 'ur'
            ? `${hijri.day} ${hijri.monthNameUr} ${hijri.year} ہجری`
            : `${hijri.day} ${hijri.monthName} ${hijri.year} AH`
          : key,
        special,
      });
    }

    return cells;
  }, [viewYear, viewMonth, allRecords, language]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="flex items-center gap-2 min-h-[42px] px-3.5 py-2 rounded-xl border border-[#DFDDD3] dark:border-[#1B2D27] bg-[#F5F4EF] dark:bg-[#08100E] text-xs font-medium text-stone-700 dark:text-stone-200 hover:border-emerald-700/60 dark:hover:border-emerald-500/60 transition-colors whitespace-nowrap"
      >
        <Calendar className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
        <span>{label}</span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] sm:hidden"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-label={t.chooseDiaryDate}
            className={`fixed inset-x-4 bottom-20 z-50 sm:absolute sm:inset-auto ${
              language === 'ur' ? 'sm:left-0' : 'sm:right-0'
            } sm:top-full sm:mt-2 sm:w-84 rounded-2xl bg-[#FCFBF8] dark:bg-[#0F1A17] border border-[#E4E2DA] dark:border-[#1B2D27] shadow-xl p-4`}
          >
            {/* Month / Year Navigation */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label={t.prevMonth}
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#E4E2DA] dark:border-[#1B2D27] text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-emerald-950/50 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="font-display text-lg font-semibold text-stone-900 dark:text-stone-100">
                {monthLabel}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={goNextMonth}
                  aria-label={t.nextMonth}
                  className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#E4E2DA] dark:border-[#1B2D27] text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-emerald-950/50 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close"
                  className="sm:hidden min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 dark:text-stone-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-stone-500 dark:text-stone-400 mb-1.5">
              {t.weekdaysShort.map((d) => (
                <div key={d} className="py-1 truncate">
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar Days Grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((cell, idx) => {
                if (!cell) {
                  return <div key={`empty-${idx}`} className="h-9" />;
                }
                const isSelected = cell.key === selectedDate;
                const isCurrentToday = cell.key === todayKey;
                const isMajorSpecial =
                  cell.special?.tier === 'major' || cell.special?.tier === 'sacred';

                return (
                  <button
                    key={cell.key}
                    type="button"
                    onMouseEnter={() =>
                      setHoveredSpecial({
                        dateKey: cell.key,
                        hijriText: cell.hijriText,
                        special: cell.special,
                      })
                    }
                    onClick={() => {
                      onSelectDate(cell.key);
                      setIsOpen(false);
                    }}
                    title={cell.special ? `${cell.hijriText} — ${cell.special.title}` : cell.hijriText}
                    className={`relative h-9 rounded-lg font-mono-tabular text-xs font-medium flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-emerald-800 text-white dark:bg-emerald-600 font-semibold'
                        : isMajorSpecial
                        ? 'bg-amber-50 text-amber-900 border border-amber-300/80 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-700/60'
                        : isCurrentToday
                        ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200 font-semibold'
                        : 'text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-emerald-950/50'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {isMajorSpecial && !isSelected && (
                      <span
                        className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-600 dark:bg-amber-400"
                        aria-hidden="true"
                      />
                    )}
                    {cell.hasActivity && !isSelected && (
                      <span
                        className="absolute bottom-1 w-1 h-1 rounded-full bg-emerald-700 dark:bg-emerald-400"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active / Hovered Hijri & Special Occasion Readout */}
            {hoveredSpecial && (
              <div className="mt-3 rounded-xl bg-[#F5F4EF] dark:bg-[#08100E] border border-[#E4E2DA] dark:border-[#1B2D27] px-3 py-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 font-mono-tabular text-[11px] text-stone-500 dark:text-stone-400">
                  <span dir="ltr">{hoveredSpecial.dateKey}</span>
                  <span>{hoveredSpecial.hijriText}</span>
                </div>
                {hoveredSpecial.special ? (
                  <div className="mt-1 flex items-start gap-1.5 text-amber-800 dark:text-amber-300 font-medium">
                    <MoonStar className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{hoveredSpecial.special.title}</span>
                  </div>
                ) : (
                  <div className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">
                    {t.regularDailyLog}
                  </div>
                )}
              </div>
            )}

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-[#E4E2DA] dark:border-[#1B2D27]">
              <span className="text-[11px] text-stone-500 dark:text-stone-400">
                {t.goldHighlightsNote}
              </span>
              <button
                type="button"
                onClick={() => {
                  onSelectDate(todayKey);
                  setIsOpen(false);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 transition-colors"
              >
                {t.todayBtn}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
