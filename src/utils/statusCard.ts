import { AppLanguage } from '../types/companion';

export type StatusCardTheme = 'daily' | 'streak' | 'dhikr' | 'quran';

export interface StatusCardPayload {
  theme: StatusCardTheme;
  language: AppLanguage;
  date: string;
  prayedToday: number;
  todayDhikr: number;
  allTimeDhikr: number;
  currentStreak: number;
  completedJuz: number;
  khatamCount: number;
  appUrl: string;
}

function drawRubElHizb(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  strokeColor: string,
  accentColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(2, size * 0.06);
  ctx.strokeRect(-size / 2, -size / 2, size, size);

  ctx.save();
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = accentColor;
  ctx.strokeRect(-size / 2, -size / 2, size, size);
  ctx.restore();

  ctx.fillStyle = '#063729';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.24, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(2, size * 0.05);
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.24, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function renderStatusCardToCanvas(
  canvas: HTMLCanvasElement,
  payload: StatusCardPayload
): void {
  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isUr = payload.language === 'ur';

  // Deep obsidian-emerald architectural gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#072E23');
  grad.addColorStop(0.55, '#05221A');
  grad.addColorStop(1, '#031510');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle geometric lattice grid lines
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.06)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 90) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Outer brass double frame
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.strokeStyle = 'rgba(245, 244, 239, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(66, 66, W - 132, H - 132);

  // Top emblem
  drawRubElHizb(ctx, W / 2, 185, 84, '#F5F4EF', '#D4AF37');

  // Arabic Basmala / Praise
  ctx.textAlign = 'center';
  ctx.fillStyle = '#EAB308';
  ctx.font = '600 40px Amiri, serif';
  ctx.fillText('الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', W / 2, 310);

  // App Title
  ctx.fillStyle = '#F5F4EF';
  ctx.font = isUr ? '700 44px "Noto Nastaliq Urdu", sans-serif' : '600 46px "Cormorant Garamond", serif';
  ctx.fillText(isUr ? 'میزان — روزانہ اسلامی ساتھی' : 'Mizan · Islamic Daily Companion', W / 2, 390);

  // Theme-specific Hero Metric
  let heading = '';
  let heroNum = '';
  let subline = '';

  if (payload.theme === 'daily') {
    heading = isUr ? 'آج کی عبادت کا ریکارڈ' : "Today's Ibadah Reflection";
    heroNum = `${payload.prayedToday}/5`;
    subline = isUr
      ? `نمازیں ادا · ${payload.todayDhikr.toLocaleString()} آج کا ذکر`
      : `Prayers Logged · ${payload.todayDhikr.toLocaleString()} Daily Dhikr`;
  } else if (payload.theme === 'streak') {
    heading = isUr ? 'مسلسل ۵ نمازوں کا تسلسل' : '5/5 Prayer Consistency Streak';
    heroNum = isUr ? `${payload.currentStreak} دن` : `${payload.currentStreak} Days`;
    subline = isUr
      ? `استقامت اور پابندی کی طرف ایک قدم`
      : 'Steadfast in daily Salah remembrance';
  } else if (payload.theme === 'dhikr') {
    heading = isUr ? 'مجموعی تسبیح و اذکار' : 'All-Time Dhikr Milestone';
    heroNum = payload.allTimeDhikr.toLocaleString();
    subline = isUr
      ? `سبحان اللہ، الحمد للہ، اللہ اکبر اور درود شریف`
      : 'SubhanAllah · Alhamdulillah · Allahu Akbar · Durood';
  } else {
    heading = isUr ? 'قرآنِ پاک تکمیل (پارے)' : 'Quran Khatam Progress';
    heroNum = `${payload.completedJuz}/30`;
    subline = isUr
      ? `پارے مکمل · ${payload.khatamCount} ختمِ قرآن`
      : `Juz Completed · ${payload.khatamCount} Full Khatam`;
  }

  // Center Framed Arch Card
  const cardX = 115;
  const cardY = 470;
  const cardW = W - 230;
  const cardH = 440;

  ctx.fillStyle = 'rgba(252, 251, 248, 0.06)';
  ctx.fillRect(cardX, cardY, cardW, cardH);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(cardX, cardY, cardW, cardH);

  ctx.fillStyle = '#D1FAE5';
  ctx.font = isUr ? '600 32px "Noto Nastaliq Urdu", sans-serif' : '600 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(heading, W / 2, cardY + 100);

  ctx.fillStyle = '#FBBF24';
  ctx.font = '700 124px "JetBrains Mono", monospace';
  ctx.fillText(heroNum, W / 2, cardY + 255);

  ctx.fillStyle = '#E7E5E4';
  ctx.font = isUr ? '500 28px "Noto Nastaliq Urdu", sans-serif' : '500 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subline, W / 2, cardY + 355);

  // Bottom 3 mini summary pillars
  const rowY = 1030;
  const cols = [
    {
      label: isUr ? 'تاریخ' : 'DATE',
      val: payload.date,
    },
    {
      label: isUr ? 'آج کی نمازیں' : 'SALAH TODAY',
      val: `${payload.prayedToday}/5`,
    },
    {
      label: isUr ? 'کل اذکار' : 'TOTAL DHIKR',
      val: payload.allTimeDhikr.toLocaleString(),
    },
  ];

  cols.forEach((col, i) => {
    const cx = 225 + i * 315;
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = isUr ? '600 22px "Noto Nastaliq Urdu", sans-serif' : '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(col.label, cx, rowY);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 32px "JetBrains Mono", monospace';
    ctx.fillText(col.val, cx, rowY + 52);
  });

  // Footer
  ctx.fillStyle = 'rgba(212, 175, 55, 0.8)';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(payload.appUrl.replace(/^https?:\/\//, ''), W / 2, H - 110);
}
