import { useMemo, useRef, useEffect } from 'react';
import { Camera, Heart, Sparkles } from 'lucide-react';
import { formatDate } from '../constants';

export default function SharePolaroidCanvas({
  entry,
  photos = [],
  photoIdx = 0,
  photoLayout = 'single',
  photoOffsets,
  setPhotoOffsets,
  onNextPhoto,
  template = 'story',
  activeSocial = 'Explorer',
  cafeDisplay = 'Local Café',
}) {
  const dragState = useRef(null);
  const didDrag = useRef(false);

  const photoCount = photos.length;

  const layoutPhotos = useMemo(() => {
    if (!photoCount) return [];
    const countNeeded =
      photoLayout === 'trio'
        ? Math.min(3, photoCount)
        : photoLayout === 'duo'
        ? Math.min(2, photoCount)
        : 1;

    return Array.from({ length: countNeeded }, (_, i) => {
      const idx = (photoIdx + i) % photoCount;
      return {
        src: photos[idx],
        photoIndex: idx,
        slot: i,
      };
    });
  }, [photos, photoCount, photoIdx, photoLayout]);

  const startPhotoDrag = (e, slot) => {
    e.stopPropagation();
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (typeof clientX !== 'number' || typeof clientY !== 'number') return;

    didDrag.current = false;
    const current = photoOffsets?.[photoLayout]?.[slot] || { x: 0, y: 0, rot: 0 };

    dragState.current = {
      slot,
      startX: clientX,
      startY: clientY,
      origX: current.x,
      origY: current.y,
    };
  };

  useEffect(() => {
    const handleMove = (e) => {
      if (!dragState.current) return;
      const clientX = e.clientX ?? e.touches?.[0]?.clientX;
      const clientY = e.clientY ?? e.touches?.[0]?.clientY;
      if (typeof clientX !== 'number' || typeof clientY !== 'number') return;

      const dx = clientX - dragState.current.startX;
      const dy = clientY - dragState.current.startY;

      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        didDrag.current = true;
      }

      const { slot, origX, origY } = dragState.current;
      setPhotoOffsets((prev) => {
        const list = [...(prev[photoLayout] || [])];
        const existing = list[slot] || { x: 0, y: 0, rot: 0 };
        list[slot] = { ...existing, x: origX + dx, y: origY + dy };
        return { ...prev, [photoLayout]: list };
      });
    };

    const handleUp = () => {
      dragState.current = null;
      setTimeout(() => {
        didDrag.current = false;
      }, 0);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('touchmove', handleMove, { passive: true });
    window.addEventListener('touchend', handleUp);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [photoLayout, setPhotoOffsets]);

  if (!entry) return null;

  return (
    <div className="relative flex h-full flex-col justify-between bg-[#fdfbf7] p-4 sm:p-6">
      <div className="relative z-20 flex items-center justify-between border-b border-[#3e2723]/25 pb-2.5 font-type text-[10px] font-bold text-[#6d4c41] sm:text-xs">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#3e2723]/40 bg-[#f9e1e6] px-2.5 py-0.5 text-[9px] uppercase tracking-[0.16em] text-[#3e2723] sm:text-[10px]">
          <Sparkles className="h-2.5 w-2.5" /> Memory
        </span>
        <span className="max-w-[8rem] truncate text-[#3e2723]">@{activeSocial}</span>
      </div>

      <div className="relative flex w-full flex-1 items-center justify-center py-2">
        {layoutPhotos.length === 0 ? (
          <div className="polaroid relative w-full max-w-[215px] rotate-1 rounded-xl border border-[#3e2723]/30 bg-white p-2.5 pb-3.5 shadow-md sm:max-w-[230px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-1/2 z-20 h-3.5 w-14 -translate-x-1/2 -rotate-2 rounded-xs border border-[#3e2723]/30 bg-[#f9e1e6]"
            />
            <div
              className={`w-full overflow-hidden rounded-lg bg-[#f9e1e6]/45 ${
                template === 'story' ? 'aspect-[4/5]' : 'aspect-square'
              }`}
            >
              <div className="flex h-full w-full items-center justify-center text-[#6d4c41]">
                <Camera className="h-9 w-9" strokeWidth={1.5} />
              </div>
            </div>
            <div className="mt-2">
              <p className="truncate font-display text-sm font-bold text-[#3e2723]">
                {cafeDisplay}
              </p>
              <p className="font-type text-[10px] text-[#6d4c41]">
                {formatDate(entry.visit_date)}
              </p>
            </div>
          </div>
        ) : (
          layoutPhotos.map((item, i) => {
            const pos = photoOffsets?.[photoLayout]?.[i] || { x: 0, y: 0, rot: 0 };
            const sizeClass =
              photoLayout === 'single'
                ? 'w-full max-w-[215px] sm:max-w-[230px]'
                : photoLayout === 'duo'
                ? 'w-[158px] sm:w-[180px]'
                : 'w-[138px] sm:w-[156px]';

            return (
              <div
                key={`${photoLayout}-${i}-${item.photoIndex}`}
                onPointerDown={(e) => startPhotoDrag(e, i)}
                onClick={() => {
                  if (!didDrag.current && photoCount > 1) {
                    onNextPhoto?.();
                  }
                }}
                style={{
                  transform: `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${pos.rot}deg)`,
                  zIndex: 10 + i,
                }}
                className={`polaroid ${
                  photoLayout === 'single' ? 'relative' : 'absolute'
                } ${sizeClass} cursor-grab select-none touch-none rounded-xl border border-[#3e2723]/30 bg-white p-2.5 pb-3 shadow-md transition-shadow hover:shadow-lg active:cursor-grabbing`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 left-1/2 z-20 h-3.5 w-14 -translate-x-1/2 -rotate-2 rounded-xs border border-[#3e2723]/30 bg-[#f9e1e6]"
                />
                <div
                  className={`w-full overflow-hidden rounded-lg bg-[#f9e1e6]/45 ${
                    template === 'story' ? 'aspect-[4/5]' : 'aspect-square'
                  }`}
                >
                  <img
                    src={item.src}
                    alt={`${cafeDisplay} photo ${item.photoIndex + 1}`}
                    draggable={false}
                    className="pointer-events-none h-full w-full object-cover"
                  />
                </div>
                {(photoLayout === 'single' || i === layoutPhotos.length - 1) && (
                  <div className="mt-2 flex items-baseline justify-between gap-1.5">
                    <div className="min-w-0">
                      <p className="truncate font-display text-xs font-bold text-[#3e2723] sm:text-sm">
                        {cafeDisplay}
                      </p>
                      <p className="font-type text-[10px] text-[#6d4c41]">
                        {formatDate(entry.visit_date)}
                      </p>
                    </div>
                    {photoCount > 1 && (
                      <span className="shrink-0 rounded-full border border-[#3e2723]/30 bg-[#f9e1e6] px-1.5 py-0.5 font-type text-[10px] font-bold text-[#3e2723]">
                        {photoIdx + 1}/{photoCount}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="relative z-20 flex items-center justify-between border-t border-[#3e2723]/25 pt-2.5 font-type text-[10px] font-bold text-[#6d4c41] sm:text-[11px]">
        <span className="text-[#3e2723]">{'★'.repeat(entry.rating || 5)}</span>
        <span className="text-[#3e2723]">#CafeStampJourney</span>
      </div>
    </div>
  );
}