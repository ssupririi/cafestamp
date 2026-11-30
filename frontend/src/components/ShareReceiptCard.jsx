import { formatDate } from '../constants';

export default function ShareReceiptCard({
  entry,
  explorerName = 'Explorer',
  cafeDisplay = 'Local Café',
}) {
  if (!entry) return null;

  const visitDate = entry.visit_date || '';
  const dayNumber = visitDate ? visitDate.slice(8, 10) : '--';
  const hasPrice = entry.price !== null && entry.price !== undefined;
  const priceNum = Number(entry.price) || 0;
  const ratingNum = Number(entry.rating) || 5;

  return (
    <div
      className="flex h-full flex-col justify-between bg-[#fdfbf7] font-type text-[11px] text-[#3e2723] sm:text-xs"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 0%, rgba(249,225,230,0.45), transparent 70%)',
      }}
    >
      <div
        className="h-3 w-full shrink-0"
        style={{
          backgroundImage:
            'linear-gradient(135deg, #f9e1e6 50%, transparent 50%), linear-gradient(225deg, #f9e1e6 50%, transparent 50%)',
          backgroundPosition: 'top left, top left',
          backgroundSize: '12px 12px',
          backgroundRepeat: 'repeat-x',
        }}
      />

      <div className="px-4 py-2 sm:px-6 sm:py-3">
        <div className="text-center">
          <h3 className="font-display text-xl font-bold uppercase tracking-wider text-[#3e2723] sm:text-2xl">
            CAFESTAMP
          </h3>
          <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#6d4c41] sm:text-[10px]">
            VISIT WRAP-UP
          </p>
          <p className="mt-1 text-[9px] uppercase text-[#6d4c41] sm:text-[10px]">
            {formatDate(visitDate)}
          </p>
        </div>

        <div className="my-2.5 border-t border-dashed border-[#3e2723]/30" />

        <div className="space-y-0.5 text-[10px] uppercase text-[#6d4c41] sm:text-[11px]">
          <div className="flex justify-between">
            <span>ORDER FOR:</span>
            <span className="font-bold text-[#3e2723]">
              {(explorerName || 'EXPLORER').toUpperCase()}
            </span>
          </div>
          <div className="flex justify-between">
            <span>CAFÉ SPOT:</span>
            <span className="max-w-[10rem] truncate font-bold text-[#3e2723] sm:max-w-[11rem]">
              {cafeDisplay}
            </span>
          </div>
          <div className="flex justify-between">
            <span>GO-TO ORDER:</span>
            <span>{entry.item_type || 'Coffee'}</span>
          </div>
        </div>

        <div className="my-2.5 border-t border-dashed border-[#3e2723]/30" />

        <div className="mb-1.5 flex justify-between text-[9px] font-bold text-[#6d4c41] sm:text-[10px]">
          <span>NO. &nbsp;CAFÉ / TREAT</span>
          <span>PRICE</span>
        </div>

        <div className="space-y-1 text-[10px] sm:text-[11px]">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-bold uppercase text-[#3e2723]">
                01. {cafeDisplay}
              </p>
              <p className="pl-4 text-[9px] text-[#6d4c41] sm:pl-5 sm:text-[10px]">
                {entry.item_type} • Day {dayNumber} • {'★'.repeat(entry.rating || 0)}
              </p>
            </div>
            <span className="shrink-0 font-bold text-[#3e2723]">
              {hasPrice ? `₱${priceNum.toFixed(0)}` : '—'}
            </span>
          </div>
          {entry.tasting_notes && (
            <p className="pl-4 text-[9px] italic text-[#6d4c41] sm:pl-5 sm:text-[10px]">
              Notes: &ldquo;{entry.tasting_notes}&rdquo;
            </p>
          )}
        </div>
      </div>

      <div className="px-4 pt-1 sm:px-6">
        <div className="my-2 border-t border-dashed border-[#3e2723]/30" />

        <div className="space-y-1 text-[11px] sm:text-xs">
          <div className="flex justify-between text-[10px] text-[#6d4c41] sm:text-[11px]">
            <span>VISIT COUNT:</span>
            <span className="font-bold text-[#3e2723]">1</span>
          </div>
          <div className="flex justify-between text-[10px] text-[#6d4c41] sm:text-[11px]">
            <span>BEAN RATING:</span>
            <span className="font-bold text-[#3e2723]">{ratingNum.toFixed(1)} / 5.0</span>
          </div>
          <div className="mt-1 flex justify-between pt-1 text-xs font-bold text-[#3e2723] sm:text-sm">
            <span>TOTAL PAID:</span>
            <span>{hasPrice ? `₱${priceNum.toFixed(2)}` : '₱0.00'}</span>
          </div>
        </div>

        <div className="my-2.5 border-t border-dashed border-[#3e2723]/30" />

        <div className="pb-2 text-center">
          <p className="text-[9px] uppercase tracking-widest text-[#6d4c41] sm:text-[10px]">
            CARDHOLDER COPY • KEEP STAMPING
          </p>
          <div
            className="mx-auto mt-2 h-7 w-36 opacity-85 sm:h-8 sm:w-40"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 2px, transparent 2px, transparent 5px, #3e2723 5px, #3e2723 6px, transparent 6px, transparent 9px, #3e2723 9px, #3e2723 12px, transparent 12px, transparent 14px)',
            }}
          />
          <p className="mt-0.5 text-[8px] tracking-[0.25em] text-[#6d4c41] sm:text-[9px]">
            CAFESTAMP-{visitDate ? visitDate.replace(/-/g, '') : '2026'}
          </p>
        </div>
      </div>

      <div
        className="h-3 w-full shrink-0"
        style={{
          backgroundImage:
            'linear-gradient(45deg, #f9e1e6 50%, transparent 50%), linear-gradient(315deg, #f9e1e6 50%, transparent 50%)',
          backgroundPosition: 'bottom left, bottom left',
          backgroundSize: '12px 12px',
          backgroundRepeat: 'repeat-x',
        }}
      />
    </div>
  );
}