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
import { motion, AnimatePresence } from 'motion/react';
import { formatDate } from '../constants';
import Stamp from '../components/Stamp';
import { BeanRating } from '../components/Bean';
import ShareStampCard from '../components/ShareStampCard';
import SharePolaroidCard from '../components/SharePolaroidCard';
import ShareReceiptCard from '../components/ShareReceiptCard';
import ShareStickerLayer, { StickerArtwork } from '../components/ShareStickerLayer';

const studioEase = [0.22, 1, 0.36, 1];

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
    <span
      style={{ fontSize: 'clamp(10px, 1.15vw, 12px)' }}
      className="shrink-0 rounded-full border border-[#3e2723]/45 bg-[#f9e1e6] px-2.5 py-0.5 font-type font-bold text-[#3e2723]"
    >
      {children}
    </span>
  );
}

function rasterizeSourceToCompactDataUrl(src, maxDim = 900) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(src);
      return;
    }

    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      try {
        let w = img.naturalWidth || img.width || 600;
        let h = img.naturalHeight || img.height || 600;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      } catch {
        resolve(src);
      }
    };

    img.onerror = () => resolve(src);
    img.src = src;
  });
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
  const [studioWidth, setStudioWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  const rootRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    const updateWidth = () => {
      if (rootRef.current) {
        setStudioWidth(rootRef.current.getBoundingClientRect().width);
      } else if (typeof window !== 'undefined') {
        setStudioWidth(window.innerWidth);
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

  const previewMaxWidth = useMemo(() => {
    if (template === 'story') {
      const cap = cardTheme === 'receipt' ? 320 : 350;
      const min = cardTheme === 'receipt' ? 250 : 265;
      return Math.round(Math.min(cap, Math.max(min, studioWidth * 0.34)));
    }
    const cap = cardTheme === 'receipt' ? 370 : 420;
    const min = cardTheme === 'receipt' ? 260 : 275;
    return Math.round(Math.min(cap, Math.max(min, studioWidth * 0.4)));
  }, [template, cardTheme, studioWidth]);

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

  const isIOSDevice = () =>
    typeof navigator !== 'undefined' &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

  const fetchImageAsDataUrl = async (url) => {
    if (!url) return url;

    // Downscale existing data/blob URLs so iOS WebKit foreignObject never drops tall 9:16 images
    if (url.startsWith('data:') || url.startsWith('blob:')) {
      return rasterizeSourceToCompactDataUrl(url, 900);
    }

    try {
      const response = await fetch(url, { mode: 'cors', cache: 'no-store' });
      if (response.ok) {
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        try {
          return await rasterizeSourceToCompactDataUrl(objectUrl, 900);
        } finally {
          URL.revokeObjectURL(objectUrl);
        }
      }
    } catch {
      // Fall back to direct image element conversion below
    }

    return rasterizeSourceToCompactDataUrl(url, 900);
  };

  const captureCardPng = async (node) => {
    const imgs = Array.from(node.querySelectorAll('img'));
    const originalSrcs = imgs.map((img) => img.getAttribute('src'));

    await Promise.all(
      imgs.map(async (img) => {
        const currentSrc = img.currentSrc || img.getAttribute('src');
        if (currentSrc) {
          const compactDataUrl = await fetchImageAsDataUrl(currentSrc);
          if (compactDataUrl && compactDataUrl.startsWith('data:')) {
            img.setAttribute('src', compactDataUrl);
            if (img.decode) {
              await img.decode().catch(() => {});
            }
          }
        }
      })
    );

    const exportOptions = {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: '#fdfbf7',
      imagePlaceholder:
        'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjZjllMWU2Ii8+PC9zdmc+',
    };

    try {
      if (isIOSDevice()) {
        await toPng(node, exportOptions).catch(() => {});
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
      return await toPng(node, exportOptions);
    } finally {
      imgs.forEach((img, i) => {
        const orig = originalSrcs[i];
        if (orig && img.getAttribute('src') !== orig) {
          img.setAttribute('src', orig);
        }
      });
    }
  };

  const handleDownload = async () => {
    if (!cardRef.current) return null;
    setExporting(true);
    try {
      const dataUrl = await captureCardPng(cardRef.current);
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const cafeSlug = (selected?.cafes?.name || selected?.cafe_name || 'visit')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      const fileName = `cafestamp-${cafeSlug}-${template}.png`;

      if (isIOSDevice()) {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Café Stamp PNG',
            files: [file],
          });
          return dataUrl;
        }
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, '_blank', 'noopener,noreferrer');
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
        return dataUrl;
      }

      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
      return dataUrl;
    } catch (err) {
      if (err?.name !== 'AbortError') {
        console.error('Failed to generate image:', err);
        alert('Could not export image. Please try again.');
      }
      return null;
    } finally {
      setExporting(false);
    }
  };

  const handleNativeShare = async () => {
    if (!cardRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await captureCardPng(cardRef.current);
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
        await handleDownload();
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        console.error('Error sharing:', err);
        await handleDownload();
      }
    } finally {
      setExporting(false);
    }
  };

  if (!entries.length) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: studioEase }}
        className="rounded-2xl border border-[#3e2723]/30 bg-[#fdfbf7] p-10 text-center font-type text-sm text-[#6d4c41]"
      >
        <p>No café visits logged yet! Stamp a few visits in your passport to use the Share Studio.</p>
      </motion.div>
    );
  }

  const cafeDisplay = selected?.cafes?.name || selected?.cafe_name || 'Local Café';
  const neighborhood = selected?.cafes?.neighborhood || selected?.neighborhood || 'Cavite';

  return (
    <motion.div
      ref={rootRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: studioEase }}
      style={{ gap: 'clamp(18px, 2.2vw, 32px)' }}
      className="flex min-w-0 w-full flex-col overflow-x-hidden text-[#3e2723]"
    >
      {/* Top Studio Bar: Theme, Ratio & Export Actions */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.05, ease: studioEase }}
        style={{ padding: 'clamp(12px, 1.8vw, 18px)' }}
        className="flex min-w-0 w-full flex-col gap-3 rounded-2xl border-2 border-[#3e2723] bg-[#fdfbf7] shadow-sm sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#3e2723]/40 bg-[#f9e1e6] px-2.5 py-0.5 font-type text-[10px] font-bold uppercase tracking-[0.16em] text-[#3e2723]">
              <Sparkles className="h-2.5 w-2.5" /> Share Studio
            </span>
          </div>
          <h1
            style={{ fontSize: 'clamp(18px, 2.2vw, 24px)' }}
            className="mt-1 font-display font-bold text-[#3e2723]"
          >
            Card &amp; Story Maker
          </h1>
        </div>

        <div
          style={{
            gap: 'clamp(6px, 0.9vw, 10px)',
            fontSize: 'clamp(10.5px, 1.15vw, 12px)',
          }}
          className="flex flex-wrap items-center font-type"
        >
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
                style={{
                  paddingLeft: 'clamp(8px, 1.1vw, 12px)',
                  paddingRight: 'clamp(8px, 1.1vw, 12px)',
                  paddingTop: 'clamp(3px, 0.45vw, 4px)',
                  paddingBottom: 'clamp(3px, 0.45vw, 4px)',
                }}
                className={`whitespace-nowrap rounded-full font-bold transition-colors ${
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
              style={{
                paddingLeft: 'clamp(7px, 1vw, 10px)',
                paddingRight: 'clamp(7px, 1vw, 10px)',
                paddingTop: 'clamp(3px, 0.45vw, 4px)',
                paddingBottom: 'clamp(3px, 0.45vw, 4px)',
              }}
              className={`flex items-center gap-1 whitespace-nowrap rounded-full font-bold transition-colors ${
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
              style={{
                paddingLeft: 'clamp(7px, 1vw, 10px)',
                paddingRight: 'clamp(7px, 1vw, 10px)',
                paddingTop: 'clamp(3px, 0.45vw, 4px)',
                paddingBottom: 'clamp(3px, 0.45vw, 4px)',
              }}
              className={`flex items-center gap-1 whitespace-nowrap rounded-full font-bold transition-colors ${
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
            style={{
              paddingLeft: 'clamp(10px, 1.3vw, 14px)',
              paddingRight: 'clamp(10px, 1.3vw, 14px)',
              paddingTop: 'clamp(4px, 0.6vw, 6px)',
              paddingBottom: 'clamp(4px, 0.6vw, 6px)',
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#3e2723] bg-[#f9e1e6] font-bold text-[#3e2723] transition-colors hover:bg-[#f7dce1] disabled:opacity-50"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{exporting ? 'Working...' : 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={exporting || !selected}
            style={{
              paddingLeft: 'clamp(10px, 1.3vw, 14px)',
              paddingRight: 'clamp(10px, 1.3vw, 14px)',
              paddingTop: 'clamp(4px, 0.6vw, 6px)',
              paddingBottom: 'clamp(4px, 0.6vw, 6px)',
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#3e2723] bg-[#3e2723] font-bold text-[#fdfbf7] transition-colors hover:bg-[#5d4037] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-[#f9e1e6]" />
            <span>Save PNG</span>
          </button>
        </div>
      </motion.section>

      {/* Main Studio Area: Card Preview & Customization */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1, ease: studioEase }}
        style={{
          padding: 'clamp(14px, 2.2vw, 24px)',
          gap: 'clamp(16px, 2.2vw, 24px)',
        }}
        className="grid min-w-0 w-full rounded-[26px] border-2 border-[#3e2723] bg-[#fdfbf7] shadow-[0_14px_35px_-14px_rgba(62,39,35,0.22)] sm:rounded-[28px] lg:grid-cols-[1.2fr_0.8fr]"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.15, ease: studioEase }}
          style={{ padding: 'clamp(12px, 2vw, 24px)' }}
          className="flex min-w-0 flex-col items-center justify-center rounded-2xl border border-[#3e2723]/25 bg-white/75"
        >
          <div
            ref={cardRef}
            className={`relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#3e2723] shadow-lg transition-all duration-300 ${
              template === 'story' ? 'aspect-[9/16]' : 'aspect-square'
            }`}
            style={{
              maxWidth: `${previewMaxWidth}px`,
              borderRadius: '16px',
              backgroundColor: '#fdfbf7',
              backgroundImage:
                cardTheme === 'receipt'
                  ? 'radial-gradient(circle at 50% 0%, rgba(249,225,230,0.45), transparent 70%)'
                  : 'radial-gradient(rgba(62,39,35,0.16) 0.8px, transparent 0.8px)',
              backgroundSize: cardTheme === 'receipt' ? '100% 100%' : '18px 18px',
              color: '#3e2723',
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`${cardTheme}-${selected?.id}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.24, ease: studioEase }}
                className="h-full w-full"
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
                    template={template}
                    explorerName={explorerName}
                    cafeDisplay={cafeDisplay}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            <ShareStickerLayer stickers={stickers} setStickers={setStickers} />
          </div>
        </motion.div>

        {/* Right Column: Polaroid Layout & Stickers */}
        <motion.div
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.18, ease: studioEase }}
          style={{ padding: 'clamp(14px, 1.8vw, 20px)' }}
          className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-[#3e2723]/30 bg-white/85 font-type text-xs"
        >
          <div className="space-y-4">
            <div className="border-b border-[#3e2723]/20 pb-3">
              <h2
                style={{ fontSize: 'clamp(17px, 1.8vw, 20px)' }}
                className="font-display font-bold text-[#3e2723]"
              >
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
                <div className="flex flex-wrap items-center justify-between gap-2">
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
                  <motion.button
                    type="button"
                    key={preset.id}
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => handleAddSticker(preset)}
                    title={`Add ${preset.title} sticker`}
                    className="flex h-10 w-full items-center justify-center rounded-xl border border-[#3e2723]/30 bg-white transition-colors hover:bg-[#f9e1e6]/60"
                  >
                    <StickerArtwork kind={preset.kind} className="h-5 w-5" />
                  </motion.button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#6d4c41]">
            Tip: Drag stickers or Polaroid photos directly on the card preview to reposition them.
          </p>
        </motion.div>
      </motion.section>

      {/* Passport-Style Visit Picker Section */}
      <motion.section
        aria-labelledby="studio-visits-h"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45, ease: studioEase }}
        style={{ gap: 'clamp(12px, 1.4vw, 16px)' }}
        className="flex min-w-0 w-full flex-col"
      >
        <div
          style={{ padding: 'clamp(12px, 1.5vw, 16px)' }}
          className="flex flex-col gap-3 rounded-2xl border border-[#3e2723]/40 bg-[#f9e1e6]/70 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-2.5">
            <h2
              id="studio-visits-h"
              style={{ fontSize: 'clamp(18px, 2.2vw, 24px)' }}
              className="font-display font-bold text-[#3e2723]"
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
          <div
            style={{ padding: 'clamp(8px, 1.1vw, 12px)' }}
            className="max-h-[540px] min-w-0 w-full overflow-y-auto rounded-2xl border border-[#3e2723]/30 bg-[#fdfbf7]"
          >
            <ul
              style={{ gap: 'clamp(10px, 1.4vw, 16px)' }}
              className="grid min-w-0 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredEntries.map((e, idx) => {
                const isSelected = e.id === selected?.id;
                const cafeName = e.cafes?.name || e.cafe_name || 'Local Café';
                const areaName = e.cafes?.neighborhood || e.neighborhood || 'Neighborhood not set';
                return (
                  <motion.li
                    key={e.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: Math.min(idx * 0.04, 0.28),
                      ease: studioEase,
                    }}
                    className="min-w-0"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedEntryId(e.id)}
                      style={{ padding: 'clamp(12px, 1.5vw, 16px)' }}
                      className={`flex h-full w-full min-w-0 flex-col rounded-2xl border text-left transition-all hover:-translate-y-0.5 hover:border-[#3e2723] ${
                        isSelected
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
                        <TypePill>{e.item_type}</TypePill>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <BeanRating value={e.rating || 0} size={16} />
                        <Stamp entry={e} size={34} />
                      </div>

                      {e.tasting_notes && (
                        <blockquote
                          style={{ fontSize: 'clamp(12px, 1.3vw, 14px)' }}
                          className="mt-3 line-clamp-2 border-l-2 border-[#3e2723] pl-3 font-type italic text-[#3e2723]"
                        >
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
                  </motion.li>
                );
              })}
            </ul>
          </div>
        )}
      </motion.section>
    </motion.div>
  );
}