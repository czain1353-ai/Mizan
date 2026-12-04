export interface AzkarItem {
  id: string;
  period: 'morning' | 'evening' | 'both';
  arabic: string;
  titleEn: string;
  titleUr: string;
  meaningEn: string;
  meaningUr: string;
  targetCount: number;
}

export const MASNOON_AZKAR: AzkarItem[] = [
  {
    id: 'ayat_kursi',
    period: 'both',
    arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ',
    titleEn: 'Ayat al-Kursi',
    titleUr: 'آیت الکرسی',
    meaningEn: 'Protection until the next prayer & night/day',
    meaningUr: 'صبح و شام اللہ کی حفاظت کا حصار',
    targetCount: 1,
  },
  {
    id: 'three_quls',
    period: 'both',
    arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ · الفلق · الناس',
    titleEn: 'Three Quls (Ikhlas, Falaq, Nas)',
    titleUr: 'تینوں قل (اخلاص، فلق، ناس)',
    meaningEn: 'Recite 3 times morning & evening for sufficiency',
    meaningUr: 'صبح و شام تین تین مرتبہ ہر شر سے حفاظت کے لیے',
    targetCount: 3,
  },
  {
    id: 'sayyid_istighfar',
    period: 'both',
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ خَلَقْتَنِي',
    titleEn: 'Sayyid al-Istighfar',
    titleUr: 'سید الاستغفار',
    meaningEn: 'The chief prayer of seeking forgiveness with conviction',
    meaningUr: 'معافی مانگنے کی سب سے افضل دعا',
    targetCount: 1,
  },
  {
    id: 'bismillah_protection',
    period: 'both',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ',
    titleEn: 'Bismillahil-ladhi la yadurru...',
    titleUr: 'بسم اللہ الذی لا یضر مع اسمہ شیء',
    meaningEn: 'Nothing on earth or heaven can harm the one who recites 3x',
    meaningUr: 'تین بار پڑھنے سے زمین و آسمان کی کوئی چیز نقصان نہیں پہنچاتی',
    targetCount: 3,
  },
  {
    id: 'asbahna_amsayna',
    period: 'morning',
    arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ',
    titleEn: 'Morning Remembrance (Asbahna)',
    titleUr: 'صبح کی دعا (اصبحنا و اصبح الملک للہ)',
    meaningEn: 'We have reached the morning and all dominion belongs to Allah',
    meaningUr: 'ہم نے صبح کی اور تمام بادشاہت اللہ ہی کے لیے ہے',
    targetCount: 1,
  },
  {
    id: 'amsayna_evening',
    period: 'evening',
    arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ وَالْحَمْدُ لِلَّهِ',
    titleEn: 'Evening Remembrance (Amsayna)',
    titleUr: 'شام کی دعا (امسینا و امسی الملک للہ)',
    meaningEn: 'We have reached the evening and all dominion belongs to Allah',
    meaningUr: 'ہم نے شام کی اور تمام بادشاہت اللہ ہی کے لیے ہے',
    targetCount: 1,
  },
  {
    id: 'hasbiyallah',
    period: 'both',
    arabic: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ',
    titleEn: 'HasbiyAllahu la ilaha illa Huwa',
    titleUr: 'حسبی اللہ لا الہ الا ہو علیہ توکلت',
    meaningEn: 'Sufficient for me is Allah — recite 7x morning & evening',
    meaningUr: 'سات بار پڑھنے سے اللہ دنیا و آخرت کے غموں میں کافی ہو جاتا ہے',
    targetCount: 7,
  },
  {
    id: 'raditu_billahi',
    period: 'both',
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا وَبِالْإِسْلَامِ دِينًا وَبِمُحَمَّدٍ نَبِيًّا',
    titleEn: 'Raditu billahi Rabba...',
    titleUr: 'رضیت باللہ رباً و بالاسلام دیناً',
    meaningEn: 'Pleased with Allah as Lord, Islam as Deen, Muhammad ﷺ as Prophet',
    meaningUr: 'تین بار پڑھنے پر قیامت کے دن اللہ کی رضا کی بشارت',
    targetCount: 3,
  },
  {
    id: 'subhanallahi_bihamdihi',
    period: 'both',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    titleEn: 'SubhanAllahi wa bihamdihi',
    titleUr: 'سبحان اللہ و بحمدہ',
    meaningEn: 'Recite 100x morning & evening — sins forgiven like sea foam',
    meaningUr: 'صبح و شام ۱۰۰ مرتبہ پڑھنے سے گناہ معاف کر دیے جاتے ہیں',
    targetCount: 100,
  },
];

export interface WazifaPreset {
  nameEn: string;
  nameUr: string;
  arabic: string;
  target: number;
}

export const WAZIFA_PRESETS: WazifaPreset[] = [
  {
    nameEn: 'Astaghfirullah',
    nameUr: 'استغفراللہ',
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ',
    target: 100,
  },
  {
    nameEn: 'Ayat-e-Kareema',
    nameUr: 'آیتِ کریمہ',
    arabic: 'لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    target: 313,
  },
  {
    nameEn: 'La hawla wa la quwwata',
    nameUr: 'لاحول و لا قوۃ الا باللہ',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    target: 100,
  },
  {
    nameEn: 'Ya Hayyu Ya Qayyum',
    nameUr: 'یا حی یا قیوم',
    arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ',
    target: 100,
  },
];
