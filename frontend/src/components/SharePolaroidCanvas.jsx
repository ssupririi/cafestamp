import { useMemo, useRef, useEffect, useState } from 'react';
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
  activeSocial = 'Explorer',
  cafeDisplay = 'Local Café',
}) {
  const cardRef = useRef(null);
  const dragState = useRef(null);
  const didDrag = useRef(false);
  const [cardWidth, setCardWidth] = useState(320);

  useEffect(() => {
    const updateWidth = () => {
      const w = cardRef.current?.getBoundingClientRect().width;
      if (w && w > 0) setCardWidth(w);
    };

    updateWidth();
    const observer =
      typeof ResizeObserver !== 'undefined' && cardRef.current
        ? new ResizeObserver(updateWidth)
        : null;

    if (observer && cardRef.current) {
      observer.observe(cardRef.current);
    }
    window.addEventListener('resize', updateWidth);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const isSquare = template === 'square';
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

  const polaroidWidth = useMemo(() => {
    if (isSquare) {
      if (photoLayout === 'single') {
        return Math.round(Math.min(182, Math.max(132, cardWidth * 0.5)));
      }
      if (photoLayout === 'duo') {
        return Math.round(Math.min(148, Math.max(108, cardWidth * 0.42)));
      }
      return Math.round(Math.min(130, Math.max(96, cardWidth * 0.37)));
    }

    if (photoLayout === 'single') {
      return Math.round(Math.min(230, Math.max(155, cardWidth * 0.66)));
    }
    if (photoLayout === 'duo') {
      return Math.round(Math.min(180, Math.max(122, cardWidth * 0.52)));
    }
    return Math.round(Math.min(156, Math.max(106, cardWidth * 0.45)));
  }, [photoLayout, cardWidth, isSquare]);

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

  const frameAspectClass = isSquare
    ? 'aspect-square'
    : template === 'story'
    ? 'aspect-[4/5]'
    : 'aspect-square';

  return (
    <div
      ref={cardRef}
      style={{
        padding: isSquare
          ? 'clamp(10px, 3.2vw, 16px)'
          : 'clamp(12px, 5vw, 24px)',
      }}
      className="relative flex h-full flex-col justify-between bg-[#fdfbf7]"
    >
      <div
        style={{
          paddingBottom: isSquare ? '6px' : 'clamp(6px, 2.2vw, 10px)',
          fontSize: isSquare
            ? 'clamp(8.5px, 2.2vw, 10.5px)'
            : 'clamp(9.5px, 2.8vw, 12px)',
        }}
        className="relative z-20 flex shrink-0 items-center justify-between border-b border-[#3e2723]/25 font-type font-bold text-[#6d4c41]"
      >
        <span
          style={{ fontSize: isSquare ? '8px' : 'clamp(8.5px, 2.4vw, 10px)' }}
          className="inline-flex items-center gap-1 rounded-full border border-[#3e2723]/40 bg-[#f9e1e6] px-2.5 py-0.5 uppercase tracking-[0.16em] text-[#3e2723]"
        >
          <Sparkles className="h-2.5 w-2.5" /> Memory
        </span>
        <span className="max-w-[8rem] truncate text-[#3e2723]">@{activeSocial}</span>
      </div>

      <div
        className={`relative flex min-h-0 w-full flex-1 items-center justify-center ${
          isSquare ? 'py-1' : 'py-2'
        }`}
      >
        {layoutPhotos.length === 0 ? (
          <div style={{ width: `${polaroidWidth}px` }} className="polaroid relative rotate-1">
            {/* Rotated shadow layer that exports cleanly on iOS Safari */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 translate-x-1 translate-y-1.5 rounded-xl bg-[#3e2723]/14"
            />
            <div className="relative rounded-xl border border-[#3e2723]/30 bg-white p-2 pb-2.5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 left-1/2 z-20 h-3 w-12 -translate-x-1/2 -rotate-2 rounded-xs border border-[#3e2723]/30 bg-[#f9e1e6]"
              />
              <div className={`w-full overflow-hidden rounded-lg bg-[#f9e1e6]/45 ${frameAspectClass}`}>
                <div className="flex h-full w-full items-center justify-center text-[#6d4c41]">
                  <Camera className="h-8 w-8" strokeWidth={1.5} />
                </div>
              </div>
              <div className="mt-1.5">
                <p
                  style={{ fontSize: isSquare ? '11px' : 'clamp(11px, 3.4vw, 14px)' }}
                  className="truncate font-display font-bold leading-tight text-[#3e2723]"
                >
                  {cafeDisplay}
                </p>
                <p
                  style={{ fontSize: isSquare ? '8.5px' : 'clamp(8.5px, 2.5vw, 10px)' }}
                  className="font-type text-[#6d4c41]"
                >
                  {formatDate(entry.visit_date)}
                </p>
              </div>
            </div>
          </div>
        ) : (
          layoutPhotos.map((item, i) => {
            const pos = photoOffsets?.[photoLayout]?.[i] || { x: 0, y: 0, rot: 0 };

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
                  width: `${polaroidWidth}px`,
                  transform: `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${pos.rot}deg)`,
                  zIndex: 10 + i,
                }}
                className={`polaroid ${
                  photoLayout === 'single' ? 'relative' : 'absolute'
                } cursor-grab select-none touch-none active:cursor-grabbing`}
              >
                {/* Rotated shadow layer that exports cleanly on iOS Safari */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 translate-x-1 translate-y-1.5 rounded-xl bg-[#3e2723]/14"
                />

                <div
                  className={`relative rounded-xl border border-[#3e2723]/30 bg-white ${
                    isSquare ? 'p-1.5 pb-2' : 'p-2 pb-2.5 sm:p-2.5 sm:pb-3'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 left-1/2 z-20 h-3 w-12 -translate-x-1/2 -rotate-2 rounded-xs border border-[#3e2723]/30 bg-[#f9e1e6]"
                  />
                  <div className={`w-full overflow-hidden rounded-lg bg-[#f9e1e6]/45 ${frameAspectClass}`}>
                    <img
                      src={item.src}
                      alt={`${cafeDisplay} photo ${item.photoIndex + 1}`}
                      crossOrigin="anonymous"
                      draggable={false}
                      className="pointer-events-none h-full w-full object-cover"
                    />
                  </div>
                  {(photoLayout === 'single' || i === layoutPhotos.length - 1) && (
                    <div className={`${isSquare ? 'mt-1' : 'mt-2'} flex items-baseline justify-between gap-1.5`}>
                      <div className="min-w-0">
                        <p
                          style={{
                            fontSize: isSquare
                              ? 'clamp(10px, 2.8vw, 12px)'
                              : 'clamp(10.5px, 3.2vw, 14px)',
                          }}
                          className="truncate font-display font-bold leading-tight text-[#3e2723]"
                        >
                          {cafeDisplay}
                        </p>
                        <p
                          style={{
                            fontSize: isSquare
                              ? 'clamp(8px, 2.1vw, 9.5px)'
                              : 'clamp(8.5px, 2.5vw, 10px)',
                          }}
                          className="font-type leading-tight text-[#6d4c41]"
                        >
                          {formatDate(entry.visit_date)}
                        </p>
                      </div>
                      {photoCount > 1 && (
                        <span
                          style={{ fontSize: '8.5px' }}
                          className="shrink-0 rounded-full border border-[#3e2723]/30 bg-[#f9e1e6] px-1.5 py-0.5 font-type font-bold text-[#3e2723]"
                        >
                          {photoIdx + 1}/{photoCount}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div
        style={{
          paddingTop: isSquare ? '6px' : 'clamp(6px, 2.2vw, 10px)',
          fontSize: isSquare
            ? 'clamp(8px, 2.1vw, 10px)'
            : 'clamp(9px, 2.6vw, 11px)',
        }}
        className="relative z-20 flex shrink-0 items-center justify-between border-t border-[#3e2723]/25 font-type font-bold text-[#6d4c41]"
      >
        <span className="text-[#3e2723]">{'★'.repeat(entry.rating || 5)}</span>
        <span className="text-[#3e2723]">#CafeStampJourney</span>
      </div>
    </div>
  );
}
import { useMemo, useRef, useEffect, useState } from 'react';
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
  activeSocial = 'Explorer',
  cafeDisplay = 'Local Café',
}) {
  const cardRef = useRef(null);
  const dragState = useRef(null);
  const didDrag = useRef(false);
  const [cardWidth, setCardWidth] = useState(320);

  useEffect(() => {
    const updateWidth = () => {
      const w = cardRef.current?.getBoundingClientRect().width;
      if (w && w > 0) setCardWidth(w);
    };

    updateWidth();
    const observer =
      typeof ResizeObserver !== 'undefined' && cardRef.current
        ? new ResizeObserver(updateWidth)
        : null;

    if (observer && cardRef.current) {
      observer.observe(cardRef.current);
    }
    window.addEventListener('resize', updateWidth);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const isSquare = template === 'square';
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

  const polaroidWidth = useMemo(() => {
    if (isSquare) {
      if (photoLayout === 'single') {
        return Math.round(Math.min(182, Math.max(132, cardWidth * 0.5)));
      }
      if (photoLayout === 'duo') {
        return Math.round(Math.min(148, Math.max(108, cardWidth * 0.42)));
      }
      return Math.round(Math.min(130, Math.max(96, cardWidth * 0.37)));
    }

    if (photoLayout === 'single') {
      return Math.round(Math.min(230, Math.max(155, cardWidth * 0.66)));
    }
    if (photoLayout === 'duo') {
      return Math.round(Math.min(180, Math.max(122, cardWidth * 0.52)));
    }
    return Math.round(Math.min(156, Math.max(106, cardWidth * 0.45)));
  }, [photoLayout, cardWidth, isSquare]);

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

  const frameAspectClass = isSquare
    ? 'aspect-square'
    : template === 'story'
    ? 'aspect-[4/5]'
    : 'aspect-square';

  return (
    <div
      ref={cardRef}
      style={{
        padding: isSquare
          ? 'clamp(10px, 3.2vw, 16px)'
          : 'clamp(12px, 5vw, 24px)',
      }}
      className="relative flex h-full flex-col justify-between bg-[#fdfbf7]"
    >
      <div
        style={{
          paddingBottom: isSquare ? '6px' : 'clamp(6px, 2.2vw, 10px)',
          fontSize: isSquare
            ? 'clamp(8.5px, 2.2vw, 10.5px)'
            : 'clamp(9.5px, 2.8vw, 12px)',
        }}
        className="relative z-20 flex shrink-0 items-center justify-between border-b border-[#3e2723]/25 font-type font-bold text-[#6d4c41]"
      >
        <span
          style={{ fontSize: isSquare ? '8px' : 'clamp(8.5px, 2.4vw, 10px)' }}
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#3e2723]/40 bg-[#f9e1e6] px-2.5 py-0.5 uppercase tracking-[0.16em] text-[#3e2723]"
        >
          <Sparkles className="h-2.5 w-2.5" /> Memory
        </span>
        <span className="max-w-[8rem] truncate whitespace-nowrap text-[#3e2723]">
          @{activeSocial}
        </span>
      </div>

      <div
        className={`relative flex min-h-0 w-full flex-1 items-center justify-center ${
          isSquare ? 'py-1' : 'py-2'
        }`}
      >
        {layoutPhotos.length === 0 ? (
          <div
            style={{ width: `${polaroidWidth}px`, transform: 'rotate(1deg)' }}
            className="polaroid relative"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 translate-x-1 translate-y-1.5 rounded-xl bg-[#3e2723]/14"
            />
            <div className="relative rounded-xl border border-[#3e2723]/30 bg-white p-2 pb-2.5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 left-1/2 z-20 h-3 w-12 -translate-x-1/2 -rotate-2 rounded-xs border border-[#3e2723]/30 bg-[#f9e1e6]"
              />
              <div className={`w-full overflow-hidden rounded-lg bg-[#f9e1e6]/45 ${frameAspectClass}`}>
                <div className="flex h-full w-full items-center justify-center text-[#6d4c41]">
                  <Camera className="h-8 w-8" strokeWidth={1.5} />
                </div>
              </div>
              <div className="mt-1.5">
                <p
                  style={{ fontSize: isSquare ? '11px' : 'clamp(11px, 3.4vw, 14px)' }}
                  className="truncate font-display font-bold leading-tight text-[#3e2723]"
                >
                  {cafeDisplay}
                </p>
                <p
                  style={{ fontSize: isSquare ? '8.5px' : 'clamp(8.5px, 2.5vw, 10px)' }}
                  className="whitespace-nowrap font-type text-[#6d4c41]"
                >
                  {formatDate(entry.visit_date)}
                </p>
              </div>
            </div>
          </div>
        ) : (
          layoutPhotos.map((item, i) => {
            const pos = photoOffsets?.[photoLayout]?.[i] || { x: 0, y: 0, rot: 0 };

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
                  width: `${polaroidWidth}px`,
                  transform: `translate(${pos.x}px, ${pos.y}px) rotate(${pos.rot}deg)`,
                  zIndex: 10 + i,
                }}
                className={`polaroid ${
                  photoLayout === 'single' ? 'relative' : 'absolute'
                } cursor-grab select-none touch-none active:cursor-grabbing`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 translate-x-1 translate-y-1.5 rounded-xl bg-[#3e2723]/14"
                />

                <div
                  className={`relative rounded-xl border border-[#3e2723]/30 bg-white ${
                    isSquare ? 'p-1.5 pb-2' : 'p-2 pb-2.5 sm:p-2.5 sm:pb-3'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 left-1/2 z-20 h-3 w-12 -translate-x-1/2 -rotate-2 rounded-xs border border-[#3e2723]/30 bg-[#f9e1e6]"
                  />
                  <div className={`w-full overflow-hidden rounded-lg bg-[#f9e1e6]/45 ${frameAspectClass}`}>
                    <img
                      src={item.src}
                      alt={`${cafeDisplay} photo ${item.photoIndex + 1}`}
                      loading="eager"
                      decoding="sync"
                      draggable={false}
                      className="pointer-events-none h-full w-full object-cover"
                    />
                  </div>
                  {(photoLayout === 'single' || i === layoutPhotos.length - 1) && (
                    <div className={`${isSquare ? 'mt-1' : 'mt-2'} flex items-baseline justify-between gap-1.5`}>
                      <div className="min-w-0">
                        <p
                          style={{
                            fontSize: isSquare
                              ? 'clamp(10px, 2.8vw, 12px)'
                              : 'clamp(10.5px, 3.2vw, 14px)',
                          }}
                          className="truncate font-display font-bold leading-tight text-[#3e2723]"
                        >
                          {cafeDisplay}
                        </p>
                        <p
                          style={{
                            fontSize: isSquare
                              ? 'clamp(8px, 2.1vw, 9.5px)'
                              : 'clamp(8.5px, 2.5vw, 10px)',
                          }}
                          className="whitespace-nowrap font-type leading-tight text-[#6d4c41]"
                        >
                          {formatDate(entry.visit_date)}
                        </p>
                      </div>
                      {photoCount > 1 && (
                        <span
                          style={{ fontSize: '8.5px' }}
                          className="shrink-0 whitespace-nowrap rounded-full border border-[#3e2723]/30 bg-[#f9e1e6] px-1.5 py-0.5 font-type font-bold text-[#3e2723]"
                        >
                          {photoIdx + 1}/{photoCount}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div
        style={{
          paddingTop: isSquare ? '6px' : 'clamp(6px, 2.2vw, 10px)',
          fontSize: isSquare
            ? 'clamp(8px, 2.1vw, 10px)'
            : 'clamp(9px, 2.6vw, 11px)',
        }}
        className="relative z-20 flex shrink-0 items-center justify-between border-t border-[#3e2723]/25 font-type font-bold text-[#6d4c41]"
      >
        <span className="whitespace-nowrap text-[#3e2723]">{'★'.repeat(entry.rating || 5)}</span>
        <span className="whitespace-nowrap text-[#3e2723]">#CafeStampJourney</span>
      </div>
    </div>
  );
}