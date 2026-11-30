import { useState, useRef, useEffect, useMemo } from 'react';
import {
  Download,
  Sparkles,
  Smartphone,
  LayoutTemplate,
  Share2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sticker,
  Search,
  X,
} from 'lucide-react';
import { toPng } from 'html-to-image';
import { formatDate } from '../constants';
import Stamp from '../components/Stamp';
import { BeanRating } from '../components/Bean';
import ShareStampCard from '../components/ShareStampCard';
import SharePolaroidCard from '../components/SharePolaroidCard';
import ShareReceiptCard from '../components/ShareReceiptCard';
import ShareStickerLayer, { StickerArtwork } from '../components/ShareStickerLayer';

const STICKER_PRESETS = [
  { id: 'latte', kind: 'latte', title: 'Latte' },
  { id: 'croissant', kind: 'croissant', title: 'Croissant' },
  { id: 'cake', kind: 'cake', title: 'Cake' },
  { id: 'bean', kind: 'bean', title: 'Coffee Bean' },
  { id: 'heart', kind: 'heart', title: 'Heart' },
  { id: 'star', kind: 'star', title: 'Star' },
  { id: 'sparkle', kind: 'sparkle', title: 'Sparkle' },
  { id: 'ribbon', kind: 'ribbon', title: 'Ribbon' },
];

const DEFAULT_PHOTO_OFFSETS = {
  single: [{ x: 0, y: 0, rot: 1 }],
  duo: [
    { x: -34, y: -12, rot: -6 },
    { x: 36, y: 18, rot: 5 },
  ],
  trio: [
    { x: -42, y: -24, rot: -7 },
    { x: 40, y: -6, rot: 6 },
    { x: -6, y: 34, rot: -2 },
  ],
};

function getEntryPhotos(entry) {
  if (!entry) return [];
  if (Array.isArray(entry.photos) && entry.photos.length > 0) {
    return entry.photos.filter(Boolean);
  }
  if (Array.isArray(entry.photo_urls) && entry.photo_urls.length > 0) {
    return entry.photo_urls.filter(Boolean);
  }
  return entry.photo_url ? [entry.photo_url] : [];
}

function TypePill({ children }) {
  return (
    <span className="shrink-0 rounded-full border border-[#3e2723]/45 bg-[#f9e1e6] px-2.5 py-0.5 font-type text-[11px] font-bold text-[#3e2723] sm:text-xs">
      {children}
    </span>
  );
}

