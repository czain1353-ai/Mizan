import { AppLanguage } from '../types/companion';
import { parseDateKey, shiftDateKey } from './storage';

export interface HijriParts {
  day: number;
  month: number;
  year: number;
  monthName: string;
  monthNameUr: string;
}

export interface SpecialIslamicDay {
  title: string;
  arabicTitle?: string;
  subtitle: string;
  tier: 'major' | 'sacred' | 'sunnah';
}

export interface UpcomingSpecialDay {
  dateKey: string;
  hijriLabel: string;
  gregorianShort: string;
  daysUntil: number;
  special: SpecialIslamicDay;
}

const HIJRI_MONTH_NAMES = [
  'Muharram',
  'Safar',
  'Rabi al-Awwal',
  'Rabi al-Thani',
  'Jumada al-Awwal',
  'Jumada al-Thani',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhul Qa'dah",
  'Dhul Hijjah',
];

const HIJRI_MONTH_NAMES_UR = [
  'محرم',
  'صفر',
  'ربیع الاول',
  'ربیع الثانی',
  'جمادی الاول',
  'جمادی الثانی',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذوالقعدہ',
  'ذوالحجہ',
];

function parseNumericPart(val: string): number {
  const normalized = val.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const num = Number.parseInt(normalized, 10);
  return Number.isNaN(num) ? 0 : num;
}

export function getHijriParts(dateKey: string): HijriParts | null {
  const date = parseDateKey(dateKey);
  const locales = ['en-u-ca-islamic-umalqura', 'en-u-ca-islamic'];

  for (const locale of locales) {
    try {
      const formatter = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
      });
      const parts = formatter.formatToParts(date);
      const dayPart = parts.find((p) => p.type === 'day')?.value ?? '';
      const monthPart = parts.find((p) => p.type === 'month')?.value ?? '';
      const yearPart = parts.find((p) => p.type === 'year')?.value ?? '';

      const day = parseNumericPart(dayPart);
      const month = parseNumericPart(monthPart);
      const year = parseNumericPart(yearPart);

      if (day >= 1 && day <= 30 && month >= 1 && month <= 12) {
        return {
          day,
          month,
          year,
          monthName: HIJRI_MONTH_NAMES[month - 1] ?? `Month ${month}`,
          monthNameUr: HIJRI_MONTH_NAMES_UR[month - 1] ?? `${month}`,
        };
      }
    } catch {
      // Try next calendar locale
    }
  }
  return null;
}

