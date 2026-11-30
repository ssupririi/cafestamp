import { useState, useMemo, useEffect, useRef } from 'react';
import { MapPin, Compass, ExternalLink, Search, Coffee, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BeanRating } from '../components/Bean';
import Stamp from '../components/Stamp';
import { ITEM_TYPES, formatDate } from '../constants';

const cafeEase = [0.22, 1, 0.36, 1];

export default function Explore({ entries = [], onNew }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState('All');
  const [selectedTreat, setSelectedTreat] = useState('All');
  const [activeCafeName, setActiveCafeName] = useState(null);
  const [exploreWidth, setExploreWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  const rootRef = useRef(null);

  useEffect(() => {
    const updateWidth = () => {
      if (rootRef.current) {
        setExploreWidth(rootRef.current.getBoundingClientRect().width);
      } else if (typeof window !== 'undefined') {
        setExploreWidth(window.innerWidth);
      }
    };

    updateWidth();
    const observer =
      typeof ResizeObserver !== 'undefined' && rootRef.current
        ? new ResizeObserver(updateWidth)
        : null;

    if (observer && rootRef.current) {
      observer.observe(rootRef.current);
    }
    window.addEventListener('resize', updateWidth);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const cardStampSize = Math.round(
    Math.min(64, Math.max(44, exploreWidth * 0.052))
  );

  const cafesList = useMemo(() => {
    const map = new Map();

    entries.forEach((entry) => {
      const name = entry.cafes?.name || entry.cafe_name || 'Unknown Café';
      const neighborhood =
        (entry.cafes?.neighborhood || entry.neighborhood || '').trim() || 'Unspecified Area';
      const key = name.toLowerCase();

      if (!map.has(key)) {
        map.set(key, {
          name,
          neighborhood,
          visits: [],
          totalRating: 0,
          treats: new Set(),
        });
      }

      const record = map.get(key);
      record.visits.push(entry);
      record.totalRating += Number(entry.rating) || 0;
      if (entry.item_type) record.treats.add(entry.item_type);
    });

    return Array.from(map.values()).map((c) => ({
      ...c,
      visitCount: c.visits.length,
      avgRating: c.visits.length ? (c.totalRating / c.visits.length).toFixed(1) : '0.0',
      latestEntry: c.visits[0],
      treatsArray: Array.from(c.treats),
    }));
  }, [entries]);

  const neighborhoods = useMemo(() => {
    const set = new Set(cafesList.map((c) => c.neighborhood));
    return ['All', ...Array.from(set)];
  }, [cafesList]);

  const filteredCafes = useMemo(() => {
    return cafesList.filter((cafe) => {
      const matchesSearch =
        cafe.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cafe.neighborhood.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesNeighborhood =
        selectedNeighborhood === 'All' || cafe.neighborhood === selectedNeighborhood;
      const matchesTreat =
        selectedTreat === 'All' || cafe.treatsArray.includes(selectedTreat);

      return matchesSearch && matchesNeighborhood && matchesTreat;
    });
  }, [cafesList, searchQuery, selectedNeighborhood, selectedTreat]);

  const focusedCafe =
    filteredCafes.find((c) => c.name === activeCafeName) || filteredCafes[0] || null;

  const mapQuery = focusedCafe
    ? encodeURIComponent(`${focusedCafe.name} ${focusedCafe.neighborhood}`)
    : encodeURIComponent('Cafes in Cavite');

  return (
    <motion.div
      ref={rootRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: cafeEase }}
      style={{ gap: 'clamp(16px, 2vw, 24px)' }}
      className="flex min-w-0 w-full flex-col overflow-x-hidden text-[#3e2723]"
    >
      {/* Passport-Matched Header Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.05, ease: cafeEase }}
        style={{ padding: 'clamp(14px, 2vw, 20px)' }}
        className="flex flex-col gap-4 rounded-2xl border-2 border-[#3e2723] bg-[#fdfbf7] shadow-sm md:flex-row md:items-center md:justify-between"
      >
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#3e2723]/40 bg-[#f9e1e6] px-2.5 py-0.5 font-type text-[10px] font-bold uppercase tracking-[0.16em] text-[#3e2723]">
            <Sparkles className="h-2.5 w-2.5" /> Neighborhood Map
          </span>
          <div className="mt-1.5 flex items-center gap-2">
            <Compass
              style={{
                width: 'clamp(18px, 2.2vw, 24px)',
                height: 'clamp(18px, 2.2vw, 24px)',
              }}
              className="shrink-0 text-[#3e2723]"
            />
            <h1
              style={{ fontSize: 'clamp(18px, 2.2vw, 24px)' }}
              className="font-display font-bold text-[#3e2723]"
            >
              Explore Spots
            </h1>
          </div>
          <p
            style={{ fontSize: 'clamp(11px, 1.2vw, 12px)' }}
            className="mt-0.5 font-type text-[#6d4c41]"
          >
            Revisit your stamped neighborhoods, filter by favorite treats, and locate cafés on the map.
          </p>
        </div>

        <div className="relative w-full font-type text-xs md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6d4c41]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search café or neighborhood..."
            className="w-full rounded-full border border-[#3e2723]/35 bg-white py-1.5 pl-9 pr-4 text-xs text-[#3e2723] placeholder:text-[#6d4c41] focus:border-[#3e2723] focus:outline-none"
          />
        </div>
      </motion.section>

      {/* Filter Bar */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1, ease: cafeEase }}
        style={{ padding: 'clamp(10px, 1.4vw, 14px)' }}
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#3e2723]/30 bg-[#fdfbf7] font-type text-xs"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 flex items-center gap-1 font-bold text-[#3e2723]">
            <MapPin className="h-3.5 w-3.5 text-[#6d4c41]" /> Area:
          </span>
          {neighborhoods.map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => setSelectedNeighborhood(area)}
              style={{
                fontSize: 'clamp(10.5px, 1.15vw, 12px)',
                paddingLeft: 'clamp(9px, 1.1vw, 12px)',
                paddingRight: 'clamp(9px, 1.1vw, 12px)',
              }}
              className={`rounded-full border py-1 font-bold transition-colors ${
                selectedNeighborhood === area
                  ? 'border-[#3e2723] bg-[#3e2723] text-[#fdfbf7]'
                  : 'border-[#3e2723]/35 bg-white text-[#3e2723] hover:border-[#3e2723] hover:bg-[#f9e1e6]/60'
              }`}
            >
              {area}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="treat-filter" className="flex items-center gap-1 font-bold text-[#3e2723]">
            <Coffee className="h-3.5 w-3.5 text-[#6d4c41]" /> Treat:
          </label>
          <select
            id="treat-filter"
            value={selectedTreat}
            onChange={(e) => setSelectedTreat(e.target.value)}
            style={{ fontSize: 'clamp(10.5px, 1.15vw, 12px)' }}
            className="rounded-full border border-[#3e2723]/35 bg-white px-3 py-1 font-bold text-[#3e2723] focus:border-[#3e2723] focus:outline-none"
          >
            <option value="All">All Treats</option>
            {ITEM_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </motion.section>

      {entries.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: cafeEase }}
          className="rounded-[26px] border border-dashed border-[#3e2723]/40 bg-[#fdfbf7] py-16 text-center font-type"
        >
          <p className="text-sm text-[#6d4c41]">
            No cafés stamped yet! Log a visit to unlock your café map.
          </p>
          {onNew && (
            <button
              type="button"
              onClick={onNew}
              className="mt-4 rounded-full border border-[#3e2723] bg-[#3e2723] px-6 py-2.5 text-xs font-bold text-[#fdfbf7] shadow-md transition-colors hover:bg-[#5d4037]"
            >
              + Stamp First Café
            </button>
          )}
        </motion.div>
      ) : (
        <div
          style={{ gap: 'clamp(16px, 2vw, 24px)' }}
          className="grid min-w-0 lg:grid-cols-12"
        >
          <div className="min-w-0 space-y-3.5 lg:col-span-7">
            <div className="flex items-center justify-between font-type text-xs text-[#6d4c41]">
              <span>
                Showing <strong className="text-[#3e2723]">{filteredCafes.length}</strong>{' '}
                {filteredCafes.length === 1 ? 'café' : 'cafés'}
              </span>
              <span>Click a card to pin on map</span>
            </div>

            {filteredCafes.length === 0 ? (
              <div className="rounded-2xl border border-[#3e2723]/30 bg-white p-8 text-center font-type text-xs text-[#6d4c41]">
                No cafés match your current filters. Try clearing your search or area filter.
              </div>
            ) : (
              <div
                style={{ padding: 'clamp(8px, 1.1vw, 12px)' }}
                className="max-h-[600px] overflow-y-auto rounded-2xl border border-[#3e2723]/30 bg-[#fdfbf7] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#3e2723]/30"
              >
                <ul style={{ gap: 'clamp(8px, 1.1vw, 12px)' }} className="flex flex-col">
                  {filteredCafes.map((cafe, idx) => {
                    const isFocused = focusedCafe?.name === cafe.name;
                    return (
                      <motion.li
                        key={cafe.name}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.32,
                          delay: Math.min(idx * 0.05, 0.3),
                          ease: cafeEase,
                        }}
                        className="w-full min-w-0"
                      >
                        <div
                          onClick={() => setActiveCafeName(cafe.name)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => e.key === 'Enter' && setActiveCafeName(cafe.name)}
                          style={{
                            padding: 'clamp(12px, 1.5vw, 16px)',
                            gap: 'clamp(10px, 1.4vw, 16px)',
                          }}
                          className={`flex w-full min-w-0 cursor-pointer items-center justify-between rounded-2xl border transition-all hover:-translate-y-0.5 hover:border-[#3e2723] ${
                            isFocused
                              ? 'border-[#3e2723] bg-[#f9e1e6]/45 shadow-sm'
                              : 'border-[#3e2723]/25 bg-white'
                          }`}
                        >
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex items-center gap-2">
                              <h2
                                style={{ fontSize: 'clamp(15.5px, 1.65vw, 18px)' }}
                                className="truncate font-display font-bold text-[#3e2723]"
                              >
                                {cafe.name}
                              </h2>
                              <span className="shrink-0 rounded-full border border-[#3e2723] bg-[#3e2723] px-2.5 py-0.5 font-type text-[10px] font-bold text-[#fdfbf7]">
                                {cafe.visitCount} {cafe.visitCount === 1 ? 'visit' : 'visits'}
                              </span>
                            </div>

                            <p className="flex items-center gap-1 font-type text-xs text-[#6d4c41]">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#3e2723]" />
                              <span className="truncate">{cafe.neighborhood}</span>
                            </p>

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                              <div className="flex items-center gap-1.5">
                                <BeanRating value={Math.round(Number(cafe.avgRating))} size={15} />
                                <span className="font-type text-xs font-bold text-[#3e2723]">
                                  {cafe.avgRating}
                                </span>
                              </div>

                              <div className="flex flex-wrap gap-1">
                                {cafe.treatsArray.map((treat) => (
                                  <span
                                    key={treat}
                                    className="rounded-full border border-[#3e2723]/40 bg-[#f9e1e6] px-2.5 py-0.5 font-type text-[10px] font-bold text-[#3e2723]"
                                  >
                                    {treat}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0">
                            <Stamp entry={cafe.latestEntry} size={cardStampSize} />
                          </div>
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.14, ease: cafeEase }}
            className="min-w-0 lg:col-span-5"
          >
            <div className="sticky top-6 overflow-hidden rounded-[26px] border-2 border-[#3e2723] bg-[#fdfbf7] shadow-[0_14px_35px_-14px_rgba(62,39,35,0.22)]">
              <div
                style={{
                  paddingLeft: 'clamp(12px, 1.5vw, 16px)',
                  paddingRight: 'clamp(12px, 1.5vw, 16px)',
                  paddingTop: 'clamp(10px, 1.2vw, 12px)',
                  paddingBottom: 'clamp(10px, 1.2vw, 12px)',
                }}
                className="flex items-center justify-between gap-2 border-b border-[#3e2723]/25 bg-[#f9e1e6]/70 text-[#3e2723]"
              >
                <div className="flex min-w-0 items-center gap-1.5 font-display text-sm font-bold">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#3e2723]" />
                  <span className="truncate">{focusedCafe ? focusedCafe.name : 'Café Map'}</span>
                </div>
                {focusedCafe && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#3e2723] bg-white px-2.5 py-1 font-type text-[11px] font-bold text-[#3e2723] transition-colors hover:bg-[#3e2723] hover:text-[#fdfbf7]"
                  >
                    Open Maps <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="aspect-[4/3] w-full bg-[#f9e1e6]/40">
                <iframe
                  title={focusedCafe ? `Map of ${focusedCafe.name}` : 'Café Map'}
                  src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <AnimatePresence mode="wait">
                {focusedCafe && (
                  <motion.div
                    key={focusedCafe.name}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.24, ease: cafeEase }}
                    style={{ padding: 'clamp(12px, 1.5vw, 16px)' }}
                    className="space-y-2 border-t border-[#3e2723]/25 bg-white/85 font-type text-xs text-[#3e2723]"
                  >
                    <div className="flex items-center justify-between border-b border-dashed border-[#3e2723]/25 pb-2">
                      <span className="font-bold text-[#3e2723]">Last Visited</span>
                      <span className="font-bold text-[#6d4c41]">
                        {formatDate(focusedCafe.latestEntry.visit_date)}
                      </span>
                    </div>
                    {focusedCafe.latestEntry.tasting_notes && (
                      <blockquote className="border-l-2 border-[#3e2723] pl-2.5 italic text-[#3e2723]">
                        {focusedCafe.latestEntry.tasting_notes}
                      </blockquote>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}