export default function ShareStudio({ entries, user }) {
  const [selectedEntryId, setSelectedEntryId] = useState(entries[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [cardTheme, setCardTheme] = useState('stamp');
  const [template, setTemplate] = useState('story');
  const [photoLayout, setPhotoLayout] = useState('single');
  const [photoIdx, setPhotoIdx] = useState(0);
  const [photoOffsets, setPhotoOffsets] = useState(DEFAULT_PHOTO_OFFSETS);
  const [stickers, setStickers] = useState([]);
  const [exporting, setExporting] = useState(false);

  const cardRef = useRef(null);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => {
      const name = (e.cafes?.name || e.cafe_name || '').toLowerCase();
      const hood = (e.cafes?.neighborhood || e.neighborhood || '').toLowerCase();
      const notes = (e.tasting_notes || '').toLowerCase();
      const treat = (e.item_type || '').toLowerCase();
      return (
        name.includes(q) || hood.includes(q) || notes.includes(q) || treat.includes(q)
      );
    });
  }, [entries, searchQuery]);

  const selected =
    entries.find((e) => String(e.id) === String(selectedEntryId)) ||
    filteredEntries[0] ||
    entries[0];
  const explorerName = user?.user_metadata?.explorer_name || 'Explorer';
  const activeSocial = explorerName;

  const entryPhotos = useMemo(() => getEntryPhotos(selected), [selected]);
  const photoCount = entryPhotos.length;

  useEffect(() => {
    setPhotoIdx(0);
    setPhotoOffsets(DEFAULT_PHOTO_OFFSETS);
    setStickers([]);
  }, [selected?.id]);

  useEffect(() => {
    if (photoIdx >= photoCount) {
      setPhotoIdx(0);
    }
    if (photoCount < 3 && photoLayout === 'trio') {
      setPhotoLayout(photoCount === 2 ? 'duo' : 'single');
    } else if (photoCount < 2 && photoLayout === 'duo') {
      setPhotoLayout('single');
    }
  }, [photoIdx, photoCount, photoLayout]);

  const nextPhoto = () => {
    if (photoCount > 1) {
      setPhotoIdx((prev) => (prev + 1) % photoCount);
    }
  };

  const prevPhoto = () => {
    if (photoCount > 1) {
      setPhotoIdx((prev) => (prev - 1 + photoCount) % photoCount);
    }
  };

  const handleResetCustomization = () => {
    setPhotoOffsets(DEFAULT_PHOTO_OFFSETS);
    setStickers([]);
  };

  const handleAddSticker = (preset) => {
    const id = `${preset.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const jitterX = Math.round((Math.random() - 0.5) * 90);
    const jitterY = Math.round((Math.random() - 0.5) * 90);
    const rot = Math.round((Math.random() - 0.5) * 22);

    setStickers((prev) => [
      ...prev,
      {
        id,
        kind: preset.kind,
        x: jitterX,
        y: jitterY,
        rot,
      },
    ]);
  };

  const handleDownload = async () => {
    if (!cardRef.current) return null;
    setExporting(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        skipFonts: true,
        backgroundColor: '#fdfbf7',
      });
      const link = document.createElement('a');
      link.download = `cafestamp-${selected?.cafes?.name || selected?.cafe_name || 'visit'}-${template}.png`;
      link.href = dataUrl;
      link.click();
      return dataUrl;
    } catch (err) {
      console.error('Failed to generate image:', err);
      alert('Could not export image. Please try again.');
      return null;
    } finally {
      setExporting(false);
    }
  };

  const handleNativeShare = async () => {
    if (!cardRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        skipFonts: true,
        backgroundColor: '#fdfbf7',
      });

      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const cafeTitle = selected?.cafes?.name || selected?.cafe_name || 'visit';
      const file = new File([blob], `cafestamp-${cafeTitle}.png`, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'My Café Stamp Card',
          text: `Check out my café visit for ${cafeTitle}! ☕✨ #CafeStampJourney`,
          files: [file],
        });
      } else if (navigator.share) {
        await navigator.share({
          title: 'My Café Stamp Card',
          text: `Check out my café visit for ${cafeTitle}! ☕✨`,
          url: window.location.href,
        });
      } else {
        handleDownload();
        alert('Web Share is not supported on this browser. Card downloaded to your device!');
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Error sharing:', err);
        handleDownload();
      }
    } finally {
      setExporting(false);
    }
  };

  if (!entries.length) {
    return (
      <div className="rounded-2xl border border-[#3e2723]/30 bg-[#fdfbf7] p-10 text-center font-type text-sm text-[#6d4c41]">
        <p>No café visits logged yet! Stamp a few visits in your passport to use the Share Studio.</p>
      </div>
    );
  }

  const cafeDisplay = selected?.cafes?.name || selected?.cafe_name || 'Local Café';
  const neighborhood = selected?.cafes?.neighborhood || selected?.neighborhood || 'Cavite';

  return (
    <div className="min-w-0 w-full overflow-x-hidden space-y-6 text-[#3e2723] sm:space-y-8">
      {/* Top Studio Bar: Theme, Ratio & Export Actions */}
      <section className="flex min-w-0 w-full flex-col gap-3 rounded-2xl border-2 border-[#3e2723] bg-[#fdfbf7] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#3e2723]/40 bg-[#f9e1e6] px-2.5 py-0.5 font-type text-[10px] font-bold uppercase tracking-[0.16em] text-[#3e2723]">
              <Sparkles className="h-2.5 w-2.5" /> Share Studio
            </span>
          </div>
          <h1 className="mt-1 font-display text-xl font-bold text-[#3e2723] sm:text-2xl">
            Card &amp; Story Maker
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-type text-xs">
          <div className="flex items-center rounded-full border border-[#3e2723]/35 bg-[#fdfbf7] p-0.5">
            {[
              { id: 'stamp', label: 'Stamp' },
              { id: 'polaroid', label: 'Polaroid' },
              { id: 'receipt', label: 'Receipt' },
            ].map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setCardTheme(t.id)}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  cardTheme === t.id
                    ? 'bg-[#3e2723] text-[#fdfbf7]'
                    : 'text-[#3e2723] hover:bg-[#f9e1e6]/70'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center rounded-full border border-[#3e2723]/35 bg-[#fdfbf7] p-0.5">
            <button
              type="button"
              onClick={() => setTemplate('story')}
              className={`flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold transition-colors ${
                template === 'story'
                  ? 'bg-[#3e2723] text-[#fdfbf7]'
                  : 'text-[#3e2723] hover:bg-[#f9e1e6]/70'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>9:16</span>
            </button>
            <button
              type="button"
              onClick={() => setTemplate('square')}
              className={`flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold transition-colors ${
                template === 'square'
                  ? 'bg-[#3e2723] text-[#fdfbf7]'
                  : 'text-[#3e2723] hover:bg-[#f9e1e6]/70'
              }`}
            >
              <LayoutTemplate className="h-3.5 w-3.5" />
              <span>1:1</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleNativeShare}
            disabled={exporting || !selected}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#3e2723] bg-[#f9e1e6] px-3.5 py-1.5 text-xs font-bold text-[#3e2723] transition-colors hover:bg-[#f7dce1] disabled:opacity-50"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{exporting ? 'Working...' : 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={exporting || !selected}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#3e2723] bg-[#3e2723] px-3.5 py-1.5 text-xs font-bold text-[#fdfbf7] transition-colors hover:bg-[#5d4037] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-[#f9e1e6]" />
            <span>Save PNG</span>
          </button>
        </div>
      </section>

      {/* Main Studio Area: Card Preview & Customization */}
      <section className="grid min-w-0 w-full gap-6 rounded-[26px] border-2 border-[#3e2723] bg-[#fdfbf7] p-4 shadow-[0_14px_35px_-14px_rgba(62,39,35,0.22)] sm:rounded-[28px] sm:p-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="flex min-w-0 flex-col items-center justify-center rounded-2xl border border-[#3e2723]/25 bg-white/75 p-4 sm:p-6">
          <div
            ref={cardRef}
            className={`relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#3e2723] shadow-lg transition-all duration-300 ${
              template === 'story'
                ? cardTheme === 'receipt'
                  ? 'aspect-[9/16] max-w-[290px] sm:max-w-[320px]'
                  : 'aspect-[9/16] max-w-[305px] sm:max-w-[350px]'
                : cardTheme === 'receipt'
                ? 'aspect-square max-w-[310px] sm:max-w-[370px]'
                : 'aspect-square max-w-[320px] sm:max-w-[420px]'
            }`}
            style={{
              backgroundColor: '#fdfbf7',
              backgroundImage:
                cardTheme === 'receipt'
                  ? 'radial-gradient(circle at 50% 0%, rgba(249,225,230,0.45), transparent 70%)'
                  : 'radial-gradient(rgba(62,39,35,0.16) 0.8px, transparent 0.8px)',
              backgroundSize: cardTheme === 'receipt' ? '100% 100%' : '18px 18px',
              color: '#3e2723',
            }}
          >
            {cardTheme === 'stamp' && selected && (
              <ShareStampCard
                entry={selected}
                template={template}
                activeSocial={activeSocial}
                cafeDisplay={cafeDisplay}
                neighborhood={neighborhood}
              />
            )}

            {cardTheme === 'polaroid' && selected && (
              <SharePolaroidCard
                entry={selected}
                photos={entryPhotos}
                photoIdx={photoIdx}
                photoLayout={photoLayout}
                photoOffsets={photoOffsets}
                setPhotoOffsets={setPhotoOffsets}
                onNextPhoto={nextPhoto}
                template={template}
                activeSocial={activeSocial}
                cafeDisplay={cafeDisplay}
              />
            )}

            {cardTheme === 'receipt' && selected && (
              <ShareReceiptCard
                entry={selected}
                explorerName={explorerName}
                cafeDisplay={cafeDisplay}
              />
            )}

            <ShareStickerLayer stickers={stickers} setStickers={setStickers} />
          </div>
        </div>

        {/* Right Column: Polaroid Layout & Stickers */}
        <div className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-[#3e2723]/30 bg-white/85 p-4 font-type text-xs sm:p-5">
          <div className="space-y-4">
            <div className="border-b border-[#3e2723]/20 pb-3">
              <h2 className="font-display text-lg font-bold text-[#3e2723] sm:text-xl">
                Customize card
              </h2>
              <p className="mt-0.5 text-xs text-[#6d4c41]">
                Selected: <span className="font-bold text-[#3e2723]">{cafeDisplay}</span>
              </p>
            </div>

            {cardTheme === 'polaroid' && photoCount > 1 && (
              <div className="space-y-2 rounded-xl border border-[#3e2723]/25 bg-[#fdfbf7] p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6d4c41]">
                  Photo layout
                </span>
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center rounded-full border border-[#3e2723]/35 bg-[#f9e1e6]/60 p-0.5">
                    <button
                      type="button"
                      onClick={() => setPhotoLayout('single')}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        photoLayout === 'single'
                          ? 'bg-[#3e2723] text-[#fdfbf7]'
                          : 'text-[#3e2723] hover:bg-white/70'
                      }`}
                    >
                      Single
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoLayout('duo')}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        photoLayout === 'duo'
                          ? 'bg-[#3e2723] text-[#fdfbf7]'
                          : 'text-[#3e2723] hover:bg-white/70'
                      }`}
                    >
                      Duo
                    </button>
                    {photoCount >= 3 && (
                      <button
                        type="button"
                        onClick={() => setPhotoLayout('trio')}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          photoLayout === 'trio'
                            ? 'bg-[#3e2723] text-[#fdfbf7]'
                            : 'text-[#3e2723] hover:bg-white/70'
                        }`}
                      >
                        Trio
                      </button>
                    )}
                  </div>

                  <div className="inline-flex items-center gap-1 rounded-full border border-[#3e2723]/35 bg-white px-2 py-0.5">
                    <button
                      type="button"
                      onClick={prevPhoto}
                      aria-label="Previous photo"
                      className="rounded-full p-0.5 text-[#3e2723] hover:bg-[#f9e1e6]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-1 text-[11px] font-bold">
                      {photoIdx + 1}/{photoCount}
                    </span>
                    <button
                      type="button"
                      onClick={nextPhoto}
                      aria-label="Next photo"
                      className="rounded-full p-0.5 text-[#3e2723] hover:bg-[#f9e1e6]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2.5 rounded-xl border border-[#3e2723]/25 bg-[#fdfbf7] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#6d4c41]">
                  <Sticker className="h-3.5 w-3.5 text-[#3e2723]" /> Stickers
                </span>

                {(stickers.length > 0 || cardTheme === 'polaroid') && (
                  <button
                    type="button"
                    onClick={handleResetCustomization}
                    className="inline-flex items-center gap-1 rounded-full border border-[#3e2723]/40 bg-[#f9e1e6]/70 px-2.5 py-0.5 text-[10px] font-bold text-[#3e2723] hover:bg-[#f9e1e6]"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                )}
              </div>

              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8 lg:grid-cols-4">
                {STICKER_PRESETS.map((preset) => (
                  <button
                    type="button"
                    key={preset.id}
                    onClick={() => handleAddSticker(preset)}
                    title={`Add ${preset.title} sticker`}
                    className="flex h-10 w-full items-center justify-center rounded-xl border border-[#3e2723]/30 bg-white transition-colors hover:bg-[#f9e1e6]/60"
                  >
                    <StickerArtwork kind={preset.kind} className="h-5 w-5" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#6d4c41]">
            Tip: Drag stickers or Polaroid photos directly on the card preview to reposition them.
          </p>
        </div>
      </section>

      {/* Passport-Style Visit Picker Section (Matches Recent Visits Look) */}
      <section aria-labelledby="studio-visits-h" className="min-w-0 w-full space-y-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-[#3e2723]/40 bg-[#f9e1e6]/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <h2
              id="studio-visits-h"
              className="font-display text-xl font-bold text-[#3e2723] sm:text-2xl"
            >
              Choose visit
            </h2>
            <span className="rounded-full border border-[#3e2723] bg-[#3e2723] px-2.5 py-0.5 font-type text-xs font-bold text-[#fdfbf7]">
              {filteredEntries.length}
            </span>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6d4c41]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search café, area, notes..."
              aria-label="Search visited cafés"
              className="w-full rounded-full border border-[#3e2723]/35 bg-white py-1.5 pl-8 pr-8 font-type text-xs text-[#3e2723] focus:border-[#3e2723] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#6d4c41] hover:bg-[#f9e1e6] hover:text-[#3e2723]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="rounded-2xl border border-[#3e2723]/30 bg-white p-8 text-center font-type text-xs text-[#6d4c41]">
            No visited cafés match &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="max-h-[540px] min-w-0 w-full overflow-y-auto rounded-2xl border border-[#3e2723]/30 bg-[#fdfbf7] p-3">
            <ul className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredEntries.map((e) => {
                const isSelected = e.id === selected?.id;
                const cafeName = e.cafes?.name || e.cafe_name || 'Local Café';
                const areaName = e.cafes?.neighborhood || e.neighborhood || 'Neighborhood not set';
                return (
                  <li key={e.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setSelectedEntryId(e.id)}
                      className={`flex h-full w-full min-w-0 flex-col rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#3e2723] ${
                        isSelected
                          ? 'border-[#3e2723] bg-[#f9e1e6]/40 shadow-md'
                          : 'border-[#3e2723]/25 bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-lg font-bold text-[#3e2723]">
                            {cafeName}
                          </h3>
                          <p className="truncate font-type text-xs text-[#6d4c41]">{areaName}</p>
                        </div>
                        <TypePill>{e.item_type}</TypePill>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <BeanRating value={e.rating || 0} size={16} />
                        <Stamp entry={e} size={34} />
                      </div>

                      {e.tasting_notes && (
                        <blockquote className="mt-3 line-clamp-2 border-l-2 border-[#3e2723] pl-3 font-type text-sm italic text-[#3e2723]">
                          {e.tasting_notes}
                        </blockquote>
                      )}

                      <div className="mt-auto flex items-center justify-between pt-3 font-type text-xs text-[#6d4c41]">
                        <span>{formatDate(e.visit_date)}</span>
                        {e.price !== null && e.price !== undefined && (
                          <span className="font-bold text-[#3e2723]">
                            ₱{Number(e.price).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}