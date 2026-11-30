import { useMemo, useRef, useEffect } from 'react';
import { Camera, Sparkles } from 'lucide-react';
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
  activeSocial,
  cafeDisplay,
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
    <>
      <div className="relative z-10 flex items-center justify-between border-b border-vintage/60 pb-3 font-type text-xs text-mocha">
        <span className="font-display font-bold tracking-wider text-espresso flex items-center gap-1">
          <Sparkles className="h-3.5 w-3.5 text-sakura" /> CAFESTAMP MEMORY
        </span>
        <span>@{activeSocial}</span>
      </div>

      <div className="relative my-auto flex w-full flex-1 items-center justify-center py-2">
        {layoutPhotos.length === 0 ? (
          <div className="polaroid w-full max-w-[230px] rotate-1 bg-white p-3 pb-4 shadow-lg border border-espresso/20">
            <div className={`w-full overflow-hidden bg-[#f5f0eb] ${template === 'story' ? 'aspect-[4/5]' : 'aspect-square'}`}>
              <div className="flex h-full w-full items-center justify-center text-mocha">
                <Camera className="h-10 w-10" strokeWidth={1.5} />
              </div>
            </div>
            <div className="mt-2.5">
              <p className="truncate font-display font-bold text-sm text-espresso">{cafeDisplay}</p>
              <p className="text-[10px] text-mocha">{formatDate(entry.visit_date)}</p>
            </div>
          </div>
        ) : (
          layoutPhotos.map((item, i) => {
            const pos = photoOffsets?.[photoLayout]?.[i] || { x: 0, y: 0, rot: 0 };
            const sizeClass =
              photoLayout === 'single'
                ? 'w-full max-w-[230px]'
                : photoLayout === 'duo'
                ? 'w-[168px] sm:w-[185px]'
                : 'w-[146px] sm:w-[160px]';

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
                } ${sizeClass} cursor-grab active:cursor-grabbing select-none touch-none bg-white p-2.5 pb-3 shadow-lg border border-espresso/20 transition-shadow hover:shadow-xl`}
              >
                <div className={`w-full overflow-hidden bg-[#f5f0eb] ${template === 'story' ? 'aspect-[4/5]' : 'aspect-square'}`}>
                  <img
                    src={item.src}
                    alt={`${cafeDisplay} photo ${item.photoIndex + 1}`}
                    draggable={false}
                    className="h-full w-full object-cover pointer-events-none"
                  />
                </div>
                {(photoLayout === 'single' || i === layoutPhotos.length - 1) && (
                  <div className="mt-2 flex items-baseline justify-between gap-1.5">
                    <div className="min-w-0">
                      <p className="truncate font-display font-bold text-xs sm:text-sm text-espresso">
                        {cafeDisplay}
                      </p>
                      <p className="text-[10px] text-mocha">{formatDate(entry.visit_date)}</p>
                    </div>
                    {photoCount > 1 && (
                      <span className="shrink-0 font-type text-[10px] font-bold text-mocha">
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

      <div className="relative z-10 flex items-center justify-between border-t border-vintage/60 pt-3 font-type text-[11px] text-mocha">
        <span>{'★'.repeat(entry.rating || 5)}</span>
        <span className="font-bold text-espresso">#CafeStampJourney</span>
      </div>
    </>
  );
}