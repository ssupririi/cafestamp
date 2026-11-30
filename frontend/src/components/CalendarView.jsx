import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Stamp from './Stamp';
import { BeanRating } from './Bean';
import { toDateKey, formatDate } from '../constants';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const calEase = [0.22, 1, 0.36, 1];

function useFluidStampSize(gridRef) {
  const computeSize = () => {
    const gridWidth = gridRef.current?.getBoundingClientRect().width;
    const baseWidth =
      gridWidth && gridWidth > 0
        ? gridWidth
        : typeof window !== 'undefined'
          ? Math.min(window.innerWidth - 48, 720)
          : 560;
    const cellWidth = (baseWidth - 36) / 7;
    return Math.round(Math.min(54, Math.max(22, cellWidth * 0.62)));
  };

  const [size, setSize] = useState(computeSize);

  useEffect(() => {
    const update = () => setSize(computeSize());
    update();

    const observer =
      typeof ResizeObserver !== 'undefined' && gridRef.current
        ? new ResizeObserver(update)
        : null;

    if (observer && gridRef.current) {
      observer.observe(gridRef.current);
    }
    window.addEventListener('resize', update);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [gridRef]);

  return size;
}

export default function CalendarView({ entries }) {
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedKey, setSelectedKey] = useState(null);
  const gridRef = useRef(null);
  const stampSize = useFluidStampSize(gridRef);

  const byDate = useMemo(() => {
    const map = {};
    entries.forEach((e) => (map[e.visit_date] ||= []).push(e));
    return map;
  }, [entries]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const monthVisits = Object.entries(byDate)
    .filter(([k]) => k.startsWith(monthKey))
    .reduce((n, [, list]) => n + list.length, 0);

  const move = (delta) => {
    setCursor(new Date(year, month + delta, 1));
    setSelectedKey(null);
  };
  const selectedEntries = selectedKey ? byDate[selectedKey] || [] : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: calEase }}
      style={{ gap: 'clamp(18px, 2.4vw, 32px)' }}
      className="grid min-w-0 w-full text-[#3e2723] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
    >
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.05, ease: calEase }}
        style={{ padding: 'clamp(12px, 2.2vw, 24px)' }}
        className="min-w-0 overflow-hidden rounded-[26px] border-2 border-[#3e2723] bg-[#fdfbf7] shadow-[0_14px_35px_-14px_rgba(62,39,35,0.22)] sm:rounded-[28px]"
        aria-label="Calendar"
      >
        <div
          style={{
            padding: 'clamp(12px, 1.6vw, 16px)',
            gap: 'clamp(8px, 1.1vw, 12px)',
          }}
          className="flex flex-col rounded-2xl border border-[#3e2723]/35 bg-[#f9e1e6]/70"
        >
          <div className="flex items-center justify-between gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => move(-1)}
              aria-label="Previous month"
              style={{ padding: 'clamp(6px, 0.8vw, 8px)' }}
              className="shrink-0 rounded-full border border-[#3e2723] bg-white text-[#3e2723] transition-colors hover:bg-[#3e2723] hover:text-[#fdfbf7]"
            >
              <ChevronLeft
                style={{
                  width: 'clamp(15px, 1.8vw, 20px)',
                  height: 'clamp(15px, 1.8vw, 20px)',
                }}
              />
            </motion.button>

            <div className="min-w-0 text-center">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#3e2723]/40 bg-[#fdfbf7] px-2.5 py-0.5 font-type text-[10px] font-bold uppercase tracking-[0.16em] text-[#3e2723]">
                <Sparkles className="h-2.5 w-2.5" /> Stamp Log
              </span>
              <AnimatePresence mode="wait">
                <motion.h2
                  key={monthKey}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2, ease: calEase }}
                  style={{ fontSize: 'clamp(18px, 2.2vw, 24px)' }}
                  className="mt-1 font-display font-bold text-[#3e2723]"
                >
                  {monthLabel}
                </motion.h2>
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => move(1)}
              aria-label="Next month"
              style={{ padding: 'clamp(6px, 0.8vw, 8px)' }}
              className="shrink-0 rounded-full border border-[#3e2723] bg-white text-[#3e2723] transition-colors hover:bg-[#3e2723] hover:text-[#fdfbf7]"
            >
              <ChevronRight
                style={{
                  width: 'clamp(15px, 1.8vw, 20px)',
                  height: 'clamp(15px, 1.8vw, 20px)',
                }}
              />
            </motion.button>
          </div>

          <div className="flex items-center justify-center">
            <span
              style={{ fontSize: 'clamp(10.5px, 1.15vw, 12px)' }}
              className="rounded-full border border-[#3e2723] bg-[#3e2723] px-3 py-0.5 font-type font-bold text-[#fdfbf7]"
            >
              {monthVisits} {monthVisits === 1 ? 'stamp' : 'stamps'} this month
            </span>
          </div>
        </div>

        <div
          style={{
            gap: 'clamp(3px, 0.6vw, 6px)',
            fontSize: 'clamp(10px, 1.15vw, 12px)',
          }}
          className="mt-4 grid grid-cols-7 text-center font-type font-bold text-[#6d4c41]"
        >
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            ref={gridRef}
            key={monthKey}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: calEase }}
            style={{ gap: 'clamp(3px, 0.6vw, 6px)' }}
            className="mt-1.5 grid grid-cols-7"
          >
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
                  style={{
                    padding: 'clamp(3px, 0.6vw, 6px)',
                    fontSize: 'clamp(10.5px, 1.3vw, 14px)',
                  }}
                  className={`relative flex aspect-square w-full min-w-0 flex-col items-center justify-start overflow-hidden rounded-xl border transition-all sm:rounded-2xl ${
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
                    <motion.span
                      initial={{ opacity: 0, scale: 0.72 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{
                        duration: 0.32,
                        delay: Math.min(day * 0.012, 0.25),
                        ease: calEase,
                      }}
                      style={{ marginTop: 'clamp(2px, 0.4vw, 4px)' }}
                      className="flex min-h-0 flex-1 items-center justify-center"
                    >
                      <Stamp entry={list[0]} size={stampSize} />
                      {list.length > 1 && (
                        <span className="absolute bottom-1 right-1 rounded-full border border-[#3e2723] bg-[#f9e1e6] px-1.5 py-0.5 font-type text-[10px] font-bold leading-none text-[#3e2723] sm:text-[11px]">
                          {list.length}
                        </span>
                      )}
                    </motion.span>
                  )}
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </motion.section>

      <motion.aside
        aria-live="polite"
        initial={{ opacity: 0, x: 14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, delay: 0.12, ease: calEase }}
        style={{ padding: 'clamp(14px, 2.2vw, 24px)' }}
        className="h-fit min-w-0 overflow-hidden rounded-[26px] border-2 border-[#3e2723] bg-[#fdfbf7] shadow-[0_14px_35px_-14px_rgba(62,39,35,0.22)] sm:rounded-[28px]"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#3e2723]/25 pb-3">
          <h2
            style={{ fontSize: 'clamp(18px, 2.2vw, 24px)' }}
            className="font-display font-bold text-[#3e2723]"
          >
            {selectedKey ? formatDate(selectedKey) : 'Pick a day'}
          </h2>
          {selectedKey && (
            <span className="shrink-0 rounded-full border border-[#3e2723] bg-[#3e2723] px-2.5 py-0.5 font-type text-xs font-bold text-[#fdfbf7]">
              {selectedEntries.length}
            </span>
          )}
        </div>

        <AnimatePresence mode="wait">
          {!selectedKey && (
            <motion.p
              key="no-date"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: calEase }}
              style={{ fontSize: 'clamp(12px, 1.3vw, 14px)' }}
              className="mt-4 rounded-2xl border border-dashed border-[#3e2723]/30 bg-white/80 p-4 font-type text-[#6d4c41]"
            >
              Select a date on the calendar to see what you tasted. Stamped days have a visit.
            </motion.p>
          )}

          {selectedKey && selectedEntries.length === 0 && (
            <motion.p
              key={`empty-${selectedKey}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: calEase }}
              style={{ fontSize: 'clamp(12px, 1.3vw, 14px)' }}
              className="mt-4 rounded-2xl border border-dashed border-[#3e2723]/30 bg-white/80 p-4 font-type text-[#6d4c41]"
            >
              No visits logged on this day.
            </motion.p>
          )}

          {selectedKey && selectedEntries.length > 0 && (
            <motion.ul
              key={selectedKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.26, ease: calEase }}
              className="mt-4 space-y-3.5"
            >
              {selectedEntries.map((e, idx) => {
                const cafeName = e.cafes?.name || e.cafe_name || 'Local Café';
                const area = e.cafes?.neighborhood || e.neighborhood || '';
                return (
                  <motion.li
                    key={e.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.28,
                      delay: idx * 0.05,
                      ease: calEase,
                    }}
                    style={{ padding: 'clamp(12px, 1.4vw, 14px)' }}
                    className="flex min-w-0 items-start gap-3 rounded-2xl border border-[#3e2723]/30 bg-white shadow-2xs"
                  >
                    <div className="shrink-0">
                      <Stamp entry={e} size={56} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-1.5">
                        <p
                          style={{ fontSize: 'clamp(14.5px, 1.5vw, 16px)' }}
                          className="truncate font-display font-bold text-[#3e2723]"
                        >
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
                        <blockquote
                          style={{ fontSize: 'clamp(12px, 1.3vw, 14px)' }}
                          className="mt-2.5 border-l-2 border-[#3e2723] pl-2.5 font-type italic text-[#3e2723]"
                        >
                          {e.tasting_notes}
                        </blockquote>
                      )}
                    </div>
                  </motion.li>
                );
              })}
            </motion.ul>
          )}
        </AnimatePresence>
      </motion.aside>
    </motion.div>
  );
}