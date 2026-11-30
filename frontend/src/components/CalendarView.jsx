import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import Stamp from './Stamp';
import { BeanRating } from './Bean';
import { toDateKey, formatDate } from '../constants';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function useDesktopStampSize() {
  const getSize = () => {
    if (typeof window === 'undefined') return 26;
    if (window.innerWidth >= 1024) return 52;
    if (window.innerWidth >= 640) return 42;
    return 26;
  };

  const [size, setSize] = useState(getSize);

  useEffect(() => {
    const onResize = () => setSize(getSize());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return size;
}

export default function CalendarView({ entries }) {
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedKey, setSelectedKey] = useState(null);
  const stampSize = useDesktopStampSize();

  const byDate = useMemo(() => {
    const map = {};
    entries.forEach((e) => (map[e.visit_date] ||= []).push(e));
    return map;
  }, [entries]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const monthVisits = Object.entries(byDate)
    .filter(([k]) => k.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`))
    .reduce((n, [, list]) => n + list.length, 0);

  const move = (delta) => {
    setCursor(new Date(year, month + delta, 1));
    setSelectedKey(null);
  };
  const selectedEntries = selectedKey ? byDate[selectedKey] || [] : [];

  return (
    <div className="grid min-w-0 w-full gap-6 text-[#3e2723] sm:gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section
        className="min-w-0 overflow-hidden rounded-[26px] border-2 border-[#3e2723] bg-[#fdfbf7] p-3.5 shadow-[0_14px_35px_-14px_rgba(62,39,35,0.22)] sm:rounded-[28px] sm:p-6"
        aria-label="Calendar"
      >
        <div className="flex flex-col gap-3 rounded-2xl border border-[#3e2723]/35 bg-[#f9e1e6]/70 p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Previous month"
              className="shrink-0 rounded-full border border-[#3e2723] bg-white p-2 text-[#3e2723] transition-colors hover:bg-[#3e2723] hover:text-[#fdfbf7]"
            >
              <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            <div className="min-w-0 text-center">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#3e2723]/40 bg-[#fdfbf7] px-2.5 py-0.5 font-type text-[10px] font-bold uppercase tracking-[0.16em] text-[#3e2723]">
                <Sparkles className="h-2.5 w-2.5" /> Stamp Log
              </span>
              <h2 className="mt-1 font-display text-xl font-bold text-[#3e2723] sm:text-2xl">
                {monthLabel}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Next month"
              className="shrink-0 rounded-full border border-[#3e2723] bg-white p-2 text-[#3e2723] transition-colors hover:bg-[#3e2723] hover:text-[#fdfbf7]"
            >
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>

          <div className="flex items-center justify-center">
            <span className="rounded-full border border-[#3e2723] bg-[#3e2723] px-3 py-0.5 font-type text-[11px] font-bold text-[#fdfbf7] sm:text-xs">
              {monthVisits} {monthVisits === 1 ? 'stamp' : 'stamps'} this month
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center font-type text-[11px] font-bold text-[#6d4c41] sm:gap-1.5 sm:text-xs">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="mt-1.5 grid grid-cols-7 gap-1 sm:gap-1.5">
          {cells.map((day, i) => {
            if (!day) return <div key={`b${i}`} />;
            const key = toDateKey(new Date(year, month, day));
            const list = byDate[key];
            const isToday = key === toDateKey(today);
            const isSelected = key === selectedKey;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedKey(key)}
                aria-label={`${formatDate(key)}${
                  list ? `, ${list.length} visit${list.length > 1 ? 's' : ''}` : ''
                }`}
                className={`relative flex aspect-square w-full min-w-0 flex-col items-center justify-start overflow-hidden rounded-xl border p-1 text-[11px] transition-all sm:rounded-2xl sm:p-1.5 sm:text-sm ${
                  isSelected
                    ? 'border-[#3e2723] bg-[#f9e1e6]/60 shadow-xs'
                    : 'border-[#3e2723]/25 bg-white hover:border-[#3e2723] hover:bg-[#f9e1e6]/30'
                }`}
              >
                <span
                  className={`shrink-0 font-type leading-none ${
                    isToday
                      ? 'rounded-full bg-[#3e2723] px-1.5 py-0.5 font-bold text-[#fdfbf7]'
                      : 'font-bold text-[#3e2723]'
                  }`}
                >
                  {day}
                </span>
                {list && (
                  <span className="mt-0.5 flex min-h-0 flex-1 items-center justify-center sm:mt-1">
                    <Stamp entry={list[0]} size={stampSize} />
                    {list.length > 1 && (
                      <span className="absolute bottom-1 right-1 rounded-full border border-[#3e2723] bg-[#f9e1e6] px-1.5 py-0.5 font-type text-[10px] font-bold leading-none text-[#3e2723] sm:text-[11px]">
                        {list.length}
                      </span>
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <aside
        aria-live="polite"
        className="h-fit min-w-0 overflow-hidden rounded-[26px] border-2 border-[#3e2723] bg-[#fdfbf7] p-4 shadow-[0_14px_35px_-14px_rgba(62,39,35,0.22)] sm:rounded-[28px] sm:p-6"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#3e2723]/25 pb-3">
          <h2 className="font-display text-xl font-bold text-[#3e2723] sm:text-2xl">
            {selectedKey ? formatDate(selectedKey) : 'Pick a day'}
          </h2>
          {selectedKey && (
            <span className="shrink-0 rounded-full border border-[#3e2723] bg-[#3e2723] px-2.5 py-0.5 font-type text-xs font-bold text-[#fdfbf7]">
              {selectedEntries.length}
            </span>
          )}
        </div>

        {!selectedKey && (
          <p className="mt-4 rounded-2xl border border-dashed border-[#3e2723]/30 bg-white/80 p-4 font-type text-xs text-[#6d4c41] sm:text-sm">
            Select a date on the calendar to see what you tasted. Stamped days have a visit.
          </p>
        )}

        {selectedKey && selectedEntries.length === 0 && (
          <p className="mt-4 rounded-2xl border border-dashed border-[#3e2723]/30 bg-white/80 p-4 font-type text-xs text-[#6d4c41] sm:text-sm">
            No visits logged on this day.
          </p>
        )}

        <ul className="mt-4 space-y-3.5">
          {selectedEntries.map((e) => {
            const cafeName = e.cafes?.name || e.cafe_name || 'Local Café';
            const area = e.cafes?.neighborhood || e.neighborhood || '';
            return (
              <li
                key={e.id}
                className="flex min-w-0 items-start gap-3 rounded-2xl border border-[#3e2723]/30 bg-white p-3.5 shadow-2xs"
              >
                <div className="shrink-0">
                  <Stamp entry={e} size={56} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-1.5">
                    <p className="truncate font-display text-base font-bold text-[#3e2723]">
                      {cafeName}
                    </p>
                    <span className="shrink-0 rounded-full border border-[#3e2723]/45 bg-[#f9e1e6] px-2 py-0.5 font-type text-[11px] font-bold text-[#3e2723]">
                      {e.item_type}
                    </span>
                  </div>

                  {area && (
                    <p className="truncate font-type text-xs text-[#6d4c41]">{area}</p>
                  )}

                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <BeanRating value={e.rating || 0} size={14} />
                    {e.price !== null && e.price !== undefined && (
                      <span className="font-type text-xs font-bold text-[#3e2723]">
                        ₱{Number(e.price).toFixed(2)}
                      </span>
                    )}
                  </div>

                  {e.tasting_notes && (
                    <blockquote className="mt-2.5 border-l-2 border-[#3e2723] pl-2.5 font-type text-xs italic text-[#3e2723] sm:text-sm">
                      {e.tasting_notes}
                    </blockquote>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}