export function getSpecialIslamicDay(
  dateKey: string,
  language: AppLanguage = 'en'
): SpecialIslamicDay | null {
  const hijri = getHijriParts(dateKey);
  const date = parseDateKey(dateKey);
  const isFriday = date.getDay() === 5;
  const ur = language === 'ur';

  if (hijri) {
    const { month, day } = hijri;

    // 1. Ramadan (Entire 9th Month)
    if (month === 9) {
      if (day === 1) {
        return {
          title: ur ? 'یکم رمضان · رمضان مبارک' : '1st Ramadan · Ramadan Mubarak',
          arabicTitle: 'رَمَضَان مُبَارَك',
          subtitle: ur
            ? 'روزوں، تلاوتِ قرآن اور تراویح کے بابرکت مہینے کا پہلا دن۔'
            : 'First day of the blessed month of fasting, Quran, and Taraweeh.',
          tier: 'major',
        };
      }
      if (day === 17) {
        return {
          title: ur ? '۱۷ رمضان · یومِ فرقان (غزوہ بدر)' : '17th Ramadan · Yaum al-Furqan',
          arabicTitle: 'غَزْوَةُ بَدْر',
          subtitle: ur
            ? 'غزوہ بدر کی یاد اور رحمتوں بھرا بابرکت دن۔'
            : 'Blessed Ramadan day commemorating the Battle of Badr.',
          tier: 'major',
        };
      }
      if (day === 27) {
        return {
          title: ur ? '۲۷ رمضان · شبِ قدر (طاق رات)' : '27th Ramadan · Laylatul Qadr Night',
          arabicTitle: 'لَيْلَةُ الْقَدْر',
          subtitle: ur
            ? 'آخری عشرے کی طاق رات — ہزار مہینوں سے بہتر رات۔'
            : 'Odd night of the final ten — better than a thousand months.',
          tier: 'major',
        };
      }
      if (day === 21 || day === 23 || day === 25 || day === 29) {
        return {
          title: ur
            ? `رمضان دن ${day} · آخری عشرے کی طاق رات`
            : `Ramadan Day ${day} · Odd Night of Last Ten`,
          arabicTitle: 'الْعَشْرُ الْأَوَاخِر',
          subtitle: ur
            ? 'نوافل، دعا اور تلاوت کے ذریعے شبِ قدر تلاش کریں۔'
            : 'Seek Laylatul Qadr with night prayer, Quran, and duaa.',
          tier: 'major',
        };
      }
      return {
        title: ur ? `رمضان مبارک · روزہ ${day}` : `Ramadan Mubarak · Day ${day}`,
        arabicTitle: 'شَهْرُ رَمَضَان',
        subtitle: ur
          ? 'روزے، رحمت، مغفرت اور روزانہ تلاوتِ قرآن کا بابرکت مہینہ۔'
          : 'Blessed month of fasting, mercy, forgiveness, and daily Quran.',
        tier: 'major',
      };
    }

    // 2. Sha'ban (8th Month)
    if (month === 8 && day === 15) {
      return {
        title: ur ? 'شبِ برات · ۱۵ شعبان' : "Shab-e-Barat · 15th Sha'ban",
        arabicTitle: 'لَيْلَةُ الْبَرَاءَة',
        subtitle: ur
          ? 'مغفرت طلب کرنے اور رمضان المبارک کی تیاری کی رات۔'
          : 'Night of seeking forgiveness and preparing the heart for Ramadan.',
        tier: 'major',
      };
    }

    // 3. Rajab (7th Month)
    if (month === 7 && day === 27) {
      return {
        title: ur ? 'شبِ معراج · ۲۷ رجب' : 'Shab-e-Miraj · 27th Rajab',
        arabicTitle: 'الْإِسْرَاءُ وَالْمِعْرَاج',
        subtitle: ur
          ? 'واقعہ معراج اور پانچ فرض نمازوں کے عظیم تحفے کی یادگار رات۔'
          : 'Commemorating the Night Journey & the gift of the five daily prayers.',
        tier: 'major',
      };
    }
    if (month === 7 && day === 1) {
      return {
        title: ur ? 'یکم رجب · حرمت والا مہینہ' : '1st Rajab · Sacred Month Begins',
        arabicTitle: 'شَهْرُ رَجَب',
        subtitle: ur
          ? 'چار حرمت والے مہینوں میں سے ایک، رمضان کی طرف روحانی سفر کا آغاز۔'
          : 'One of the four sacred months; spiritual countdown toward Ramadan.',
        tier: 'sacred',
      };
    }

    // 4. Shawwal (10th Month)
    if (month === 10 && day === 1) {
      return {
        title: ur ? 'عید الفطر مبارک · یکم شوال' : 'Eid al-Fitr Mubarak · 1st Shawwal',
        arabicTitle: 'عِيدُ الْفِطْر',
        subtitle: ur
          ? 'شکرگزاری، نمازِ عید، صدقہ فطر اور خوشیوں کا بابرکت دن۔'
          : 'Day of gratitude, Eid prayer, Zakat al-Fitr, and joyful community.',
        tier: 'major',
      };
    }
    if (month === 10 && day >= 2 && day <= 7) {
      return {
        title: ur ? `شوال دن ${day} · شش عید کے روزے` : `Shawwal Day ${day} · Sunnah Fasting Window`,
        arabicTitle: 'صِيَامُ سِتٍّ مِنْ شَوَّال',
        subtitle: ur
          ? 'شوال کے چھ نفلی روزے پورے سال کے روزوں کے برابر اجر رکھتے ہیں۔'
          : 'Fasting six days in Shawwal carries the reward of a full year.',
        tier: 'sunnah',
      };
    }

    // 5. Dhul Hijjah (12th Month)
    if (month === 12 && day === 9) {
      return {
        title: ur ? 'یومِ عرفہ · ۹ ذوالحجہ' : 'Day of Arafah · 9th Dhul Hijjah',
        arabicTitle: 'يَوْمُ عَرَفَة',
        subtitle: ur
          ? 'دعا، تکبیرات اور نفلی روزے کے لیے سال کا بہترین دن۔'
          : 'Best day of the year for duaa, takbir, and recommended fasting.',
        tier: 'major',
      };
    }
    if (month === 12 && day === 10) {
      return {
        title: ur ? 'عید الاضحیٰ مبارک · ۱۰ ذوالحجہ' : 'Eid al-Adha Mubarak · 10th Dhul Hijjah',
        arabicTitle: 'عِيدُ الْأَضْحَى',
        subtitle: ur
          ? 'قربانی، نمازِ عید اور تکبیراتِ تشریق کا مبارک دن۔'
          : 'Festival of Sacrifice, Eid prayer, Qurbani, and Takbirat.',
        tier: 'major',
      };
    }
    if (month === 12 && day >= 1 && day <= 8) {
      return {
        title: ur
          ? `${day} ذوالحجہ · عشرہ ذوالحجہ`
          : `${day} Dhul Hijjah · Sacred Ten Days`,
        arabicTitle: 'عَشْرُ ذِي الْحِجَّة',
        subtitle: ur
          ? 'نیک اعمال اور ذکرِ الٰہی کے لیے اللہ کے نزدیک محبوب ترین دن۔'
          : 'The most beloved days to Allah for good deeds and dhikr.',
        tier: 'sacred',
      };
    }
    if (month === 12 && day >= 11 && day <= 13) {
      return {
        title: ur
          ? `${day} ذوالحجہ · ایامِ تشریق`
          : `${day} Dhul Hijjah · Days of Tashreeq`,
        arabicTitle: 'أَيَّامُ التَّشْرِيق',
        subtitle: ur
          ? 'ہر فرض نماز کے بعد تکبیرات اور ذکر و شکر کے دن۔'
          : 'Days of remembrance, gratitude, and Takbir after every fard prayer.',
        tier: 'sacred',
      };
    }

    // 6. Muharram (1st Month)
    if (month === 1 && day === 1) {
      return {
        title: ur
          ? `نیا اسلامی سال · یکم محرم ${hijri.year} ہجری`
          : `Islamic New Year · 1st Muharram ${hijri.year} AH`,
        arabicTitle: 'رَأْسُ السَّنَةِ الْهِجْرِيَّة',
        subtitle: ur
          ? 'محرم الحرام کے بابرکت مہینے میں نئے ہجری سال کا آغاز۔'
          : 'Start of a new Hijri year in the sacred month of Muharram.',
        tier: 'major',
      };
    }
    if (month === 1 && day === 9) {
      return {
        title: ur ? '۹ محرم · تاسوعاء' : "9th Muharram · Tasu'a",
        arabicTitle: 'تَاسُوعَاء',
        subtitle: ur
          ? 'یومِ عاشوراء کے ساتھ مسنون روزے کا دن۔'
          : 'Recommended day to fast alongside the Day of Ashura.',
        tier: 'sacred',
      };
    }
    if (month === 1 && day === 10) {
      return {
        title: ur ? '۱۰ محرم · یومِ عاشوراء' : '10th Muharram · Day of Ashura',
        arabicTitle: 'يَوْمُ عَاشُورَاء',
        subtitle: ur
          ? 'روزے، شکرگزاری اور غور و فکر کا مقدس دن۔'
          : 'Sacred day of gratitude, fasting, and reflection.',
        tier: 'major',
      };
    }

    // 7. Rabi al-Awwal (3rd Month)
    if (month === 3 && day === 12) {
      return {
        title: ur
          ? '۱۲ ربیع الاول · عید میلاد النبی ﷺ'
          : '12th Rabi al-Awwal · Mawlid al-Nabi ﷺ',
        arabicTitle: 'رَبِيعُ الْأَوَّل',
        subtitle: ur
          ? 'سیرتِ طیبہ پر غور کریں اور کثرت سے درود شریف پڑھیں۔'
          : 'Reflect on the Seerah and send abundant Durood Sharif.',
        tier: 'sacred',
      };
    }

    // 8. Ayyam al-Beed
    if (day === 13 || day === 14 || day === 15) {
      return {
        title: ur
          ? `ایامِ بیض · ${day} ${hijri.monthNameUr}`
          : `Ayyam al-Beed · ${day} ${hijri.monthName}`,
        arabicTitle: 'الأَيَّامُ الْبِيض',
        subtitle: ur
          ? 'ہر قمری مہینے کے ۱۳، ۱۴ اور ۱۵ تاریخ کے مسنون روزے۔'
          : 'Sunnah White Days recommended for voluntary fasting.',
        tier: 'sunnah',
      };
    }
  }

  // Weekly Friday (Jumu'ah)
  if (isFriday) {
    return {
      title: ur ? 'جمعہ مبارک · بابرکت دن' : "Jumu'ah Mubarak · Blessed Friday",
      arabicTitle: 'جُمُعَةٌ مُبَارَكَة',
      subtitle: ur
        ? 'سورہ کہف کی تلاوت، نمازِ جمعہ اور کثرت سے درود شریف کا اہتمام کریں۔'
        : 'Recite Surah Al-Kahf, attend Jumu’ah, and increase Durood Sharif.',
      tier: 'sunnah',
    };
  }

  return null;
}

