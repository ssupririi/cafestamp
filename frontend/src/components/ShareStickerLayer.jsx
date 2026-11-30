import { useRef, useEffect } from 'react';
import { X } from 'lucide-react';

export function StickerArtwork({ kind, className = 'h-10 w-10' }) {
  switch (kind) {
    case 'latte':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M14 24H46V38C46 46.8366 38.8366 54 30 54C21.1634 54 14 46.8366 14 38V24Z" fill="#fdfbf7" stroke="#3e2723" strokeWidth="3" />
          <path d="M46 28H51C54.3137 28 57 30.6863 57 34C57 37.3137 54.3137 40 51 40H46" stroke="#3e2723" strokeWidth="3" strokeLinecap="round" />
          <path d="M16.5 29H43.5V37.5C43.5 44.9558 37.4558 51 30 51C22.5442 51 16.5 44.9558 16.5 37.5V29Z" fill="#c89d7c" />
          <path d="M23 16C21.5 13.5 24.5 11 23 8.5" stroke="#5d4037" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M32 16C30.5 13.5 33.5 11 32 8.5" stroke="#5d4037" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'croissant':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M12 37C12 29 19 24 27 26L32 28L37 26C45 24 52 29 52 37C52 43 46 46 39 44L32 41L25 44C18 46 12 43 12 37Z" fill="#d4a373" stroke="#3e2723" strokeWidth="3" strokeLinejoin="round" />
          <path d="M22 26.5C21 31 22 38 25 43.5" stroke="#3e2723" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M42 26.5C43 31 42 38 39 43.5" stroke="#3e2723" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M32 28V41" stroke="#3e2723" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'cake':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M14 34L44 20L50 32L14 46V34Z" fill="#f9e1e6" stroke="#3e2723" strokeWidth="3" strokeLinejoin="round" />
          <path d="M14 46L50 32V44L14 54V46Z" fill="#fdfbf7" stroke="#3e2723" strokeWidth="3" strokeLinejoin="round" />
          <path d="M19 32C22 36 26 35 28 31C30 35 34 36 37 31C39 34 43 33 45 29" stroke="#5d4037" strokeWidth="3" strokeLinecap="round" />
          <circle cx="38" cy="18" r="4" fill="#f7dce1" stroke="#3e2723" strokeWidth="2.5" />
        </svg>
      );
    case 'bean':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="32" rx="14" ry="20" transform="rotate(-24 32 32)" fill="#5d4037" stroke="#3e2723" strokeWidth="3" />
          <path d="M23 17C29 24 27 36 41 47" stroke="#3e2723" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 52C32 52 12 39.5 12 24.5C12 18.2 17 13.5 23 13.5C27.2 13.5 30.5 15.8 32 19C33.5 15.8 36.8 13.5 41 13.5C47 13.5 52 18.2 52 24.5C52 39.5 32 52 32 52Z" fill="#f9e1e6" stroke="#3e2723" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 10L38.3 23.2L52.8 25.2L42.3 35.4L44.8 49.8L32 42.9L19.2 49.8L21.7 35.4L11.2 25.2L25.7 23.2L32 10Z" fill="#d4a373" stroke="#3e2723" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 9C32 23 36 27 50 27C36 27 32 31 32 45C32 31 28 27 14 27C28 27 32 23 32 9Z" fill="#f9e1e6" stroke="#3e2723" strokeWidth="3" strokeLinejoin="round" />
          <path d="M47 41C47 46 49 48 54 48C49 48 47 50 47 55C47 50 45 48 40 48C45 48 47 46 47 41Z" fill="#fdfbf7" stroke="#3e2723" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'ribbon':
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M24 32L13 22L16 32L12 42L24 32Z" fill="#f7dce1" stroke="#3e2723" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M40 32L51 22L48 32L52 42L40 32Z" fill="#f7dce1" stroke="#3e2723" strokeWidth="2.8" strokeLinejoin="round" />
          <ellipse cx="26" cy="32" rx="8" ry="6" transform="rotate(-18 26 32)" fill="#f9e1e6" stroke="#3e2723" strokeWidth="2.8" />
          <ellipse cx="38" cy="32" rx="8" ry="6" transform="rotate(18 38 32)" fill="#f9e1e6" stroke="#3e2723" strokeWidth="2.8" />
          <rect x="28" y="27" width="8" height="10" rx="3" fill="#fdfbf7" stroke="#3e2723" strokeWidth="2.8" />
        </svg>
      );
  }
}

export default function ShareStickerLayer({ stickers = [], setStickers }) {
  const dragState = useRef(null);

  const startStickerDrag = (e, sticker) => {
    e.stopPropagation();
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (typeof clientX !== 'number' || typeof clientY !== 'number') return;

    dragState.current = {
      id: sticker.id,
      startX: clientX,
      startY: clientY,
      origX: sticker.x,
      origY: sticker.y,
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
      const { id, origX, origY } = dragState.current;

      setStickers((prev) =>
        prev.map((s) => (s.id === id ? { ...s, x: origX + dx, y: origY + dy } : s))
      );
    };

    const handleUp = () => {
      dragState.current = null;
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
  }, [setStickers]);

  const handleRemove = (e, stickerId) => {
    e.stopPropagation();
    setStickers((prev) => prev.filter((s) => s.id !== stickerId));
  };

  return (
    <>
      {stickers.map((sticker) => (
        <div
          key={sticker.id}
          onPointerDown={(e) => startStickerDrag(e, sticker)}
          style={{
            transform: `translate3d(${sticker.x}px, ${sticker.y}px, 0) rotate(${sticker.rot}deg)`,
            zIndex: 40,
          }}
          className="group absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-grab select-none touch-none drop-shadow-md active:cursor-grabbing"
        >
          <StickerArtwork kind={sticker.kind} className="h-11 w-11 sm:h-12 sm:w-12" />
          <button
            type="button"
            onClick={(e) => handleRemove(e, sticker.id)}
            aria-label="Remove sticker"
            className="absolute -right-2 -top-2 hidden h-4 w-4 items-center justify-center rounded-full bg-[#3e2723] text-[#fdfbf7] shadow-xs group-hover:flex"
          >
            <X className="h-2.5 w-2.5" />
          </button>
        </div>
      ))}
    </>
  );
}