import { CalcMethodId, PrayerName } from '../types/companion';

export interface CityPreset {
  id: string;
  nameEn: string;
  nameUr: string;
  lat: number;
  lng: number;
  defaultMethod: CalcMethodId;
  defaultAsr: 'standard' | 'hanafi';
}

export const CITY_PRESETS: CityPreset[] = [
  { id: 'karachi', nameEn: 'Karachi', nameUr: 'کراچی', lat: 24.8607, lng: 67.0011, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
  { id: 'lahore', nameEn: 'Lahore', nameUr: 'لاہور', lat: 31.5204, lng: 74.3587, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
  { id: 'islamabad', nameEn: 'Islamabad', nameUr: 'اسلام آباد', lat: 33.6844, lng: 73.0479, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
  { id: 'pakpattan', nameEn: 'Pakpattan', nameUr: 'پاکپتن', lat: 30.3519, lng: 73.3822, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
  { id: 'makkah', nameEn: 'Makkah', nameUr: 'مکہ مکرمہ', lat: 21.4225, lng: 39.8262, defaultMethod: 'makkah', defaultAsr: 'standard' },
  { id: 'madinah', nameEn: 'Madinah', nameUr: 'مدینہ منورہ', lat: 24.4672, lng: 39.6111, defaultMethod: 'makkah', defaultAsr: 'standard' },
  { id: 'dubai', nameEn: 'Dubai', nameUr: 'دبئی', lat: 25.2048, lng: 55.2708, defaultMethod: 'makkah', defaultAsr: 'standard' },
  { id: 'riyadh', nameEn: 'Riyadh', nameUr: 'ریاض', lat: 24.7136, lng: 46.6753, defaultMethod: 'makkah', defaultAsr: 'standard' },
  { id: 'delhi', nameEn: 'New Delhi', nameUr: 'نئی دہلی', lat: 28.6139, lng: 77.209, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
  { id: 'dhaka', nameEn: 'Dhaka', nameUr: 'ڈھاکہ', lat: 23.8103, lng: 90.4125, defaultMethod: 'karachi', defaultAsr: 'hanafi' },
  { id: 'istanbul', nameEn: 'Istanbul', nameUr: 'استنبول', lat: 41.0082, lng: 28.9784, defaultMethod: 'mwl', defaultAsr: 'hanafi' },
  { id: 'cairo', nameEn: 'Cairo', nameUr: 'قاہرہ', lat: 30.0444, lng: 31.2357, defaultMethod: 'egypt', defaultAsr: 'standard' },
  { id: 'london', nameEn: 'London', nameUr: 'لندن', lat: 51.5072, lng: -0.1276, defaultMethod: 'mwl', defaultAsr: 'hanafi' },
  { id: 'newyork', nameEn: 'New York', nameUr: 'نیویارک', lat: 40.7128, lng: -74.006, defaultMethod: 'isna', defaultAsr: 'standard' },
  { id: 'toronto', nameEn: 'Toronto', nameUr: 'ٹورنٹو', lat: 43.6532, lng: -79.3832, defaultMethod: 'isna', defaultAsr: 'standard' },
  { id: 'kl', nameEn: 'Kuala Lumpur', nameUr: 'کوالالمپور', lat: 3.139, lng: 101.6869, defaultMethod: 'mwl', defaultAsr: 'standard' },
  { id: 'jakarta', nameEn: 'Jakarta', nameUr: 'جکارتہ', lat: -6.2088, lng: 106.8456, defaultMethod: 'mwl', defaultAsr: 'standard' },
];

export const CALC_METHODS: {
  id: CalcMethodId;
  labelEn: string;
  labelUr: string;
  fajrAngle: number;
  ishaAngle?: number;
  ishaMinutes?: number;
}[] = [
  { id: 'karachi', labelEn: 'Karachi (UIS)', labelUr: 'کراچی (جامعہ علوم اسلامیہ)', fajrAngle: 18, ishaAngle: 18 },
  { id: 'mwl', labelEn: 'Muslim World League', labelUr: 'رابطہ عالم اسلامی', fajrAngle: 18, ishaAngle: 17 },
  { id: 'makkah', labelEn: 'Umm al-Qura (Makkah)', labelUr: 'ام القریٰ (مکہ)', fajrAngle: 18.5, ishaMinutes: 90 },
  { id: 'egypt', labelEn: 'Egyptian General Auth', labelUr: 'مصری اتھارٹی', fajrAngle: 19.5, ishaAngle: 17.5 },
  { id: 'isna', labelEn: 'ISNA (North America)', labelUr: 'ISNA (شمالی امریکہ)', fajrAngle: 15, ishaAngle: 15 },
];

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function dsin(d: number) {
  return Math.sin(d * DEG2RAD);
}
function dcos(d: number) {
  return Math.cos(d * DEG2RAD);
}
function dtan(d: number) {
  return Math.tan(d * DEG2RAD);
}
function darccos(x: number) {
  return Math.acos(Math.max(-1, Math.min(1, x))) * RAD2DEG;
}
function darccot(x: number) {
  return Math.atan(1 / x) * RAD2DEG;
}
function fixAngle(a: number) {
  return a - 360 * Math.floor(a / 360);
}
function fixHour(h: number) {
  return h - 24 * Math.floor(h / 24);
}

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number): { decl: number; eqTime: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = (Math.atan2(dcos(e) * dsin(L), dcos(L)) * RAD2DEG) / 15;
  const decl = Math.asin(dsin(e) * dsin(L)) * RAD2DEG;
  const eqTime = q / 15 - fixHour(RA);
  return { decl, eqTime };
}

function sunAngleTime(jd: number, lat: number, angle: number, ccw: boolean, midDay: number): number {
  const { decl } = sunPosition(jd);
  const num = -dsin(angle) - dsin(decl) * dsin(lat);
  const den = dcos(decl) * dcos(lat);
  const cosVal = num / den;
  if (cosVal < -1 || cosVal > 1) return midDay;
  const t = darccos(cosVal) / 15;
  return midDay + (ccw ? -t : t);
}

function asrTime(jd: number, lat: number, factor: number, midDay: number): number {
  const { decl } = sunPosition(jd);
  const angle = -darccot(factor + dtan(Math.abs(lat - decl)));
  return sunAngleTime(jd, lat, angle, false, midDay);
}

export interface CalculatedPrayerTimes {
  fajr: number; // hours 0..24 local
  sunrise: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
}

export function calculatePrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  methodId: CalcMethodId,
  asrJuristic: 'standard' | 'hanafi'
): CalculatedPrayerTimes {
  const method = CALC_METHODS.find((m) => m.id === methodId) ?? CALC_METHODS[0];
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const tzOffsetHours = -date.getTimezoneOffset() / 60;

  const baseJd = julianDate(year, month, day) - lng / (15 * 24);
  const calcMidDay = (tFrac: number) => {
    const { eqTime } = sunPosition(baseJd + tFrac);
    return fixHour(12 - eqTime);
  };

  // Iterative refinement at standard prayer day fractions
  const fajrSolar = sunAngleTime(baseJd + 5 / 24, lat, method.fajrAngle, true, calcMidDay(5 / 24));
  const sunriseSolar = sunAngleTime(baseJd + 6 / 24, lat, 0.833, true, calcMidDay(6 / 24));
  const dhuhrSolar = calcMidDay(12 / 24) + 2 / 60; // +2 min safety margin
  const asrSolar = asrTime(baseJd + 13 / 24, lat, asrJuristic === 'hanafi' ? 2 : 1, calcMidDay(13 / 24));
  const maghribSolar = sunAngleTime(baseJd + 18 / 24, lat, 0.833, false, calcMidDay(18 / 24));
  const ishaSolar = method.ishaMinutes
    ? maghribSolar + method.ishaMinutes / 60
    : sunAngleTime(baseJd + 18 / 24, lat, method.ishaAngle ?? 18, false, calcMidDay(18 / 24));

  const adjust = (solarHour: number) => fixHour(solarHour + tzOffsetHours - lng / 15);

  return {
    fajr: adjust(fajrSolar),
    sunrise: adjust(sunriseSolar),
    dhuhr: adjust(dhuhrSolar),
    asr: adjust(asrSolar),
    maghrib: adjust(maghribSolar),
    isha: adjust(ishaSolar),
  };
}

export function formatPrayerHour(hoursFloat: number): string {
  const totalMinutes = Math.round(fixHour(hoursFloat) * 60) % (24 * 60);
  const h24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mins).padStart(2, '0')} ${period}`;
}

export function getNextPrayerCountdown(
  now: Date,
  times: CalculatedPrayerTimes
): { prayerId: PrayerName; remainingMinutes: number; remainingSeconds: number } {
  const nowHours = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  const list: { id: PrayerName; hour: number }[] = [
    { id: 'fajr', hour: times.fajr },
    { id: 'dhuhr', hour: times.dhuhr },
    { id: 'asr', hour: times.asr },
    { id: 'maghrib', hour: times.maghrib },
    { id: 'isha', hour: times.isha },
  ];

  const upcoming = list.find((item) => item.hour > nowHours);
  let diffHours = 0;
  let targetId: PrayerName = 'fajr';

  if (upcoming) {
    targetId = upcoming.id;
    diffHours = upcoming.hour - nowHours;
  } else {
    targetId = 'fajr';
    diffHours = 24 - nowHours + times.fajr;
  }

  const totalSec = Math.max(0, Math.floor(diffHours * 3600));
  return {
    prayerId: targetId,
    remainingMinutes: Math.floor(totalSec / 60),
    remainingSeconds: totalSec % 60,
  };
}

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

export function calculateQiblaBearing(lat: number, lng: number): {
  bearingDeg: number;
  exactBearingDeg: number;
  distanceKm: number;
  isAtKaaba: boolean;
} {
  const phi1 = lat * DEG2RAD;
  const phi2 = KAABA_LAT * DEG2RAD;
  const deltaLambda = (KAABA_LNG - lng) * DEG2RAD;

  // Haversine distance to Makkah
  const dPhi = phi2 - phi1;
  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const rawDistanceKm = 6371 * c;
  const distanceKm = Math.round(rawDistanceKm);
  const isAtKaaba = rawDistanceKm < 0.08;

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);
  const theta = Math.atan2(y, x) * RAD2DEG;
  const exactBearingDeg = isAtKaaba ? 0 : ((theta % 360) + 360) % 360;
  const bearingDeg = Math.round(exactBearingDeg) % 360;

  return { bearingDeg, exactBearingDeg, distanceKm, isAtKaaba };
}

/**
 * Computes tilt-compensated True/Magnetic North heading (0 = N, 90 = E, 180 = S, 270 = W)
 * from a W3C AbsoluteOrientationSensor quaternion [qx, qy, qz, qw] in 'device' referenceFrame
 * plus screen orientation angle.
 */
export function computeHeadingFromQuaternion(
  qx: number,
  qy: number,
  qz: number,
  qw: number,
  screenAngleDeg = 0
): number | null {
  if (
    !Number.isFinite(qx) ||
    !Number.isFinite(qy) ||
    !Number.isFinite(qz) ||
    !Number.isFinite(qw)
  ) {
    return null;
  }

  const norm = Math.hypot(qx, qy, qz, qw);
  if (norm < 1e-6) return null;
  const x = qx / norm;
  const y = qy / norm;
  const z = qz / norm;
  const w = qw / norm;

  const sAngle = screenAngleDeg * DEG2RAD;
  const sx = Math.sin(sAngle);
  const sy = Math.cos(sAngle);

  // Rotation matrix columns mapping device frame -> Earth ENU (East=X, North=Y)
  const r00 = 1 - 2 * (y * y + z * z);
  const r10 = 2 * (x * y + w * z);
  const r01 = 2 * (x * y - w * z);
  const r11 = 1 - 2 * (x * x + z * z);

  // Screen +Y in hardware device frame: (sin(screenAngle), cos(screenAngle), 0)
  const ey = r00 * sx + r01 * sy;
  const ny = r10 * sx + r11 * sy;
  if (Math.hypot(ey, ny) >= 0.25) {
    const deg = Math.atan2(ey, ny) * RAD2DEG;
    return ((deg % 360) + 360) % 360;
  }

  // When held nearly upright, use back-of-phone (-Z) projected onto Earth ENU
  const ez = -2 * (x * z + w * y);
  const nz = -2 * (y * z - w * x);
  if (Math.hypot(ez, nz) < 0.1) return null;
  const deg = Math.atan2(ez, nz) * RAD2DEG;
  return ((deg % 360) + 360) % 360;
}

/**
 * Computes tilt-compensated heading (0 = N, 90 = E, 180 = S, 270 = W)
 * from W3C DeviceOrientationEvent (alpha, beta, gamma) + screen orientation angle.
 */
export function computeHeadingFromEuler(
  alpha: number,
  beta: number | null | undefined,
  gamma: number | null | undefined,
  screenAngleDeg = 0
): number | null {
  if (!Number.isFinite(alpha)) return null;

  if (
    typeof beta === 'number' &&
    Number.isFinite(beta) &&
    typeof gamma === 'number' &&
    Number.isFinite(gamma)
  ) {
    const a = alpha * DEG2RAD;
    const b = beta * DEG2RAD;
    const g = gamma * DEG2RAD;
    const sAngle = screenAngleDeg * DEG2RAD;
    const cA = Math.cos(a);
    const sA = Math.sin(a);
    const cB = Math.cos(b);
    const sB = Math.sin(b);
    const cG = Math.cos(g);
    const sG = Math.sin(g);

    // Project a device-frame vector onto Earth ENU horizontal plane using R = Rz(alpha) * Rx(beta) * Ry(gamma)
    const projectToEnu = (vx: number, vy: number, vz: number) => {
      const v1x = vx * cG + vz * sG;
      const v1y = vy;
      const v1z = -vx * sG + vz * cG;
      const v2x = v1x;
      const v2y = v1y * cB - v1z * sB;
      const east = v2x * cA - v2y * sA;
      const north = v2x * sA + v2y * cA;
      return { east, north, horiz: Math.hypot(east, north) };
    };

    // Screen +Y in hardware device frame: (sin(screenAngle), cos(screenAngle), 0)
    const topProj = projectToEnu(Math.sin(sAngle), Math.cos(sAngle), 0);
    if (topProj.horiz >= 0.25) {
      const deg = Math.atan2(topProj.east, topProj.north) * RAD2DEG;
      return ((deg % 360) + 360) % 360;
    }

    // Held nearly upright (portrait or landscape): use back of phone (-Z in device frame)
    const backProj = projectToEnu(0, 0, -1);
    if (backProj.horiz >= 0.1) {
      const deg = Math.atan2(backProj.east, backProj.north) * RAD2DEG;
      return ((deg % 360) + 360) % 360;
    }
  }

  return (((360 - alpha + screenAngleDeg) % 360) + 360) % 360;
}

const CARDINALS_EN = ['North', 'NNE', 'NE', 'ENE', 'East', 'ESE', 'SE', 'SSE', 'South', 'SSW', 'SW', 'WSW', 'West', 'WNW', 'NW', 'NNW'];
const CARDINALS_UR = [
  'شمال (N)',
  'شمال شمال مشرق (NNE)',
  'شمال مشرق (NE)',
  'مشرق شمال مشرق (ENE)',
  'مشرق (E)',
  'مشرق جنوب مشرق (ESE)',
  'جنوب مشرق (SE)',
  'جنوب جنوب مشرق (SSE)',
  'جنوب (S)',
  'جنوب جنوب مغرب (SSW)',
  'جنوب مغرب (SW)',
  'مغرب جنوب مغرب (WSW)',
  'مغرب (W)',
  'مغرب شمال مغرب (WNW)',
  'شمال مغرب (NW)',
  'شمال شمال مغرب (NNW)',
];

export function getCardinalDirectionLabel(deg: number, lang: 'en' | 'ur'): string {
  const normalized = ((deg % 360) + 360) % 360;
  const idx = Math.round(normalized / 22.5) % 16;
  return lang === 'ur' ? CARDINALS_UR[idx] : CARDINALS_EN[idx];
}
