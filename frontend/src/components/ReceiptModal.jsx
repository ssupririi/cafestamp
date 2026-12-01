import { useMemo, useRef, useState } from 'react';
import { X, Download, Receipt, ChevronLeft, ChevronRight } from 'lucide-react';
import { toPng } from 'html-to-image';

const isIOSDevice = () =>
  typeof navigator !== 'undefined' &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

export default function ReceiptModal({ open, onClose, entries = [], explorerName = 'Explorer' }) {
  const receiptRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  const availableMonths = useMemo(() => {
    const set = new Set();
    const now = new Date();
    const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    set.add(currentKey);

    entries.forEach((e) => {
      if (e.visit_date) {
        set.add(e.visit_date.slice(0, 7));
      }
    });

    return Array.from(set).sort().reverse();
  }, [entries]);

  const [monthIndex, setMonthIndex] = useState(0);
  const selectedMonth = availableMonths[monthIndex] || availableMonths[0];

  const monthlyEntries = useMemo(() => {
    return entries
      .filter((e) => e.visit_date?.startsWith(selectedMonth))
      .sort((a, b) => a.visit_date.localeCompare(b.visit_date));
  }, [entries, selectedMonth]);

  const stats = useMemo(() => {
    const totalVisits = monthlyEntries.length;
    const totalSpent = monthlyEntries.reduce((sum, e) => sum + (Number(e.price) || 0), 0);
    const hasAnyPrice = monthlyEntries.some((e) => e.price !== null && e.price !== undefined);

    const avgRating = totalVisits
      ? (monthlyEntries.reduce((sum, e) => sum + (Number(e.rating) || 0), 0) / totalVisits).toFixed(1)
      : '0.0';

    const typeCounts = monthlyEntries.reduce((acc, e) => {
      const t = e.item_type || 'Coffee';
      acc[t] = (acc[t] || 0) + 1;
      return acc;
    }, {});
    const topTreat = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';

    const cafeCounts = monthlyEntries.reduce((acc, e) => {
      const name = e.cafes?.name || e.cafe_name || 'Unknown Café';
      acc[name] = (acc[name] || 0) + 1;
      return acc;
    }, {});
    const topCafe = Object.entries(cafeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

    return { totalVisits, totalSpent, hasAnyPrice, avgRating, topTreat, topCafe };
  }, [monthlyEntries]);

  if (!open) return null;

  const [year, month] = selectedMonth.split('-');
  const monthLabel = new Date(Number(year), Number(month) - 1, 1)
    .toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    .toUpperCase();

  const handleDownload = async () => {
    if (!receiptRef.current || downloading) return;
    setDownloading(true);
    try {
      const exportOptions = {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#fdfbf7',
      };

      if (isIOSDevice()) {
        await toPng(receiptRef.current, exportOptions).catch(() => {});
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }

      const dataUrl = await toPng(receiptRef.current, exportOptions);

      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const fileName = `cafestamp-${selectedMonth}-wrapup.png`;

      if (isIOSDevice()) {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `${monthLabel} Café Receipt`,
            files: [file],
          });
          return;
        }
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, '_blank', 'noopener,noreferrer');
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
        return;
      }

      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        console.error('Failed to generate receipt PNG:', err);
        alert('Could not export receipt PNG. Please try again.');
      }
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/65 p-4 backdrop-blur-xs">
      <div className="relative flex max-h-[92vh] w-full max-w-md flex-col items-center overflow-hidden rounded-3xl border-4 border-espresso bg-[#fdfbf7] p-5 shadow-2xl">
        <div className="mb-3 flex w-full shrink-0 items-center justify-between border-b-2 border-espresso/15 pb-3">
          <div className="flex items-center gap-2 text-espresso">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-espresso bg-sakura">
              <Receipt className="h-4 w-4 text-espresso" />
            </span>
            <span className="font-display text-lg font-bold">Monthly Café Receipt</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="rounded-full border border-espresso/30 bg-white p-1 text-espresso hover:bg-sakura"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 flex w-full max-w-xs shrink-0 items-center justify-between rounded-full border-2 border-espresso bg-white px-3 py-1.5 font-type text-xs text-espresso">
          <button
            type="button"
            disabled={monthIndex >= availableMonths.length - 1}
            onClick={() => setMonthIndex((i) => i + 1)}
            aria-label="Previous month"
            className="rounded-full p-1 hover:bg-sakura disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-bold tracking-wider">{monthLabel}</span>
          <button
            type="button"
            disabled={monthIndex <= 0}
            onClick={() => setMonthIndex((i) => i - 1)}
            aria-label="Next month"
            className="rounded-full p-1 hover:bg-sakura disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex min-h-0 w-full flex-1 justify-center overflow-y-auto px-1 py-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-espresso/30">
          <div
            ref={receiptRef}
            className="h-fit w-full max-w-xs border-2 border-espresso/20 bg-[#fdfbf7] px-6 py-7 font-type text-xs leading-normal text-espresso shadow-md"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 0%, rgba(249,225,230,0.45), transparent 70%)',
            }}
          >
            <div
              className="-mx-6 -mt-7 mb-5 h-3 w-[calc(100%+3rem)]"
              style={{
                backgroundImage:
                  'linear-gradient(135deg, #f9e1e6 50%, transparent 50%), linear-gradient(225deg, #f9e1e6 50%, transparent 50%)',
                backgroundPosition: 'top left, top left',
                backgroundSize: '12px 12px',
                backgroundRepeat: 'repeat-x',
              }}
            />

            <div className="text-center">
              <h3 className="font-display text-2xl font-bold uppercase leading-tight tracking-wider text-espresso">
                CAFESTAMP
              </h3>
              <p className="mt-0.5 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.2em] text-mocha">
                MONTHLY WRAP-UP
              </p>
              <p className="mt-1 whitespace-nowrap text-[10px] uppercase text-roast">{monthLabel}</p>
            </div>

            <div className="my-3 border-t border-dashed border-mocha/50" />

            <div className="space-y-1 text-[11px] uppercase leading-normal text-roast">
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 whitespace-nowrap">ORDER FOR:</span>
                <span className="min-w-0 truncate font-bold text-espresso">
                  {explorerName || 'EXPLORER'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 whitespace-nowrap">TOP SPOT:</span>
                <span className="min-w-0 max-w-[11rem] truncate font-bold text-espresso">
                  {stats.topCafe}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 whitespace-nowrap">GO-TO ORDER:</span>
                <span className="min-w-0 truncate">{stats.topTreat}</span>
              </div>
            </div>

            <div className="my-3 border-t border-dashed border-mocha/50" />

            <div className="mb-2 flex items-center justify-between gap-2 text-[10px] font-bold text-mocha">
              <span className="whitespace-nowrap">NO. &nbsp;CAFÉ / TREAT</span>
              <span className="shrink-0 whitespace-nowrap">PRICE</span>
            </div>

            {monthlyEntries.length === 0 ? (
              <p className="py-6 text-center text-[11px] italic text-mocha">
                No café visits stamped in {monthLabel}.
              </p>
            ) : (
              <ol className="space-y-2.5 text-[11px] leading-normal">
                {monthlyEntries.map((entry, idx) => {
                  const name = entry.cafes?.name || entry.cafe_name || 'Local Café';
                  const day = entry.visit_date ? entry.visit_date.slice(8, 10) : '--';
                  const hasPrice = entry.price !== null && entry.price !== undefined;
                  return (
                    <li key={entry.id} className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-bold uppercase text-espresso">
                          {String(idx + 1).padStart(2, '0')}. {name}
                        </p>
                        <p className="whitespace-nowrap pl-5 text-[10px] text-mocha">
                          {entry.item_type} • Day {day} • {'★'.repeat(entry.rating || 0)}
                        </p>
                      </div>
                      <span className="shrink-0 whitespace-nowrap font-bold text-roast">
                        {hasPrice ? `₱${Number(entry.price).toFixed(0)}` : '—'}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="my-3 border-t border-dashed border-mocha/50" />

            <div className="space-y-1.5 text-xs leading-normal">
              <div className="flex items-center justify-between gap-2 text-[11px] text-roast">
                <span className="shrink-0 whitespace-nowrap">ITEM COUNT (VISITS):</span>
                <span className="shrink-0 whitespace-nowrap font-bold">{stats.totalVisits}</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-roast">
                <span className="shrink-0 whitespace-nowrap">AVG BEAN RATING:</span>
                <span className="shrink-0 whitespace-nowrap font-bold">
                  {stats.avgRating} / 5.0
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 pt-1 text-sm font-bold text-espresso">
                <span className="shrink-0 whitespace-nowrap">TOTAL SPENT:</span>
                <span className="shrink-0 whitespace-nowrap">
                  {stats.hasAnyPrice ? `₱${stats.totalSpent.toFixed(2)}` : '₱0.00'}
                </span>
              </div>
            </div>

            <div className="my-4 border-t border-dashed border-mocha/50" />

            <div className="text-center">
              <p className="whitespace-nowrap text-[10px] uppercase tracking-widest text-mocha">
                CARDHOLDER COPY • KEEP STAMPING
              </p>
              <div
                className="mx-auto mt-3 h-9 w-44 opacity-85"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 2px, transparent 2px, transparent 5px, #3e2723 5px, #3e2723 6px, transparent 6px, transparent 9px, #3e2723 9px, #3e2723 12px, transparent 12px, transparent 14px)',
                }}
              />
              <p className="mt-1 whitespace-nowrap text-[9px] tracking-[0.25em] text-mocha">
                CAFESTAMP-{selectedMonth.replace('-', '')}
              </p>
            </div>

            <div
              className="-mx-6 -mb-7 mt-5 h-3 w-[calc(100%+3rem)]"
              style={{
                backgroundImage:
                  'linear-gradient(45deg, #f9e1e6 50%, transparent 50%), linear-gradient(315deg, #f9e1e6 50%, transparent 50%)',
                backgroundPosition: 'bottom left, bottom left',
                backgroundSize: '12px 12px',
                backgroundRepeat: 'repeat-x',
              }}
            />
          </div>
        </div>

        <div className="mt-4 flex w-full shrink-0 justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border-2 border-espresso bg-white px-4 py-2 font-type text-xs font-bold text-espresso hover:bg-[#f9e1e6]/50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-espresso bg-espresso px-4 py-2 font-type text-xs font-bold text-parchment hover:bg-roast disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-sakura" />
            {downloading ? 'Printing...' : 'Save Receipt PNG'}
          </button>
        </div>
      </div>
    </div>
  );
}