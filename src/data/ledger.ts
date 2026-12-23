export type CellStatus = 'empty' | 'done' | 'missed' | 'na';

export interface Activity {
  id: number;
  name: string;
  note?: string;
}

export interface HijriMonthDef {
  monthNumber: number; // 1–12
  name: string;
  year: number;
  startIso: string; // YYYY-MM-DD (UTC midday math to avoid DST/TZ shifts)
  length: number; // 29 or 30
}

export interface DayColumn {
  key: string; // YYYY-MM-DD
  hijriDay: number;
  hijriMonth: string;
  dayShort: string;
  dayFull: string;
  gregorianDay: number;
  gregorianMonthShort: string;
  gregorianMonthFull: string;
  gregorianYear: number;
  isGregorianStart: boolean;
  isSpreadFold: boolean;
}

export const NEXT_STATUS: Record<CellStatus, CellStatus> = {
  empty: 'done',
  done: 'missed',
  missed: 'na',
  na: 'empty',
};

export const STATUS_LABEL: Record<CellStatus, string> = {
  empty: 'Kosong',
  done: 'Selesai',
  missed: 'Belum',
  na: 'Tidak berlaku',
};

// 24 activities matching the new Rajab 1448 H notebook photo,
// with "Shodaqoh Pagi" (was #23) placed immediately after "Shalat Fajar" (#11).
export const ACTIVITIES: Activity[] = [
  { id: 1, name: 'Sholat Maghrib' },
  { id: 2, name: "Ba'diyah", note: 'Maghrib' },
  { id: 3, name: 'ODOJ' },
  { id: 4, name: 'Sholat Isya' },
  { id: 5, name: "Ba'diyah", note: 'Isya' },
  { id: 6, name: 'Tidur Cepat' },
  { id: 7, name: 'Wudhu Tidur' },
  { id: 8, name: 'Tahajud' },
  { id: 9, name: 'Witir' },
  { id: 10, name: 'Shalat Fajar' },
  { id: 11, name: 'Shodaqoh Pagi' },
  { id: 12, name: 'Shalat Subuh' },
  { id: 13, name: 'Dzikir Pagi' },
  { id: 14, name: 'Sholat Dluha' },
  { id: 15, name: 'Sholat Zuhr' },
  { id: 16, name: "Qobliyah + Ba'diyah" },
  { id: 17, name: 'Qailulah' },
  { id: 18, name: 'Sholat Asar' },
  { id: 19, name: 'Riyadhoh' },
  { id: 20, name: 'Dzikir Petang' },
  { id: 21, name: 'Puasa S & K' },
  { id: 22, name: 'Ayyamul Bidh' },
  { id: 23, name: 'Berbekam' },
  { id: 24, name: 'Kajian' },
];

export const HIJRI_MONTH_NAMES = [
  'Muharram',
  'Safar',
  'Rabiul Awal',
  'Rabiul Akhir',
  'Jumadil Ula',
  'Jumadil Akhir',
  'Rajab',
  "Sya'ban",
  'Ramadhan',
  'Syawal',
  "Dzulqa'dah",
  'Dzulhijjah',
] as const;

export const HIJRI_YEARS = [1448, 1449, 1450, 1451, 1452, 1453] as const;
export type HijriYear = (typeof HIJRI_YEARS)[number];

export const DEFAULT_HIJRI_YEAR: HijriYear = 1448;
export const DEFAULT_HIJRI_MONTH = 7; // Rajab 1448 H

// Exact start dates (ISO) and day counts (29/30) derived from the Umm al-Qura calendar
// covering 1448 H through 1453 H (16 Jun 2026 – 10 Apr 2032).
const HIJRI_CALENDAR_TABLE: Record<HijriYear, ReadonlyArray<readonly [string, number]>> = {
  1448: [
    ['2026-06-16', 29], ['2026-07-15', 30], ['2026-08-14', 29], ['2026-09-12', 30],
    ['2026-10-12', 30], ['2026-11-11', 29], ['2026-12-10', 30], ['2027-01-09', 30],
    ['2027-02-08', 29], ['2027-03-09', 30], ['2027-04-08', 29], ['2027-05-07', 30],
  ],
  1449: [
    ['2027-06-06', 29], ['2027-07-05', 29], ['2027-08-03', 30], ['2027-09-02', 29],
    ['2027-10-01', 30], ['2027-10-31', 29], ['2027-11-29', 30], ['2027-12-29', 30],
    ['2028-01-28', 29], ['2028-02-26', 30], ['2028-03-27', 30], ['2028-04-26', 29],
  ],
  1450: [
    ['2028-05-25', 30], ['2028-06-24', 29], ['2028-07-23', 30], ['2028-08-22', 29],
    ['2028-09-20', 29], ['2028-10-19', 30], ['2028-11-18', 29], ['2028-12-17', 30],
    ['2029-01-16', 29], ['2029-02-14', 30], ['2029-03-16', 30], ['2029-04-15', 29],
  ],
  1451: [
    ['2029-05-14', 30], ['2029-06-13', 30], ['2029-07-13', 30], ['2029-08-12', 29],
    ['2029-09-10', 29], ['2029-10-09', 30], ['2029-11-08', 29], ['2029-12-07', 29],
    ['2030-01-05', 30], ['2030-02-04', 30], ['2030-03-06', 29], ['2030-04-04', 30],
  ],
  1452: [
    ['2030-05-04', 30], ['2030-06-03', 29], ['2030-07-02', 30], ['2030-08-01', 30],
    ['2030-08-31', 29], ['2030-09-29', 29], ['2030-10-28', 30], ['2030-11-27', 29],
    ['2030-12-26', 29], ['2031-01-24', 30], ['2031-02-23', 29], ['2031-03-24', 30],
  ],
  1453: [
    ['2031-04-23', 30], ['2031-05-23', 29], ['2031-06-21', 30], ['2031-07-21', 30],
    ['2031-08-20', 29], ['2031-09-18', 30], ['2031-10-18', 29], ['2031-11-16', 30],
    ['2031-12-16', 29], ['2032-01-14', 29], ['2032-02-12', 30], ['2032-03-13', 29],
  ],
};

