import { useEffect, useRef, useState } from 'react';
import { formatDate } from '../constants';

export default function ShareReceiptCard({
  entry,
  template = 'story',
  explorerName = 'Explorer',
  cafeDisplay = 'Local Café',
}) {
  const cardRef = useRef(null);
  const [cardWidth, setCardWidth] = useState(300);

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

  if (!entry) return null;

  const isSquare = template === 'square';
  const visitDate = entry.visit_date || '';
  const dayNumber = visitDate ? visitDate.slice(8, 10) : '--';
  const hasPrice = entry.price !== null && entry.price !== undefined;
  const priceNum = Number(entry.price) || 0;
  const ratingNum = Number(entry.rating) || 5;
  const sawToothSize = Math.round(
    isSquare
      ? Math.min(8, Math.max(6, cardWidth * 0.022))
      : Math.min(12, Math.max(8, cardWidth * 0.036))
  );

  return (
    <div
      ref={cardRef}
      style={{
        fontSize: isSquare
          ? 'clamp(7.5px, 2.2vw, 9.5px)'
          : 'clamp(9px, 3vw, 12px)',
        backgroundImage:
          'radial-gradient(circle at 50% 0%, rgba(249,225,230,0.45), transparent 70%)',
      }}
      className="flex h-full flex-col justify-between bg-[#fdfbf7] font-type text-[#3e2723]"
    >
      <div
        style={{
          height: `${sawToothSize}px`,
          backgroundImage:
            'linear-gradient(135deg, #f9e1e6 50%, transparent 50%), linear-gradient(225deg, #f9e1e6 50%, transparent 50%)',
          backgroundPosition: 'top left, top left',
          backgroundSize: `${sawToothSize}px ${sawToothSize}px`,
          backgroundRepeat: 'repeat-x',
        }}
        className="w-full shrink-0"
      />

      {isSquare ? (
        <div className="flex min-h-0 flex-1 flex-col justify-between px-4 py-1.5">
          {/* Highlighted Brand + Café Name */}
          <div className="text-center">
            <h3
              style={{ fontSize: 'clamp(15px, 4.6vw, 19px)' }}
              className="font-display font-bold uppercase leading-none tracking-wider text-[#3e2723]"
            >
              {cafeDisplay}
            </h3>
            <p className="mt-0.5 text-[7px] font-bold uppercase tracking-[0.22em] text-[#6d4c41]">
              CAFESTAMP • {formatDate(visitDate)}
            </p>
          </div>

          <div className="my-1 border-t border-dashed border-[#3e2723]/30" />

          {/* Single-Column Compact Rows */}
          <div className="space-y-0.5 text-[8px] uppercase text-[#6d4c41]">
            <div className="flex justify-between gap-2">
              <span>GUEST:</span>
              <span className="truncate font-bold text-[#3e2723]">
                {(explorerName || 'EXPLORER').toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>TREAT / DAY:</span>
              <span className="truncate font-bold text-[#3e2723]">
                {entry.item_type || 'Coffee'} • Day {dayNumber}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>RATING:</span>
              <span className="font-bold text-[#3e2723]">
                {'★'.repeat(entry.rating || 0)} ({ratingNum.toFixed(1)}/5)
              </span>
            </div>
          </div>

          {entry.tasting_notes && (
            <p className="mt-1 line-clamp-1 border-l-2 border-[#3e2723]/35 pl-2 text-[7.5px] italic text-[#6d4c41]">
              &ldquo;{entry.tasting_notes}&rdquo;
            </p>
          )}

          <div className="my-1 border-t border-dashed border-[#3e2723]/30" />

          {/* Highlighted Total + Tiny Barcode */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[8px] font-bold uppercase text-[#6d4c41]">TOTAL PAID</span>
            <span
              style={{ fontSize: 'clamp(12px, 3.6vw, 15px)' }}
              className="font-display font-bold text-[#3e2723]"
            >
              {hasPrice ? `₱${priceNum.toFixed(2)}` : '₱0.00'}
            </span>
          </div>

          <div className="mt-1 text-center">
            <div
              className="mx-auto h-2.5 w-28 opacity-85"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 2px, transparent 2px, transparent 5px, #3e2723 5px, #3e2723 6px, transparent 6px, transparent 9px, #3e2723 9px, #3e2723 12px, transparent 12px, transparent 14px)',
              }}
            />
            <p className="mt-0.5 text-[6.5px] tracking-[0.2em] text-[#6d4c41]">
              CAFESTAMP-{visitDate ? visitDate.replace(/-/g, '') : '2026'}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div
            style={{
              paddingLeft: 'clamp(14px, 4.5vw, 24px)',
              paddingRight: 'clamp(14px, 4.5vw, 24px)',
              paddingTop: 'clamp(6px, 1.8vw, 12px)',
              paddingBottom: 'clamp(6px, 1.8vw, 12px)',
            }}
          >
            <div className="text-center">
              <h3
                style={{ fontSize: 'clamp(16px, 6vw, 24px)' }}
                className="font-display font-bold uppercase leading-none tracking-wider text-[#3e2723]"
              >
                CAFESTAMP
              </h3>
              <p
                style={{ fontSize: 'clamp(8px, 2.2vw, 10px)' }}
                className="mt-0.5 font-bold uppercase tracking-[0.2em] text-[#6d4c41]"
              >
                VISIT WRAP-UP
              </p>
              <p
                style={{ fontSize: 'clamp(8px, 2.2vw, 10px)' }}
                className="mt-1 uppercase text-[#6d4c41]"
              >
                {formatDate(visitDate)}
              </p>
            </div>

            <div className="my-2.5 border-t border-dashed border-[#3e2723]/30" />

            <div
              style={{ fontSize: 'clamp(9px, 2.5vw, 11px)' }}
              className="space-y-0.5 uppercase text-[#6d4c41]"
            >
              <div className="flex justify-between gap-2">
                <span>ORDER FOR:</span>
                <span className="truncate font-bold text-[#3e2723]">
                  {(explorerName || 'EXPLORER').toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span>CAFÉ SPOT:</span>
                <span className="max-w-[11rem] truncate font-bold text-[#3e2723]">
                  {cafeDisplay}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span>GO-TO ORDER:</span>
                <span className="truncate">{entry.item_type || 'Coffee'}</span>
              </div>
            </div>

            <div className="my-2.5 border-t border-dashed border-[#3e2723]/30" />

            <div
              style={{ fontSize: 'clamp(8px, 2.2vw, 10px)' }}
              className="mb-1.5 flex justify-between font-bold text-[#6d4c41]"
            >
              <span>NO. &nbsp;CAFÉ / TREAT</span>
              <span>PRICE</span>
            </div>

            <div
              style={{ fontSize: 'clamp(9px, 2.5vw, 11px)' }}
              className="space-y-1"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-bold uppercase text-[#3e2723]">
                    01. {cafeDisplay}
                  </p>
                  <p
                    style={{ fontSize: 'clamp(8px, 2.2vw, 10px)' }}
                    className="pl-4 text-[#6d4c41]"
                  >
                    {entry.item_type} • Day {dayNumber} • {'★'.repeat(entry.rating || 0)}
                  </p>
                </div>
                <span className="shrink-0 font-bold text-[#3e2723]">
                  {hasPrice ? `₱${priceNum.toFixed(0)}` : '—'}
                </span>
              </div>
              {entry.tasting_notes && (
                <p
                  style={{ fontSize: 'clamp(8px, 2.2vw, 10px)' }}
                  className="pl-4 italic text-[#6d4c41]"
                >
                  Notes: &ldquo;{entry.tasting_notes}&rdquo;
                </p>
              )}
            </div>
          </div>

          <div
            style={{
              paddingLeft: 'clamp(14px, 4.5vw, 24px)',
              paddingRight: 'clamp(14px, 4.5vw, 24px)',
            }}
            className="pt-1"
          >
            <div className="my-2 border-t border-dashed border-[#3e2723]/30" />

            <div
              style={{ fontSize: 'clamp(9.5px, 2.6vw, 12px)' }}
              className="space-y-1"
            >
              <div className="flex justify-between text-[#6d4c41]">
                <span>VISIT COUNT:</span>
                <span className="font-bold text-[#3e2723]">1</span>
              </div>
              <div className="flex justify-between text-[#6d4c41]">
                <span>BEAN RATING:</span>
                <span className="font-bold text-[#3e2723]">{ratingNum.toFixed(1)} / 5.0</span>
              </div>
              <div
                style={{ fontSize: 'clamp(11px, 3vw, 14px)' }}
                className="mt-1 flex justify-between pt-1 font-bold text-[#3e2723]"
              >
                <span>TOTAL PAID:</span>
                <span>{hasPrice ? `₱${priceNum.toFixed(2)}` : '₱0.00'}</span>
              </div>
            </div>

            <div className="my-2.5 border-t border-dashed border-[#3e2723]/30" />

            <div className="pb-2 text-center">
              <p
                style={{ fontSize: 'clamp(8px, 2.2vw, 10px)' }}
                className="uppercase tracking-widest text-[#6d4c41]"
              >
                CARDHOLDER COPY • KEEP STAMPING
              </p>
              <div
                style={{
                  width: 'clamp(112px, 34vw, 160px)',
                  height: 'clamp(24px, 6vw, 32px)',
                  backgroundImage:
                    'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 2px, transparent 2px, transparent 5px, #3e2723 5px, #3e2723 6px, transparent 6px, transparent 9px, #3e2723 9px, #3e2723 12px, transparent 12px, transparent 14px)',
                }}
                className="mx-auto mt-2 opacity-85"
              />
              <p
                style={{ fontSize: 'clamp(7.5px, 2vw, 9px)' }}
                className="mt-0.5 tracking-[0.25em] text-[#6d4c41]"
              >
                CAFESTAMP-{visitDate ? visitDate.replace(/-/g, '') : '2026'}
              </p>
            </div>
          </div>
        </>
      )}

      <div
        style={{
          height: `${sawToothSize}px`,
          backgroundImage:
            'linear-gradient(45deg, #f9e1e6 50%, transparent 50%), linear-gradient(315deg, #f9e1e6 50%, transparent 50%)',
          backgroundPosition: 'bottom left, bottom left',
          backgroundSize: `${sawToothSize}px ${sawToothSize}px`,
          backgroundRepeat: 'repeat-x',
        }}
        className="w-full shrink-0"
      />
    </div>
  );
}