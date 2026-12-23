import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  ACTIVITIES,
  HIJRI_MONTH_NAMES,
  HIJRI_YEARS,
  NEXT_STATUS,
  STATUS_LABEL,
  buildMonthDays,
  cellKey,
  findHijriPeriodForIso,
  formatGregorianRange,
  getHijriMonthDef,
  getLocalTodayIso,
  type CellStatus,
  type HijriYear,
} from './data/ledger';

const STORAGE_KEY = 'catatan-kegiatan-harian-v2';

function loadEntries(): Record<string, CellStatus> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, CellStatus>;
    }
  } catch {
    // Start empty if localStorage is unavailable
  }
  return {};
}

function StatusMark({ status }: { status: CellStatus }) {
  if (status === 'done') {
    return (
      <svg
        viewBox="0 0 20 20"
        className="mark-pop h-[16px] w-[16px] text-[#1D4ED8]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4.2 10.6 8.2 14.8 15.8 5.4" />
      </svg>
    );
  }
  if (status === 'missed') {
    return (
      <svg
        viewBox="0 0 20 20"
        className="mark-pop h-[13.5px] w-[13.5px] text-[#B91C1C]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M5.2 5.2 14.8 14.8M14.8 5.2 5.2 14.8" />
      </svg>
    );
  }
  if (status === 'na') {
    return (
      <svg
        viewBox="0 0 20 20"
        className="mark-pop h-[15px] w-[15px] text-[#64748B]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M5.5 10h9" />
      </svg>
    );
  }
  return null;
}

