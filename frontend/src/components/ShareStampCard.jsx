import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { formatDate } from '../constants';
import Stamp from './Stamp';

export default function ShareStampCard({
  entry,
  template = 'story',
  activeSocial = 'Explorer',
  cafeDisplay = 'Local Café',
  neighborhood = 'Cavite',
}) {
  const cardRef = useRef(null);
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

  if (!entry) return null;

  const isSquare = template === 'square';
  const stampSize = Math.round(
    isSquare
      ? Math.min(72, Math.max(46, cardWidth * 0.2))
      : Math.min(112, Math.max(58, cardWidth * 0.3))
  );

  return (
    <div
      ref={cardRef}
      style={{
        padding: isSquare
          ? 'clamp(10px, 3vw, 15px)'
          : 'clamp(12px, 4.2vw, 20px)',
        borderRadius: '14px',
      }}
      className="relative flex h-full flex-col justify-between bg-[#fdfbf7]"
    >
      {/* Top Header */}
      <div
        style={{
          paddingBottom: isSquare ? '5px' : 'clamp(6px, 1.8vw, 10px)',
          fontSize: isSquare
            ? 'clamp(8px, 2.1vw, 10px)'
            : 'clamp(8.5px, 2.4vw, 11px)',
        }}
        className="relative z-10 flex shrink-0 items-center justify-between border-b border-[#3e2723]/25 font-type font-bold text-[#6d4c41]"
      >
        <span
          style={{
            fontSize: isSquare ? '7.5px' : 'clamp(8px, 2.1vw, 9.5px)',
            borderRadius: '9999px',
          }}
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#3e2723]/40 bg-[#f9e1e6] px-2 py-0.5 uppercase tracking-[0.14em] text-[#3e2723]"
        >
          <Sparkles className="h-2.5 w-2.5" /> Stamp Card
        </span>
        <span className="max-w-[8rem] truncate whitespace-nowrap text-[#3e2723]">
          @{activeSocial}
        </span>
      </div>

      {/* Single-Column Center Stack */}
      <div
        style={{
          paddingTop: isSquare ? '4px' : 'clamp(4px, 1.5vw, 10px)',
          paddingBottom: isSquare ? '4px' : 'clamp(4px, 1.5vw, 10px)',
          gap: isSquare ? '4px' : 'clamp(6px, 1.8vw, 10px)',
        }}
        className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center px-1 text-center"
      >
        <div className="flex shrink-0 items-center justify-center">
          <Stamp entry={entry} size={stampSize} animate={false} />
        </div>

        <div
          style={{
            paddingLeft: isSquare ? '10px' : 'clamp(8px, 2.6vw, 12px)',
            paddingRight: isSquare ? '10px' : 'clamp(8px, 2.6vw, 12px)',
            paddingTop: isSquare ? '5px' : 'clamp(5px, 1.5vw, 8px)',
            paddingBottom: isSquare ? '5px' : 'clamp(5px, 1.5vw, 8px)',
            borderRadius: '12px',
          }}
          className="w-full max-w-[265px] rounded-xl border border-[#3e2723]/30 bg-white/90"
        >
          <span
            style={{
              fontSize: isSquare ? '7px' : 'clamp(7.5px, 2vw, 9px)',
              borderRadius: '9999px',
            }}
            className="inline-block whitespace-nowrap rounded-full border border-[#3e2723]/35 bg-[#f9e1e6] px-2 py-0.5 font-type font-bold uppercase tracking-wider text-[#3e2723]"
          >
            {entry.item_type || 'Coffee'}
          </span>
          <h3
            style={{
              fontSize: isSquare
                ? 'clamp(14px, 4.4vw, 19px)'
                : 'clamp(13px, 4.2vw, 18px)',
            }}
            className="mt-0.5 truncate font-display font-bold leading-tight text-[#3e2723]"
          >
            {cafeDisplay}
          </h3>
          <p
            style={{ fontSize: isSquare ? '7.5px' : 'clamp(8.5px, 2.3vw, 10.5px)' }}
            className="truncate font-type text-[#6d4c41]"
          >
            {neighborhood}
          </p>
        </div>

        <div
          style={{
            fontSize: isSquare ? '9px' : 'clamp(9.5px, 2.5vw, 12px)',
            borderRadius: '9999px',
          }}
          className="whitespace-nowrap rounded-full border border-[#3e2723]/30 bg-white px-2.5 py-0.5 font-mono text-[#3e2723]"
        >
          {'★'.repeat(entry.rating || 5)}
        </div>

        {entry.tasting_notes && (
          <blockquote
            style={{
              paddingLeft: isSquare ? '9px' : 'clamp(8px, 2.6vw, 12px)',
              paddingRight: isSquare ? '9px' : 'clamp(8px, 2.6vw, 12px)',
              paddingTop: isSquare ? '4px' : 'clamp(4px, 1.3vw, 7px)',
              paddingBottom: isSquare ? '4px' : 'clamp(4px, 1.3vw, 7px)',
              fontSize: isSquare ? '8px' : 'clamp(8.5px, 2.4vw, 10.5px)',
              borderRadius: '12px',
            }}
            className="line-clamp-2 max-w-[265px] rounded-xl border border-[#3e2723]/25 bg-white/85 font-type italic leading-snug text-[#3e2723]"
          >
            &ldquo;{entry.tasting_notes}&rdquo;
          </blockquote>
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          paddingTop: isSquare ? '5px' : 'clamp(6px, 1.8vw, 10px)',
          fontSize: isSquare ? '7.5px' : 'clamp(8px, 2.2vw, 10px)',
        }}
        className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-t border-[#3e2723]/25 font-type font-bold text-[#6d4c41]"
      >
        <span className="shrink-0 whitespace-nowrap">{formatDate(entry.visit_date)}</span>
        <span className="shrink-0 whitespace-nowrap text-[#3e2723]">#CafeStampJourney</span>
      </div>
    </div>
  );
}