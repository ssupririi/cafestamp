import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Heart,
  Plus,
  Receipt,
  Star,
  Trash2,
  User,
  Pencil,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  BookOpen,
  FileText,
  Sparkles,
} from 'lucide-react';
import Stamp from '../components/Stamp';
import PolaroidStack from '../components/PolaroidStack';
import { BeanRating, Bean } from '../components/Bean';
import { ITEM_TYPES, formatDate } from '../constants';
import ReceiptModal from '../components/ReceiptModal';
import EditEntryModal from '../components/EditEntryModal';
import { motion, AnimatePresence } from 'motion/react';

function Pill({ children }) {
  return (
    <span
      style={{ fontSize: 'clamp(10px, 1.15vw, 12px)' }}
      className="shrink-0 rounded-full border border-[#3e2723]/45 bg-[#f9e1e6] px-2 py-0.5 font-type font-bold text-[#3e2723] sm:px-2.5"
    >
      {children}
    </span>
  );
}

function CornerHeart({ className = '' }) {
  return (
    <Heart
      className={`h-3 w-3 fill-[#f9e1e6] text-[#3e2723]/60 ${className}`}
      aria-hidden="true"
    />
  );
}

const softEase = [0.22, 1, 0.36, 1];

export default function Passport({
  entries,
  explorerName,
  user,
  loading,
  onRename,
  onNew,
  onDelete,
  onUpdate,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [stampPage, setStampPage] = useState(1);
  const [mobileTab, setMobileTab] = useState('left');
  const [containerWidth, setContainerWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  const rootRef = useRef(null);

  // Recent visits search and filters
  const [searchQuery, setSearchQuery] = useState('');
  const [treatFilter, setTreatFilter] = useState('All');

  useEffect(() => {
    const updateWidth = () => {
      if (rootRef.current) {
        setContainerWidth(rootRef.current.getBoundingClientRect().width);
      } else if (typeof window !== 'undefined') {
        setContainerWidth(window.innerWidth);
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

  const stampSize = Math.round(
    Math.min(92, Math.max(66, containerWidth * 0.082))
  );

  const selected = entries.find((e) => e.id === selectedId) ?? entries[0];

  const uniqueCafes = useMemo(() => {
    const keys = new Set(
      entries
        .map(
          (e) =>
            e.cafe_id ||
            e.cafes?.id ||
            (e.cafes?.name || e.cafe_name || '').trim().toLowerCase()
        )
        .filter(Boolean)
    );
    return keys.size;
  }, [entries]);

  const fiveBean = entries.filter((e) => Number(e.rating) === 5).length;
  const visitsByCafe = entries.reduce((acc, e) => {
    const n = e.cafes?.name || e.cafe_name;
    if (n) acc[n] = (acc[n] || 0) + 1;
    return acc;
  }, {});
  const topCafe = Object.entries(visitsByCafe).sort((a, b) => b[1] - a[1])[0]?.[0];
  const passportNo = `2026-${String(entries.length).padStart(3, '0')}`;

  // Pagination for stamps (6 per page)
  const STAMPS_PER_PAGE = 6;
  const totalPages = Math.ceil(entries.length / STAMPS_PER_PAGE) || 1;

  useEffect(() => {
    if (stampPage > totalPages) {
      setStampPage(totalPages);
    }
  }, [stampPage, totalPages]);

  const paginatedStamps = useMemo(() => {
    const start = (stampPage - 1) * STAMPS_PER_PAGE;
    return entries.slice(start, start + STAMPS_PER_PAGE);
  }, [entries, stampPage]);

  // Filtered recent visits
  const filteredRecentEntries = useMemo(() => {
    return entries.filter((e) => {
      const cafeName = e.cafes?.name || e.cafe_name || '';
      const neighborhood = e.cafes?.neighborhood || e.neighborhood || '';
      const tastingNotes = e.tasting_notes || '';
      const query = searchQuery.toLowerCase();

      const matchesSearch =
        cafeName.toLowerCase().includes(query) ||
        neighborhood.toLowerCase().includes(query) ||
        tastingNotes.toLowerCase().includes(query);

      const matchesTreat = treatFilter === 'All' || e.item_type === treatFilter;

      return matchesSearch && matchesTreat;
    });
  }, [entries, searchQuery, treatFilter]);

  const avatarUrl = user?.user_metadata?.avatar_url || '';
  const userBio = user?.user_metadata?.bio || '';

  if (loading) {
    return (
      <div className="min-w-0 w-full overflow-x-hidden">
        <section className="grid overflow-hidden rounded-[24px] border-2 border-[#3e2723] bg-[#3e2723] p-1.5 shadow-xl sm:rounded-[28px] md:grid-cols-2 md:p-2.5">
          {/* Left Page Loading — taller on mobile */}
          <div className="relative flex min-h-[320px] flex-col items-center justify-center rounded-t-[18px] bg-[#fdfbf7] px-4 py-10 text-center sm:min-h-[400px] sm:p-8 md:min-h-[480px] md:rounded-l-[22px] md:rounded-tr-none">
            <CornerHeart className="absolute left-3 top-3 sm:left-3.5 sm:top-3.5" />
            <CornerHeart className="absolute right-3 top-3 sm:right-3.5 sm:top-3.5" />
            <CornerHeart className="absolute bottom-3 left-3 sm:bottom-3.5 sm:left-3.5" />
            <CornerHeart className="absolute bottom-3 right-3 sm:bottom-3.5 sm:right-3.5" />

            <div className="mb-3 animate-spin rounded-full border-2 border-[#3e2723] bg-[#f9e1e6] p-3.5 shadow-xs sm:mb-4 sm:p-4">
              <Star className="h-6 w-6 fill-[#f9e1e6] text-[#3e2723] sm:h-8 sm:w-8" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#3e2723] sm:text-xl">
              Opening your passport...
            </h3>
            <p className="mt-1 font-type text-[11px] uppercase tracking-widest text-[#6d4c41] sm:text-xs">
              Fetching your coffee stamps &amp; memories
            </p>
          </div>

          {/* Right Page Loading */}
          <div className="relative flex min-h-[300px] flex-col items-center justify-center rounded-b-[18px] border-t border-[#3e2723]/20 bg-[#fdfbf7] px-4 py-6 text-center sm:p-8 md:min-h-[480px] md:rounded-r-[22px] md:rounded-bl-none md:border-l md:border-t-0">
            <CornerHeart className="absolute left-3 top-3 sm:left-3.5 sm:top-3.5" />
            <CornerHeart className="absolute right-3 top-3 sm:right-3.5 sm:top-3.5" />
            <CornerHeart className="absolute bottom-3 left-3 sm:bottom-3.5 sm:left-3.5" />
            <CornerHeart className="absolute bottom-3 right-3 sm:bottom-3.5 sm:right-3.5" />

            <div className="w-full max-w-[240px] space-y-2.5 rounded-2xl border border-[#3e2723]/30 bg-white p-4 shadow-xs sm:max-w-xs sm:space-y-3 sm:p-6">
              <div className="flex h-16 items-center justify-center rounded-xl bg-[#f9e1e6]/60 sm:h-32">
                <Heart className="h-6 w-6 animate-pulse fill-[#f9e1e6] text-[#3e2723] sm:h-8 sm:w-8" />
              </div>
              <div className="mx-auto h-3 w-3/4 rounded-full bg-[#3e2723]/15 sm:h-4" />
              <div className="mx-auto h-2.5 w-1/2 rounded-full bg-[#3e2723]/10 sm:h-3" />
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <motion.div
      ref={rootRef}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: softEase }}
      style={{
        gap: 'clamp(24px, 3vw, 40px)',
      }}
      className="flex min-w-0 w-full flex-col overflow-x-hidden"
    >
      {/* Mobile Page Tab Switcher */}
      <div className="flex gap-1.5 rounded-2xl border-2 border-[#3e2723] bg-[#3e2723] p-1 font-type text-[11px] font-bold text-[#fdfbf7] shadow-md sm:p-1.5 sm:text-xs md:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('left')}
          className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-center transition-colors sm:py-2.5 ${
            mobileTab === 'left'
              ? 'bg-[#f9e1e6] text-[#3e2723] shadow-xs'
              : 'text-[#fdfbf7] hover:bg-white/10'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          <span className="truncate">Passport &amp; Stamps</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('right')}
          className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-center transition-colors sm:py-2.5 ${
            mobileTab === 'right'
              ? 'bg-[#f9e1e6] text-[#3e2723] shadow-xs'
              : 'text-[#fdfbf7] hover:bg-white/10'
          }`}
        >
          <FileText className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          <span className="truncate">Entry Details</span>
        </button>
      </div>

      {/* Aesthetic Open Passport Book */}
      <section
        aria-label="Passport"
        style={{ padding: 'clamp(6px, 1vw, 10px)' }}
        className="grid min-w-0 w-full overflow-hidden rounded-[26px] border-2 border-[#3e2723] bg-[#3e2723] shadow-[0_18px_45px_-12px_rgba(62,39,35,0.28)] sm:rounded-[28px] md:grid-cols-2"
      >
        {/* Left Page: Passport ID & Stamps */}
        <div
          style={{ padding: 'clamp(14px, 2.6vw, 32px)' }}
          className={`relative min-w-0 flex-col justify-between rounded-[20px] border border-[#3e2723]/25 bg-[#fdfbf7] md:flex md:rounded-l-[20px] md:rounded-r-none md:border-r md:border-[#3e2723]/30 ${
            mobileTab === 'left' ? 'flex' : 'hidden md:flex'
          }`}
        >
          <CornerHeart className="absolute left-3 top-3 sm:left-3.5 sm:top-3.5" />
          <CornerHeart className="absolute right-3 top-3 sm:right-3.5 sm:top-3.5" />
          <CornerHeart className="absolute bottom-3 left-3 sm:bottom-3.5 sm:left-3.5" />
          <CornerHeart className="absolute bottom-3 right-3 sm:bottom-3.5 sm:right-3.5" />

          <div className="min-w-0">
            {/* Passport Header */}
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#3e2723]/25 pb-3.5 sm:pb-4">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#3e2723]/40 bg-[#f9e1e6] px-2.5 py-0.5 font-type text-[10px] font-bold uppercase tracking-[0.18em] text-[#3e2723]">
                  <Sparkles className="h-2.5 w-2.5" /> Official Log
                </span>
                <h2
                  style={{ fontSize: 'clamp(19px, 2.2vw, 24px)' }}
                  className="mt-1.5 font-display font-bold tracking-tight text-[#3e2723]"
                >
                  My Passport
                </h2>
                <p className="font-type text-[11px] uppercase tracking-widest text-[#6d4c41]">
                  No. {passportNo}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReceiptOpen(true)}
                style={{ fontSize: 'clamp(10.5px, 1.15vw, 12px)' }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#3e2723] bg-[#f9e1e6]/70 px-3 py-1.5 font-type font-bold text-[#3e2723] transition-colors hover:bg-[#f9e1e6] sm:px-3.5"
              >
                <Receipt className="h-3.5 w-3.5" />
                <span>Monthly Receipt</span>
              </button>
            </div>

            {/* Passport Portrait + Structured Passport Table */}
            <div
              style={{
                gap: 'clamp(10px, 1.5vw, 16px)',
                padding: 'clamp(10px, 1.3vw, 14px)',
                marginTop: 'clamp(14px, 1.8vw, 20px)',
              }}
              className="grid min-w-0 grid-cols-1 rounded-xl border border-[#3e2723]/30 bg-white/80 sm:grid-cols-[104px_1fr]"
            >
              <div className="flex flex-col items-center">
                <div
                  style={{
                    width: 'clamp(76px, 8.5vw, 96px)',
                    height: 'clamp(76px, 8.5vw, 96px)',
                  }}
                  className="flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#3e2723]/45 bg-[#f9e1e6]/65 text-[#3e2723]"
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={explorerName} className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-8 w-8 sm:h-9 sm:w-9" strokeWidth={1.5} />
                  )}
                </div>
                <span className="mt-1.5 font-type text-[9px] uppercase tracking-[0.2em] text-[#6d4c41]">
                  PASSPORT PHOTO
                </span>
              </div>

              <div className="min-w-0 divide-y divide-[#3e2723]/20 border border-[#3e2723]/25 bg-[#fdfbf7]">
                <div className="px-3 py-1.5">
                  <p className="font-type text-[9px] font-bold uppercase tracking-[0.16em] text-[#6d4c41]">
                    ISSUED TO
                  </p>
                  <input
                    value={explorerName}
                    onChange={(e) => onRename(e.target.value)}
                    aria-label="Explorer name"
                    maxLength={28}
                    style={{ fontSize: 'clamp(15px, 1.7vw, 18px)' }}
                    className="mt-0.5 w-full bg-transparent font-display font-bold text-[#3e2723] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 divide-x divide-[#3e2723]/20">
                  <div className="px-3 py-1.5">
                    <p className="font-type text-[9px] font-bold uppercase tracking-[0.16em] text-[#6d4c41]">
                      STAMPS
                    </p>
                    <p className="font-type text-xs font-bold text-[#3e2723]">{entries.length}</p>
                  </div>
                  <div className="px-3 py-1.5">
                    <p className="font-type text-[9px] font-bold uppercase tracking-[0.16em] text-[#6d4c41]">
                      CAFÉS VISITED
                    </p>
                    <p className="font-type text-xs font-bold text-[#3e2723]">{uniqueCafes}</p>
                  </div>
                </div>

                <div className="px-3 py-1.5">
                  <p className="font-type text-[9px] font-bold uppercase tracking-[0.16em] text-[#6d4c41]">
                    TOP FAVORITES
                  </p>
                  <div
                    style={{ gap: 'clamp(8px, 1.1vw, 12px)' }}
                    className="mt-0.5 flex flex-wrap items-center text-xs font-bold text-[#3e2723]"
                  >
                    <span
                      className="flex min-w-0 items-center gap-1"
                      title={topCafe ? `Most visited: ${topCafe}` : 'No visits yet'}
                    >
                      <Heart className="h-3.5 w-3.5 shrink-0 fill-[#f9e1e6] text-[#3e2723]" />
                      <span className="max-w-[7.5rem] truncate font-type">
                        {topCafe || '–'}
                      </span>
                    </span>
                    <span className="flex items-center gap-1 font-type" title="5-bean treats">
                      <Bean filled size={15} /> {fiveBean}
                    </span>
                    <span className="flex items-center gap-1 font-type" title="Stamps collected">
                      <Star className="h-3.5 w-3.5 fill-[#f9e1e6] text-[#3e2723]" /> {entries.length}
                    </span>
                  </div>
                </div>

                {userBio && (
                  <div className="px-3 py-1.5">
                    <p className="font-type text-[9px] font-bold uppercase tracking-[0.16em] text-[#6d4c41]">
                      NOTE
                    </p>
                    <p className="line-clamp-1 font-type text-xs italic text-[#3e2723]">{userBio}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Visit Stamps Grid */}
            <div className="mt-5 flex items-center justify-between gap-2">
              <h3
                style={{ fontSize: 'clamp(16px, 1.7vw, 18px)' }}
                className="font-display font-bold text-[#3e2723]"
              >
                Visit stamps
              </h3>
              {totalPages > 1 && (
                <div className="flex items-center gap-1.5 font-type text-xs text-[#6d4c41] sm:gap-2">
                  <button
                    type="button"
                    disabled={stampPage === 1}
                    onClick={() => setStampPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous stamp page"
                    className="rounded-full border border-[#3e2723]/50 bg-white p-1 text-[#3e2723] hover:bg-[#f9e1e6] disabled:opacity-30 sm:p-1.5"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-bold text-[#3e2723]">
                    {stampPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={stampPage === totalPages}
                    onClick={() => setStampPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Next stamp page"
                    className="rounded-full border border-[#3e2723]/50 bg-white p-1 text-[#3e2723] hover:bg-[#f9e1e6] disabled:opacity-30 sm:p-1.5"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {entries.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-[#3e2723]/35 bg-white/70 p-6 text-center font-type text-xs text-[#6d4c41]">
                No stamps yet. Log your first café visit to fill this page.
              </p>
            ) : (
              <ul
                style={{
                  minHeight: 'clamp(220px, 24vw, 270px)',
                  padding: 'clamp(8px, 1.1vw, 12px)',
                }}
                className="mt-3 grid grid-cols-3 items-center justify-items-center gap-x-1.5 gap-y-2.5 rounded-xl border border-[#3e2723]/30 bg-white/75 sm:gap-x-2 sm:gap-y-3"
              >
                {paginatedStamps.map((e) => {
                  const labelName = e.cafes?.name || e.cafe_name || 'Café';
                  return (
                    <li key={e.id} className="flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(e.id);
                          setMobileTab('right');
                        }}
                        aria-label={`Open ${labelName} entry`}
                        className={`rounded-full transition-transform hover:scale-105 ${
                          selected?.id === e.id
                            ? 'ring-2 ring-[#3e2723] ring-offset-2 ring-offset-[#fdfbf7]'
                            : ''
                        }`}
                      >
                        <Stamp entry={e} size={stampSize} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="mt-5 border-t border-[#3e2723]/20 pt-3 text-center sm:mt-6">
            <p className="font-type text-[10px] font-bold uppercase tracking-[0.2em] text-[#6d4c41] sm:tracking-[0.22em]">
              CAFESTAMP PASSPORT • KEEP EXPLORING
            </p>
          </div>
        </div>

        {/* Right Page: Entry Details */}
        <div
          style={{ padding: 'clamp(14px, 2.6vw, 32px)' }}
          className={`relative min-w-0 flex-col justify-between rounded-[20px] border border-[#3e2723]/25 bg-[#fdfbf7] md:flex md:rounded-r-[20px] md:rounded-l-none md:border-l-0 ${
            mobileTab === 'right' ? 'flex' : 'hidden md:flex'
          }`}
        >
          <CornerHeart className="absolute left-3 top-3 sm:left-3.5 sm:top-3.5" />
          <CornerHeart className="absolute right-3 top-3 sm:right-3.5 sm:top-3.5" />
          <CornerHeart className="absolute bottom-3 left-3 sm:bottom-3.5 sm:left-3.5" />
          <CornerHeart className="absolute bottom-3 right-3 sm:bottom-3.5 sm:right-3.5" />

          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2 border-b border-[#3e2723]/25 pb-3">
              <h2
                style={{ fontSize: 'clamp(19px, 2.2vw, 24px)' }}
                className="font-display font-bold text-[#3e2723]"
              >
                Entry details
              </h2>
              {selected && (
                <span className="shrink-0 font-type text-[11px] font-bold text-[#6d4c41] sm:text-xs">
                  {formatDate(selected.visit_date)}
                </span>
              )}
            </div>

            <AnimatePresence mode="wait">
              {selected ? (
                <motion.article
                  key={selected.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: softEase }}
                  className="mt-4 flex min-w-0 flex-1 flex-col"
                >
                  <div
                    style={{ padding: 'clamp(8px, 1.1vw, 12px)' }}
                    className="rounded-xl border border-[#3e2723]/25 bg-[#f9e1e6]/45"
                  >
                    <PolaroidStack entry={selected} />
                  </div>

                  <div
                    style={{
                      gap: 'clamp(10px, 1.2vw, 12px)',
                      marginTop: 'clamp(14px, 1.8vw, 20px)',
                    }}
                    className="flex flex-col text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <span className="font-display font-bold text-[#3e2723]">Rating</span>
                        <BeanRating value={selected.rating || 0} size={16} />
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 font-type">
                        <button
                          type="button"
                          onClick={() => setEditingEntry(selected)}
                          className="flex items-center gap-1 rounded-full border border-[#3e2723] bg-white px-2.5 py-1 text-xs font-bold text-[#3e2723] transition-colors hover:bg-[#f9e1e6] sm:px-3"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(selected.id)}
                          className="flex items-center gap-1 rounded-full border border-[#3e2723] bg-white px-2.5 py-1 text-xs font-bold text-[#3e2723] transition-colors hover:bg-[#f9e1e6] sm:px-3"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>

                    <div
                      style={{ padding: 'clamp(10px, 1.3vw, 14px)' }}
                      className="space-y-2 rounded-xl border border-[#3e2723]/30 bg-white/85"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-[#3e2723]">Treat</span>
                          <Pill>{selected.item_type}</Pill>
                        </div>
                        {selected.price !== null && selected.price !== undefined && (
                          <div className="flex items-center gap-1.5">
                            <span className="font-type text-xs font-bold text-[#6d4c41]">Price:</span>
                            <span className="rounded-full bg-[#3e2723] px-2.5 py-0.5 font-type text-xs font-bold text-[#fdfbf7] sm:px-3">
                              ₱{Number(selected.price).toFixed(2)}
                            </span>
                          </div>
                        )}
                      </div>

                      {selected.entry_tags && selected.entry_tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="mr-1 font-display text-xs font-bold text-[#3e2723]">
                            Flavor tags:
                          </span>
                          {selected.entry_tags.map((t) => (
                            <span
                              key={t.id}
                              className="rounded-full border border-[#3e2723]/30 bg-[#fdfbf7] px-2.5 py-0.5 font-type text-[11px] font-bold text-[#3e2723]"
                            >
                              #{t.tag_name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div
                      style={{ padding: 'clamp(10px, 1.3vw, 14px)' }}
                      className="rounded-xl border border-[#3e2723]/30 bg-white/85"
                    >
                      <span className="font-display font-bold text-[#3e2723]">Tasting notes</span>
                      <p
                        style={{ fontSize: 'clamp(12.5px, 1.3vw, 14px)' }}
                        className="mt-1 font-type text-[#3e2723]"
                      >
                        {selected.tasting_notes || 'No notes for this visit.'}
                      </p>
                    </div>
                  </div>
                </motion.article>
              ) : (
                <p className="mt-6 flex-1 font-type text-sm text-[#6d4c41]">
                  Pick a stamp or log a visit to see its details here.
                </p>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={onNew}
            style={{
              fontSize: 'clamp(12px, 1.3vw, 14px)',
              paddingLeft: 'clamp(14px, 1.8vw, 20px)',
              paddingRight: 'clamp(14px, 1.8vw, 20px)',
              paddingTop: 'clamp(8px, 1vw, 10px)',
              paddingBottom: 'clamp(8px, 1vw, 10px)',
            }}
            className="mt-6 flex items-center justify-center gap-2 self-end rounded-full border border-[#3e2723] bg-[#3e2723] font-type font-bold text-[#fdfbf7] shadow-md transition-colors hover:bg-[#5d4037]"
          >
            <Plus className="h-4 w-4 text-[#f9e1e6]" /> Stamp new visit
          </button>
        </div>
      </section>

      {/* Recent visits section */}
      <section
        aria-labelledby="recent-h"
        style={{ gap: 'clamp(12px, 1.4vw, 16px)' }}
        className="flex min-w-0 w-full flex-col"
      >
        <div
          style={{ padding: 'clamp(10px, 1.5vw, 16px)' }}
          className="flex min-w-0 w-full flex-col gap-2.5 rounded-2xl border border-[#3e2723]/40 bg-[#f9e1e6]/70 sm:gap-3 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex items-center gap-2">
            <h2
              id="recent-h"
              style={{ fontSize: 'clamp(18px, 2.2vw, 24px)' }}
              className="font-display font-bold text-[#3e2723]"
            >
              Recent visits
            </h2>
            <span className="rounded-full border border-[#3e2723] bg-[#3e2723] px-2 py-0.5 font-type text-[11px] font-bold text-[#fdfbf7] sm:px-2.5 sm:text-xs">
              {filteredRecentEntries.length}
            </span>
          </div>

          {/* Single-row search + filter on 380px mobile */}
          <div className="flex w-full min-w-0 items-center gap-1.5 font-type text-[11px] sm:w-auto sm:gap-2 sm:text-xs">
            <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-initial">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6d4c41]" />
              <input
                type="text"
                placeholder="Search café, area, notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-w-0 rounded-full border border-[#3e2723]/35 bg-white py-1.5 pl-8 pr-2.5 text-[11px] text-[#3e2723] focus:border-[#3e2723] focus:outline-none sm:px-3.5 sm:pl-8 sm:text-xs"
              />
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
              <Filter className="h-3.5 w-3.5 shrink-0 text-[#3e2723]" />
              <select
                value={treatFilter}
                onChange={(e) => setTreatFilter(e.target.value)}
                aria-label="Filter by treat type"
                className="max-w-[104px] rounded-full border border-[#3e2723]/35 bg-white px-2 py-1.5 text-[11px] font-bold text-[#3e2723] focus:border-[#3e2723] focus:outline-none sm:max-w-none sm:px-3 sm:text-xs"
              >
                <option value="All">All Treats</option>
                {ITEM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {entries.length === 0 ? (
          <p className="mt-3 font-type text-sm text-[#6d4c41]">Your visit log is empty.</p>
        ) : filteredRecentEntries.length === 0 ? (
          <div className="rounded-2xl border border-[#3e2723]/30 bg-white p-8 text-center font-type text-xs text-[#6d4c41]">
            No visits match your search or filter criteria.
          </div>
        ) : (
          <div
            style={{ padding: 'clamp(8px, 1.1vw, 12px)' }}
            className="max-h-[540px] min-w-0 w-full overflow-y-auto overflow-x-hidden rounded-2xl border border-[#3e2723]/30 bg-[#fdfbf7]"
          >
            <ul
              style={{ gap: 'clamp(10px, 1.4vw, 16px)' }}
              className="grid min-w-0 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredRecentEntries.map((e) => {
                const cafeName = e.cafes?.name || e.cafe_name || 'Local Café';
                const areaName = e.cafes?.neighborhood || e.neighborhood || 'Neighborhood not set';
                return (
                  <li key={e.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(e.id);
                        const idx = entries.findIndex((item) => item.id === e.id);
                        if (idx !== -1) setStampPage(Math.floor(idx / STAMPS_PER_PAGE) + 1);
                        setMobileTab('right');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      style={{ padding: 'clamp(12px, 1.5vw, 16px)' }}
                      className={`flex h-full w-full min-w-0 flex-col rounded-2xl border text-left transition-all hover:-translate-y-0.5 hover:border-[#3e2723] ${
                        selected?.id === e.id
                          ? 'border-[#3e2723] bg-[#f9e1e6]/40 shadow-md'
                          : 'border-[#3e2723]/25 bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3
                            style={{ fontSize: 'clamp(15px, 1.65vw, 18px)' }}
                            className="truncate font-display font-bold text-[#3e2723]"
                          >
                            {cafeName}
                          </h3>
                          <p className="truncate font-type text-xs text-[#6d4c41]">{areaName}</p>
                        </div>
                        <Pill>{e.item_type}</Pill>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <BeanRating value={e.rating || 0} size={16} />
                        {e.price !== null && e.price !== undefined && (
                          <span className="shrink-0 font-type text-xs font-bold text-[#3e2723]">
                            ₱{Number(e.price).toFixed(2)}
                          </span>
                        )}
                      </div>
                      {e.tasting_notes && (
                        <blockquote
                          style={{ fontSize: 'clamp(11.5px, 1.25vw, 14px)' }}
                          className="mt-3 line-clamp-2 border-l-2 border-[#3e2723] pl-3 font-type italic text-[#3e2723]"
                        >
                          {e.tasting_notes}
                        </blockquote>
                      )}
                      <p className="mt-auto pt-3 font-type text-xs text-[#6d4c41]">
                        {formatDate(e.visit_date)}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>

      <ReceiptModal
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        entries={entries}
        explorerName={explorerName}
      />

      <EditEntryModal
        open={Boolean(editingEntry)}
        entry={editingEntry}
        onClose={() => setEditingEntry(null)}
        onUpdate={onUpdate}
      />
    </motion.div>
  );
}