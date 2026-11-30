import { Heart, Sparkles } from 'lucide-react';
import { formatDate } from '../constants';
import Stamp from './Stamp';

export default function ShareStampCard({
  entry,
  template = 'story',
  activeSocial = 'Explorer',
  cafeDisplay = 'Local Café',
  neighborhood = 'Cavite',
}) {
  if (!entry) return null;

  return (
    <div className="relative flex h-full flex-col justify-between bg-[#fdfbf7] p-4 sm:p-6">
      <div className="relative z-10 flex items-center justify-between border-b border-[#3e2723]/25 pb-2.5 font-type text-[10px] font-bold text-[#6d4c41] sm:text-xs">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#3e2723]/40 bg-[#f9e1e6] px-2.5 py-0.5 text-[9px] uppercase tracking-[0.16em] text-[#3e2723] sm:text-[10px]">
          <Sparkles className="h-2.5 w-2.5" /> Stamp Card
        </span>
        <span className="max-w-[8rem] truncate text-[#3e2723]">@{activeSocial}</span>
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-2 py-3 text-center">
        <div className="flex items-center justify-center">
          <Stamp entry={entry} size={template === 'story' ? 124 : 100} animate={false} />
        </div>

        <div className="mt-3 w-full max-w-[260px] rounded-xl border border-[#3e2723]/30 bg-white/90 px-3.5 py-2.5 shadow-2xs">
          <span className="inline-block rounded-full border border-[#3e2723]/35 bg-[#f9e1e6] px-2 py-0.5 font-type text-[9px] font-bold uppercase tracking-wider text-[#3e2723]">
            {entry.item_type || 'Coffee'}
          </span>
          <h3 className="mt-1 font-display text-lg font-bold leading-tight text-[#3e2723] sm:text-2xl">
            {cafeDisplay}
          </h3>
          <p className="mt-0.5 font-type text-[11px] text-[#6d4c41] sm:text-xs">
            {neighborhood}
          </p>
        </div>

        <div className="mt-2 rounded-full border border-[#3e2723]/30 bg-white px-3 py-0.5 font-mono text-xs text-[#3e2723] sm:text-sm">
          {'★'.repeat(entry.rating || 5)}
        </div>

        {entry.tasting_notes && (
          <blockquote className="mt-2.5 max-w-[265px] rounded-xl border border-[#3e2723]/25 bg-white/85 px-3.5 py-2 font-type text-[11px] italic text-[#3e2723] sm:text-xs">
            &ldquo;{entry.tasting_notes}&rdquo;
          </blockquote>
        )}
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-[#3e2723]/25 pt-2.5 font-type text-[10px] font-bold text-[#6d4c41] sm:text-[11px]">
        <span>{formatDate(entry.visit_date)}</span>
        <span className="text-[#3e2723]">#CafeStampJourney</span>
      </div>
    </div>
  );
}