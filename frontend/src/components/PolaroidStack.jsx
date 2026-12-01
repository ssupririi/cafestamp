import { useEffect, useMemo, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { ITEM_ICONS, formatDate } from '../constants';

export default function PolaroidStack({ entry }) {
  const photos = useMemo(() => {
    if (!entry) return [];
    if (Array.isArray(entry.photos) && entry.photos.length > 0) return entry.photos;
    if (Array.isArray(entry.photo_urls) && entry.photo_urls.length > 0) return entry.photo_urls;
    return entry.photo_url ? [entry.photo_url] : [];
  }, [entry]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [failedSet, setFailedSet] = useState({});
  const dragStartX = useRef(null);

  useEffect(() => {
    setActiveIdx(0);
    setFailedSet({});
  }, [entry?.id]);

  if (!entry) return null;

  const count = photos.length;
  const nextPhoto = () => {
    if (count > 1) setActiveIdx((prev) => (prev + 1) % count);
  };
  const prevPhoto = () => {
    if (count > 1) setActiveIdx((prev) => (prev - 1 + count) % count);
  };

  const handlePointerDown = (e) => {
    dragStartX.current = e.clientX ?? e.touches?.[0]?.clientX ?? null;
  };

  const handlePointerUp = (e) => {
    if (dragStartX.current === null) return;
    const endX = e.clientX ?? e.changedTouches?.[0]?.clientX ?? dragStartX.current;
    const deltaX = endX - dragStartX.current;
    dragStartX.current = null;

    if (Math.abs(deltaX) > 35 && count > 1) {
      if (deltaX < 0) nextPhoto();
      else prevPhoto();
    }
  };

  const iconEmoji = ITEM_ICONS[entry.item_type] || ITEM_ICONS.Coffee;

  if (count === 0) {
    return (
      <div className="polaroid mx-auto w-full max-w-[260px] sm:max-w-xs -rotate-1 sm:-rotate-2 bg-white p-2.5 sm:p-3 pb-4 shadow-sm">
        <div className="aspect-square w-full overflow-hidden">
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-mist text-latte">
            <span className="text-4xl leading-none" role="img" aria-label={entry.item_type || 'Coffee'}>
              {iconEmoji}
            </span>
            <span className="text-xs">No photo yet</span>
          </div>
        </div>
        <p className="mt-3 truncate font-type text-sm font-bold text-espresso">{entry.cafes?.name}</p>
        <p className="font-type text-xs text-mocha">{formatDate(entry.visit_date)}</p>
      </div>
    );
  }

  const visibleCount = Math.min(count, 4);
  const orderedIndices = Array.from({ length: visibleCount }, (_, i) => (activeIdx + i) % count).reverse();
  const tilts = [-3.5, 3, -2, 3.5];

  return (
    <div className="mx-auto flex w-full max-w-[260px] sm:max-w-xs flex-col items-center">
      <div
        onClick={nextPhoto}
        onTouchStart={handlePointerDown}
        onTouchEnd={handlePointerUp}
        onMouseDown={handlePointerDown}
        onMouseUp={handlePointerUp}
        role={count > 1 ? 'button' : undefined}
        tabIndex={count > 1 ? 0 : undefined}
        onKeyDown={(e) => {
          if (count > 1 && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            nextPhoto();
          }
        }}
        aria-label={count > 1 ? `Photo ${activeIdx + 1} of ${count}. Click or swipe for next photo` : undefined}
        className={`relative w-full select-none touch-pan-y ${count > 1 ? 'cursor-pointer' : ''}`}
      >
        {orderedIndices.map((idx, stackPos) => {
          const isTop = idx === activeIdx;
          const depthFromTop = visibleCount - 1 - stackPos;
          const tilt = isTop ? -1.5 : tilts[idx % tilts.length];
          const offsetX = isTop ? 0 : depthFromTop * 4 * (idx % 2 === 0 ? -1 : 1);
          const offsetY = isTop ? 0 : depthFromTop * 2.5;
          const failed = Boolean(failedSet[idx]);

          return (
            <div
              key={`${entry.id}-photo-${idx}`}
              style={{
                transform: `translate3d(${offsetX}px, ${offsetY}px, 0) rotate(${tilt}deg)`,
                zIndex: isTop ? visibleCount + 2 : stackPos + 1,
              }}
              className={`polaroid flex flex-col bg-white p-2.5 sm:p-3 pb-4 transition-all duration-300 ${
                isTop ? 'relative opacity-100 shadow-sm' : 'absolute inset-0 opacity-90'
              }`}
            >
              <div className="aspect-square w-full overflow-hidden bg-mist">
                {failed ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-latte">
                    <ImageOff className="h-7 w-7" />
                    <span className="text-xs">Photo unavailable</span>
                  </div>
                ) : (
                  <img
                    src={photos[idx]}
                    alt={`${entry.item_type} ${idx + 1} at ${entry.cafes?.name}`}
                    draggable={false}
                    onError={() => setFailedSet((prev) => ({ ...prev, [idx]: true }))}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              {isTop ? (
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-type text-sm font-bold text-espresso">{entry.cafes?.name}</p>
                    <p className="font-type text-xs text-mocha">{formatDate(entry.visit_date)}</p>
                  </div>
                  {count > 1 && (
                    <span className="shrink-0 font-type text-[11px] font-bold text-mocha">
                      {activeIdx + 1}/{count}
                    </span>
                  )}
                </div>
              ) : (
                <>
                  <p className="mt-3 truncate font-type text-sm font-bold text-espresso opacity-0">
                    {entry.cafes?.name}
                  </p>
                  <p className="font-type text-xs text-mocha opacity-0">
                    {formatDate(entry.visit_date)}
                  </p>
                </>
              )}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="mt-4 flex items-center gap-1.5">
          {photos.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`View photo ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeIdx ? 'w-4 bg-espresso' : 'w-1.5 bg-vintage hover:bg-mocha'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}