export default function App() {
  const [todayIso] = useState<string>(() => getLocalTodayIso());
  const initialPeriod = useMemo(() => findHijriPeriodForIso(todayIso), [todayIso]);
  const [selectedYear, setSelectedYear] = useState<HijriYear>(initialPeriod.year);
  const [selectedMonth, setSelectedMonth] = useState<number>(initialPeriod.monthNumber);
  const [entries, setEntries] = useState<Record<string, CellStatus>>(loadEntries);
  const [hoveredCol, setHoveredCol] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const stickyHeaderRef = useRef<HTMLTableCellElement | null>(null);
  const todayHeaderRef = useRef<HTMLTableCellElement | null>(null);

  const currentMonth = useMemo(
    () => getHijriMonthDef(selectedYear, selectedMonth),
    [selectedYear, selectedMonth]
  );

  const days = useMemo(() => buildMonthDays(currentMonth), [currentMonth]);
  const gregorianRange = useMemo(() => formatGregorianRange(days), [days]);
  const hasToday = useMemo(() => days.some((d) => d.key === todayIso), [days, todayIso]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [entries]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (!hasToday || !todayHeaderRef.current) {
      container.scrollTo({ left: 0, behavior: 'auto' });
      return;
    }

    if (container.scrollWidth <= container.clientWidth) return;

    const stickyWidth = stickyHeaderRef.current?.offsetWidth ?? 210;
    const todayOffsetLeft = todayHeaderRef.current.offsetLeft;
    const targetLeft = Math.max(0, todayOffsetLeft - stickyWidth - 12);
    container.scrollTo({ left: targetLeft, behavior: 'auto' });
  }, [hasToday, selectedYear, selectedMonth]);

  const cycleCell = useCallback((activityId: number, dayKey: string) => {
    const key = cellKey(activityId, dayKey);
    setEntries((prev) => {
      const current: CellStatus = prev[key] ?? 'empty';
      const next = NEXT_STATUS[current];
      if (next === 'empty') {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      return { ...prev, [key]: next };
    });
  }, []);

  const dailyTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const day of days) {
      let count = 0;
      for (const activity of ACTIVITIES) {
        if (entries[cellKey(activity.id, day.key)] === 'done') {
          count += 1;
        }
      }
      totals[day.key] = count;
    }
    return totals;
  }, [days, entries]);

  return (
    <main className="min-h-screen w-full bg-[#FAF9F6] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1400px]">
        <header className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="sr-only">
              {currentMonth.name} {currentMonth.year} H
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative inline-flex items-center">
                <label htmlFor="hijri-month-select" className="sr-only">
                  Pilih bulan Hijriah
                </label>
                <select
                  id="hijri-month-select"
                  value={selectedMonth}
                  onChange={(e) => {
                    setSelectedMonth(Number(e.target.value));
                    setHoveredCol(null);
                  }}
                  className="cursor-pointer appearance-none rounded-md border border-[#C7D4E5] bg-white py-1 pl-3 pr-9 font-[family-name:var(--font-display)] text-[clamp(1.25rem,2.3vw,1.65rem)] font-semibold leading-tight tracking-tight text-[#1E3A8A] transition-colors duration-150 hover:border-[#9AB0CC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                >
                  {HIJRI_MONTH_NAMES.map((name, idx) => (
                    <option key={name} value={idx + 1}>
                      {name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 h-4 w-4 text-[#1E3A8A]"
                  aria-hidden="true"
                />
              </div>
              <div className="relative inline-flex items-center">
                <label htmlFor="hijri-year-select" className="sr-only">
                  Pilih tahun Hijriah
                </label>
                <select
                  id="hijri-year-select"
                  value={selectedYear}
                  onChange={(e) => {
                    setSelectedYear(Number(e.target.value) as HijriYear);
                    setHoveredCol(null);
                  }}
                  className="cursor-pointer appearance-none rounded-md border border-[#C7D4E5] bg-white py-1 pl-3 pr-9 font-[family-name:var(--font-display)] text-[clamp(1.25rem,2.3vw,1.65rem)] font-semibold leading-tight tracking-tight text-[#1E3A8A] tabular-nums transition-colors duration-150 hover:border-[#9AB0CC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                >
                  {HIJRI_YEARS.map((year) => (
                    <option key={year} value={year}>
                      {year} H
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 h-4 w-4 text-[#1E3A8A]"
                  aria-hidden="true"
                />
              </div>
            </div>
            <p className="mt-1 text-sm text-[#64748B]">
              {gregorianRange}
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-[#475569]"
            aria-label="Keterangan tanda"
          >
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span className="font-semibold text-[#1D4ED8]" aria-hidden="true">✓</span>
              Selesai
            </span>
            <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span className="font-semibold text-[#B91C1C]" aria-hidden="true">×</span>
              Belum
            </span>
            <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span className="font-semibold text-[#64748B]" aria-hidden="true">–</span>
              Tidak berlaku
            </span>
          </div>
        </header>

        <section
          className="overflow-hidden rounded-lg border border-[#C7D4E5] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
          aria-label={`Tabel kegiatan harian bulan ${currentMonth.name} ${currentMonth.year} H`}
        >
          <div ref={scrollContainerRef} className="overflow-x-auto">
            <table className="w-full min-w-[1160px] border-collapse text-left">
              <thead>
                <tr className="bg-[#F3F6FB]">
                  <th
                    ref={stickyHeaderRef}
                    scope="col"
                    className="sticky left-0 z-20 w-[210px] min-w-[205px] border-b border-r border-[#9AB0CC] bg-[#F3F6FB] px-3 py-2 align-bottom text-xs font-medium text-[#64748B] sm:w-[225px] sm:min-w-[225px]"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[11px]">Masehi</span>
                      <span className="text-[11px]">Hari</span>
                      <span className="text-[11px] text-[#1E3A8A]">Hijriah</span>
                    </div>
                  </th>
                  {days.map((day) => {
                    const isColHovered = hoveredCol === day.key;
                    const isToday = day.key === todayIso;
                    return (
                      <th
                        key={day.key}
                        ref={isToday ? todayHeaderRef : null}
                        scope="col"
                        aria-current={isToday ? 'date' : undefined}
                        title={`${day.dayFull}, ${day.gregorianDay} ${day.gregorianMonthFull} ${day.gregorianYear} / ${day.hijriDay} ${day.hijriMonth} ${currentMonth.year} H${isToday ? ' (Hari ini)' : ''}`}
                        className={`min-w-[40px] border-b border-r px-0.5 py-2 text-center font-[family-name:var(--font-mono)] tabular-nums transition-colors duration-150 last:border-r-0 sm:min-w-[35px] ${
                          day.isSpreadFold ? 'border-r-[#9AB0CC]' : 'border-r-[#DCE4EE]'
                        } border-b-[#9AB0CC] ${
                          isToday || isColHovered ? 'bg-[#E6EEF9]' : ''
                        }`}
                      >
                        <div className="flex flex-col items-center gap-0.5 leading-none">
                          <span
                            className={`text-[11px] ${
                              isToday
                                ? 'font-semibold text-[#1D4ED8]'
                                : day.isGregorianStart
                                  ? 'font-semibold text-[#1D4ED8] underline underline-offset-2'
                                  : 'text-[#64748B]'
                            }`}
                          >
                            {day.gregorianDay}
                          </span>
                          <span
                            className={`py-0.5 text-[11px] font-semibold ${
                              isToday ? 'text-[#1D4ED8]' : 'text-[#1E3A8A]'
                            }`}
                          >
                            {day.dayShort}
                          </span>
                          <span
                            className={`inline-flex h-[18px] min-w-[18px] items-center justify-center text-[11px] font-semibold ${
                              isToday
                                ? 'rounded-full bg-[#1D4ED8] text-white'
                                : 'text-[#1E293B]'
                            }`}
                          >
                            {day.hijriDay}
                          </span>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody>
                {ACTIVITIES.map((activity) => (
                  <tr
                    key={activity.id}
                    className="group transition-colors duration-150 hover:bg-[#F7FAFE]"
                  >
                    <th
                      scope="row"
                      className="sticky left-0 z-10 border-b border-r border-[#9AB0CC] border-b-[#DCE4EE] bg-white px-3 py-1 text-left align-middle font-normal transition-colors duration-150 group-hover:bg-[#F7FAFE]"
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="w-5 shrink-0 text-right font-[family-name:var(--font-mono)] text-[11px] tabular-nums text-[#64748B]">
                          {activity.id}
                        </span>
                        <span className="truncate text-[13px] font-medium text-[#1E293B]">
                          {activity.name}
                          {activity.note && (
                            <span className="ml-1 text-[11px] font-normal text-[#64748B]">
                              ({activity.note})
                            </span>
                          )}
                        </span>
                      </div>
                    </th>

                    {days.map((day) => {
                      const status: CellStatus =
                        entries[cellKey(activity.id, day.key)] ?? 'empty';
                      const isColHovered = hoveredCol === day.key;
                      const isToday = day.key === todayIso;
                      return (
                        <td
                          key={day.key}
                          className={`border-b border-r p-0 text-center align-middle last:border-r-0 ${
                            day.isSpreadFold ? 'border-r-[#9AB0CC]' : 'border-r-[#DCE4EE]'
                          } border-b-[#DCE4EE] ${
                            isColHovered
                              ? 'bg-[#F0F5FC]'
                              : isToday
                                ? 'bg-[#F5F8FD]'
                                : ''
                          }`}
                          onMouseEnter={() => setHoveredCol(day.key)}
                          onMouseLeave={() => setHoveredCol(null)}
                        >
                          <button
                            type="button"
                            onClick={() => cycleCell(activity.id, day.key)}
                            aria-label={`${activity.name}${activity.note ? ` (${activity.note})` : ''}, ${day.dayFull} ${day.hijriDay} ${day.hijriMonth} / ${day.gregorianDay} ${day.gregorianMonthFull}${isToday ? ' (Hari ini)' : ''}: ${STATUS_LABEL[status]}. Klik untuk mengubah tanda.`}
                            className="flex h-[44px] w-full min-w-[40px] cursor-pointer items-center justify-center transition-colors duration-150 hover:bg-[#E6EEF9] focus-visible:z-10 focus-visible:bg-[#E6EEF9] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1D4ED8] active:scale-[0.94] sm:h-[34px] sm:min-w-[35px]"
                          >
                            <StatusMark key={`${activity.id}-${day.key}-${status}`} status={status} />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>

              <tfoot>
                <tr className="bg-[#F3F6FB]">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 border-r border-t border-[#9AB0CC] bg-[#F3F6FB] px-3 py-2 text-left text-[12.5px] font-semibold text-[#1E3A8A]"
                  >
                    Total ✓
                  </th>
                  {days.map((day) => {
                    const total = dailyTotals[day.key];
                    const isColHovered = hoveredCol === day.key;
                    const isToday = day.key === todayIso;
                    return (
                      <td
                        key={day.key}
                        className={`border-r border-t border-t-[#9AB0CC] px-0.5 py-2 text-center font-[family-name:var(--font-mono)] text-[11.5px] font-semibold tabular-nums last:border-r-0 ${
                          day.isSpreadFold ? 'border-r-[#9AB0CC]' : 'border-r-[#DCE4EE]'
                        } ${
                          total > 0 ? 'text-[#1D4ED8]' : 'text-[#94A3B8]'
                        } ${isToday || isColHovered ? 'bg-[#E6EEF9]' : ''}`}
                      >
                        {total > 0 ? total : ''}
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