export function getHijriMonthDef(year: HijriYear, monthNumber: number): HijriMonthDef {
  const safeMonth = monthNumber >= 1 && monthNumber <= 12 ? monthNumber : DEFAULT_HIJRI_MONTH;
  const [startIso, length] = HIJRI_CALENDAR_TABLE[year][safeMonth - 1];
  return {
    monthNumber: safeMonth,
    name: HIJRI_MONTH_NAMES[safeMonth - 1],
    year,
    startIso,
    length,
  };
}

export function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function findHijriPeriodForIso(iso: string): { year: HijriYear; monthNumber: number } {
  const [ty, tm, td] = iso.split('-').map(Number);
  const targetUtc = Date.UTC(ty, tm - 1, td);

  for (const year of HIJRI_YEARS) {
    const months = HIJRI_CALENDAR_TABLE[year];
    for (let i = 0; i < months.length; i++) {
      const [startIso, length] = months[i];
      const [sy, sm, sd] = startIso.split('-').map(Number);
      const startUtc = Date.UTC(sy, sm - 1, sd);
      const endUtc = startUtc + (length - 1) * 86_400_000;
      if (targetUtc >= startUtc && targetUtc <= endUtc) {
        return { year, monthNumber: i + 1 };
      }
    }
  }

  return { year: DEFAULT_HIJRI_YEAR, monthNumber: DEFAULT_HIJRI_MONTH };
}

const DAY_SHORT = ['A', 'S', 'S', 'R', 'K', 'J', 'S'] as const;
const DAY_FULL = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'] as const;
const MONTH_FULL = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export function buildMonthDays(month: HijriMonthDef): DayColumn[] {
  const [y, m, d] = month.startIso.split('-').map(Number);
  const startUtc = Date.UTC(y, m - 1, d);
  const columns: DayColumn[] = [];

  for (let i = 0; i < month.length; i++) {
    const dt = new Date(startUtc + i * 86_400_000);
    const gy = dt.getUTCFullYear();
    const gm = dt.getUTCMonth();
    const gd = dt.getUTCDate();
    const dow = dt.getUTCDay();
    const iso = `${gy}-${String(gm + 1).padStart(2, '0')}-${String(gd).padStart(2, '0')}`;

    columns.push({
      key: iso,
      hijriDay: i + 1,
      hijriMonth: month.name,
      dayShort: DAY_SHORT[dow],
      dayFull: DAY_FULL[dow],
      gregorianDay: gd,
      gregorianMonthShort: MONTH_SHORT[gm],
      gregorianMonthFull: MONTH_FULL[gm],
      gregorianYear: gy,
      isGregorianStart: i > 0 && gd === 1,
      isSpreadFold: i === 13,
    });
  }

  return columns;
}

export function formatGregorianRange(days: DayColumn[]): string {
  if (days.length === 0) return '';
  const first = days[0];
  const last = days[days.length - 1];
  if (first.gregorianYear === last.gregorianYear) {
    if (first.gregorianMonthFull === last.gregorianMonthFull) {
      return `${first.gregorianMonthFull} ${first.gregorianYear}`;
    }
    return `${first.gregorianMonthFull} – ${last.gregorianMonthFull} ${first.gregorianYear}`;
  }
  return `${first.gregorianMonthFull} ${first.gregorianYear} – ${last.gregorianMonthFull} ${last.gregorianYear}`;
}

export function cellKey(activityId: number, dayKey: string): string {
  return `${activityId}:${dayKey}`;
}
