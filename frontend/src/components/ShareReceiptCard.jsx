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
        borderRadius: '14px',
        backgroundImage:
          'radial-gradient(circle at 50% 0%, rgba(249,225,230,0.45), transparent 70%)',
      }}
      className="flex h-full flex-col justify-between overflow-hidden bg-[#fdfbf7] font-type leading-normal text-[#3e2723]"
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
              className="truncate font-display font-bold uppercase leading-tight tracking-wider text-[#3e2723]"
            >
              {cafeDisplay}
            </h3>
            <p className="mt-0.5 whitespace-nowrap text-[7px] font-bold uppercase tracking-[0.22em] text-[#6d4c41]">
              CAFESTAMP • {formatDate(visitDate)}
            </p>
          </div>

          <div className="my-1 border-t border-dashed border-[#3e2723]/30" />

          {/* Single-Column Compact Rows */}
          <div className="space-y-1 text-[8px] uppercase leading-normal text-[#6d4c41]">
            <div className="flex items-center justify-between gap-2">
              <span className="shrink-0 whitespace-nowrap">GUEST:</span>
              <span className="min-w-0 truncate font-bold text-[#3e2723]">
                {(explorerName || 'EXPLORER').toUpperCase()}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="shrink-0 whitespace-nowrap">TREAT / DAY:</span>
              <span className="min-w-0 truncate font-bold text-[#3e2723]">
                {entry.item_type || 'Coffee'} • Day {dayNumber}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="shrink-0 whitespace-nowrap">RATING:</span>
              <span className="shrink-0 whitespace-nowrap font-bold text-[#3e2723]">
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
            <span className="shrink-0 whitespace-nowrap text-[8px] font-bold uppercase text-[#6d4c41]">
              TOTAL PAID
            </span>
            <span
              style={{ fontSize: 'clamp(12px, 3.6vw, 15px)' }}
              className="shrink-0 whitespace-nowrap font-display font-bold text-[#3e2723]"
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
            <p className="mt-0.5 whitespace-nowrap text-[6.5px] tracking-[0.2em] text-[#6d4c41]">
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
                className="font-display font-bold uppercase leading-tight tracking-wider text-[#3e2723]"
              >
                CAFESTAMP
              </h3>
              <p
                style={{ fontSize: 'clamp(8px, 2.2vw, 10px)' }}
                className="mt-0.5 whitespace-nowrap font-bold uppercase tracking-[0.2em] text-[#6d4c41]"
              >
                VISIT WRAP-UP
              </p>
              <p
                style={{ fontSize: 'clamp(8px, 2.2vw, 10px)' }}
                className="mt-1 whitespace-nowrap uppercase text-[#6d4c41]"
              >
                {formatDate(visitDate)}
              </p>
            </div>

            <div className="my-2.5 border-t border-dashed border-[#3e2723]/30" />

            <div
              style={{ fontSize: 'clamp(9px, 2.5vw, 11px)' }}
              className="space-y-1 uppercase leading-normal text-[#6d4c41]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 whitespace-nowrap">ORDER FOR:</span>
                <span className="min-w-0 truncate font-bold text-[#3e2723]">
                  {(explorerName || 'EXPLORER').toUpperCase()}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 whitespace-nowrap">CAFÉ SPOT:</span>
                <span className="min-w-0 max-w-[11rem] truncate font-bold text-[#3e2723]">
                  {cafeDisplay}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 whitespace-nowrap">GO-TO ORDER:</span>
                <span className="min-w-0 truncate">{entry.item_type || 'Coffee'}</span>
              </div>
            </div>

            <div className="my-2.5 border-t border-dashed border-[#3e2723]/30" />

            <div
              style={{ fontSize: 'clamp(8px, 2.2vw, 10px)' }}
              className="mb-1.5 flex items-center justify-between gap-2 font-bold text-[#6d4c41]"
            >
              <span className="whitespace-nowrap">NO. &nbsp;CAFÉ / TREAT</span>
              <span className="shrink-0 whitespace-nowrap">PRICE</span>
            </div>

            <div
              style={{ fontSize: 'clamp(9px, 2.5vw, 11px)' }}
              className="space-y-1.5 leading-normal"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-bold uppercase text-[#3e2723]">
                    01. {cafeDisplay}
                  </p>
                  <p
                    style={{ fontSize: 'clamp(8px, 2.2vw, 10px)' }}
                    className="whitespace-nowrap pl-4 text-[#6d4c41]"
                  >
                    {entry.item_type} • Day {dayNumber} • {'★'.repeat(entry.rating || 0)}
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap font-bold text-[#3e2723]">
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
              className="space-y-1.5 leading-normal"
            >
              <div className="flex items-center justify-between gap-2 text-[#6d4c41]">
                <span className="shrink-0 whitespace-nowrap">VISIT COUNT:</span>
                <span className="shrink-0 whitespace-nowrap font-bold text-[#3e2723]">1</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[#6d4c41]">
                <span className="shrink-0 whitespace-nowrap">BEAN RATING:</span>
                <span className="shrink-0 whitespace-nowrap font-bold text-[#3e2723]">
                  {ratingNum.toFixed(1)} / 5.0
                </span>
              </div>
              <div
                style={{ fontSize: 'clamp(11px, 3vw, 14px)' }}
                className="mt-1 flex items-center justify-between gap-2 pt-1 font-bold text-[#3e2723]"
              >
                <span className="shrink-0 whitespace-nowrap">TOTAL PAID:</span>
                <span className="shrink-0 whitespace-nowrap">
                  {hasPrice ? `₱${priceNum.toFixed(2)}` : '₱0.00'}
                </span>
              </div>
            </div>

            <div className="my-2.5 border-t border-dashed border-[#3e2723]/30" />

            <div className="pb-2 text-center">
              <p
                style={{ fontSize: 'clamp(8px, 2.2vw, 10px)' }}
                className="whitespace-nowrap uppercase tracking-widest text-[#6d4c41]"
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
                className="mt-0.5 whitespace-nowrap tracking-[0.25em] text-[#6d4c41]"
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