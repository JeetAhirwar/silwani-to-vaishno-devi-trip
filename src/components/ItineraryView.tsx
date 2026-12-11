import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  Hotel,
  Moon,
  Sun,
  Sunrise,
} from 'lucide-react';
import {
  ITINERARY_13_DAYS,
  RETURN_LEG_DISTANCES,
  TRIP_SUMMARY,
} from '../data/tripData';

const STORAGE_KEY = 'silwani_katra_completed_days_v1';

export default function ItineraryView() {
  const [completedDays, setCompletedDays] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as number[]) : [];
    } catch {
      return [];
    }
  });
  const [activeDay, setActiveDay] = useState<number>(1);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedDays));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedDays]);

  const toggleDayDone = (dayNum: number) => {
    setCompletedDays((prev) =>
      prev.includes(dayNum) ? prev.filter((d) => d !== dayNum) : [...prev, dayNum],
    );
  };

  const progressPct = Math.round((completedDays.length / ITINERARY_13_DAYS.length) * 100);

  const scrollToDay = (dayNum: number) => {
    setActiveDay(dayNum);
    const el = document.getElementById(`trip-day-${dayNum}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="space-y-8">
      {/* Header + Progress */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-[#15614B]">
            Recommended 13-Day Family Plan · 7 Log Maruti Ertiga
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#181D24] sm:text-3xl">
            13-Din ka Day-by-Day Schedule &amp; KM Hisaab
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4B5563]">
            January ki thand aur kohoray ko dhyan me rakhkar banaya gaya balanced plan — raat me lambi drive avoid ki hai aur har jagah ghumne ka poora time diya hai.
          </p>
        </div>

        {/* Live Trip Progress Tracker */}
        <div className="rounded-xl border border-[#DCE2E8] bg-white px-4 py-3 sm:min-w-[230px]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#181D24]">
            <span>Yatra Progress</span>
            <span className="font-mono text-[#15614B] tabular-nums">
              {completedDays.length} / 13 Din ({progressPct}%)
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E8ECF0]">
            <div
              className="h-full rounded-full bg-[#15614B] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Horizontal Day Quick-Scroller (Mobile & Desktop friendly) */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {ITINERARY_13_DAYS.map((item) => {
          const isDone = completedDays.includes(item.day);
          const isActive = activeDay === item.day;
          return (
            <button
              key={item.day}
              type="button"
              onClick={() => scrollToDay(item.day)}
              className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 font-mono text-xs font-semibold tabular-nums transition-colors ${
                isActive
                  ? 'bg-[#D95D1E] text-white'
                  : isDone
                    ? 'border border-[#15614B]/40 bg-[#EFF8F4] text-[#15614B]'
                    : 'border border-[#DCE2E8] bg-white text-[#374151] hover:border-[#B6C2CE]'
              }`}
            >
              Day {item.day}
              {isDone ? ' ✓' : ''}
            </button>
          );
        })}
      </div>

      {/* Important Calendar Warnings Banner */}
      <div className="rounded-2xl border border-[#F0C8A7] bg-[#FFF8F2] p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D95D1E]" />
          <div className="space-y-1 text-xs leading-relaxed text-[#6E2C0E] sm:text-sm">
            <p className="font-bold text-[#181D24]">
              Niklane Se Pehle Ye 3 Din Zaroor Check Karein:
            </p>
            <p>
              <strong>1. Agra Taj Mahal — Friday Band:</strong> Day 9 ko Friday mat padne dein.{' '}
              <strong>2. Gwalior Jai Vilas Palace — Wednesday Band.</strong>{' '}
              <strong>3. Mathura–Vrindavan Mandir:</strong> Dopahar 12:00 PM – 4:00 PM band rehte hain.
            </p>
          </div>
        </div>
      </div>

      {/* 13 Day Cards */}
      <div className="space-y-4">
        {ITINERARY_13_DAYS.map((d) => {
          const isDone = completedDays.includes(d.day);
          return (
            <article
              key={d.day}
              id={`trip-day-${d.day}`}
              className={`scroll-mt-24 rounded-2xl border bg-white p-4 transition-colors sm:p-6 ${
                isDone ? 'border-[#15614B]/40 bg-[#FBFEFC]' : 'border-[#DCE2E8]'
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5B6675]">
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-[#D95D1E] tabular-nums">
                      <Calendar className="h-3.5 w-3.5" />
                      Day {d.day}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono font-semibold text-[#181D24] tabular-nums">
                      {d.approxKm > 0 ? `~${d.approxKm.toLocaleString('en-IN')} km drive` : 'Local Trek / No Drive'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#15614B]">
                      <Hotel className="h-3.5 w-3.5" />
                      Raat Stay: {d.nightStay}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-[#181D24] sm:text-xl">
                    {d.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#5B6675]">{d.routeLabel}</p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleDayDone(d.day)}
                  className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                    isDone
                      ? 'bg-[#15614B] text-white'
                      : 'border border-[#DCE2E8] bg-[#F7F9FB] text-[#374151] hover:border-[#15614B] hover:text-[#15614B]'
                  }`}
                >
                  <Check className="h-4 w-4" />
                  <span>{isDone ? 'Completed' : 'Mark Done'}</span>
                </button>
              </div>

              {d.alert && (
                <div className="mt-3 rounded-xl bg-[#FFF6EE] px-3.5 py-2.5 text-xs font-medium text-[#9A3412]">
                  Note: {d.alert}
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#ECEFF3] pt-4 md:grid-cols-3">
                <div className="rounded-xl bg-[#F8FAFC] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
                    <Sunrise className="h-3.5 w-3.5" />
                    <span>Subah (Morning)</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#374151]">{d.morning}</p>
                </div>

                <div className="rounded-xl bg-[#F8FAFC] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#15614B]">
                    <Sun className="h-3.5 w-3.5" />
                    <span>Dopahar (Afternoon)</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#374151]">{d.afternoon}</p>
                </div>

                <div className="rounded-xl bg-[#F8FAFC] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F]">
                    <Moon className="h-3.5 w-3.5" />
                    <span>Shaam / Raat (Evening)</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#374151]">{d.evening}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Full Kilometer Hisaab Table */}
      <div className="rounded-2xl border border-[#DCE2E8] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#15614B]">Distance Breakdown</p>
            <h3 className="mt-0.5 text-xl font-bold text-[#181D24]">
              Poori Yatra ka Kilometer Hisaab
            </h3>
          </div>
          <p className="font-mono text-xs text-[#5B6675] tabular-nums">
            Shortest Loop: {TRIP_SUMMARY.totalShortestLoopKm.toLocaleString('en-IN')} km · Bhopal Route: {TRIP_SUMMARY.totalBhopalLoopKm.toLocaleString('en-IN')} km
          </p>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#DCE2E8] text-xs font-semibold text-[#5B6675]">
                <th className="py-2.5 pr-4">Yatra ka Hissa</th>
                <th className="py-2.5 px-4 text-right">Anumanit Duri</th>
                <th className="py-2.5 pl-4 text-right">Drive Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F2F5] text-xs sm:text-sm">
              {RETURN_LEG_DISTANCES.map((row) => (
                <tr key={row.leg} className="hover:bg-[#F9FAFB]">
                  <td className="py-2.5 pr-4 font-medium text-[#181D24]">
                    {row.leg}
                    {row.altKm && (
                      <span className="ml-2 font-mono text-[11px] text-[#6B7280]">
                        (Bhopal se {row.altKm.toLocaleString('en-IN')} km)
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-semibold text-[#181D24] tabular-nums">
                    {row.km.toLocaleString('en-IN')} km
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono text-[#5B6675] tabular-nums">
                    {row.drive}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#181D24] font-bold text-[#181D24]">
                <td className="py-3 pr-4">Total Highway Distance (Shortest Route)</td>
                <td className="py-3 px-4 text-right font-mono text-[#D95D1E] tabular-nums">
                  {TRIP_SUMMARY.totalShortestLoopKm.toLocaleString('en-IN')} km
                </td>
                <td className="py-3 pl-4 text-right font-mono text-xs text-[#15614B]">
                  +~250 km local city
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="mt-3 text-xs text-[#5B6675]">
          Note: Ye highway distance estimates hain. Mandir, local parking aur chote city detours milakar total Ertiga running lagbhag 3,600 km maan kar fuel budget rakhein.
        </p>
      </div>
    </section>
  );
}