export function getUpcomingSpecialDays(
  fromDateKey: string,
  maxItems = 6,
  language: AppLanguage = 'en'
): UpcomingSpecialDay[] {
  const results: UpcomingSpecialDay[] = [];
  const seenMilestoneKeys = new Set<string>();

  for (let offset = 0; offset <= 365; offset++) {
    const dateKey = shiftDateKey(fromDateKey, offset);
    const hijri = getHijriParts(dateKey);
    if (!hijri) continue;

    const special = getSpecialIslamicDay(dateKey, language);
    if (!special || special.tier === 'sunnah') continue;

    if (hijri.month === 9 && hijri.day !== 1 && hijri.day !== 17 && hijri.day !== 27) {
      if (offset !== 0) continue;
    }
    if (hijri.month === 12 && hijri.day >= 2 && hijri.day <= 8 && offset !== 0) {
      continue;
    }

    const dedupeKey = `${hijri.year}-${hijri.month}-${hijri.day}`;
    if (seenMilestoneKeys.has(dedupeKey)) continue;
    seenMilestoneKeys.add(dedupeKey);

    const d = parseDateKey(dateKey);
    const gregorianShort = new Intl.DateTimeFormat(
      language === 'ur' ? 'ur-PK' : 'en-US',
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }
    ).format(d);

    const hijriLabel =
      language === 'ur'
        ? `${hijri.day} ${hijri.monthNameUr} ${hijri.year} ہجری`
        : `${hijri.day} ${hijri.monthName} ${hijri.year} AH`;

    results.push({
      dateKey,
      hijriLabel,
      gregorianShort,
      daysUntil: offset,
      special,
    });

    if (results.length >= maxItems) break;
  }

  return results;
}
