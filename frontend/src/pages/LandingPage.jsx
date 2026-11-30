import { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Stamp as StampIcon,
  Calendar,
  Share2,
  Camera,
  UserPlus,
  Compass,
  Coffee,
  ArrowRight,
  Star,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const NAV_LINKS = [
  { id: 'features', label: 'Passport Features' },
  { id: 'craft', label: 'Scrapbook & Studio' },
  { id: 'start', label: 'Start Stamping' },
];

const FEATURES = [
  {
    icon: StampIcon,
    title: 'Collectible Ink Stamps',
    desc: 'Every logged café generates a dated passport stamp with your drink category, neighborhood, and bean rating.',
    accent: 'bg-blush/50',
  },
  {
    icon: Camera,
    title: 'Stacked Polaroid Entries',
    desc: 'Upload multiple photos per visit and flip through your own mini Polaroid stack right inside your passport.',
    accent: 'bg-[#e8efe8]',
  },
  {
    icon: Calendar,
    title: 'Monthly Stamp Calendar',
    desc: 'See your café-hopping streak at a glance with stamped calendar days and instant daily tasting recaps.',
    accent: 'bg-[#f4ebe1]',
  },
  {
    icon: Share2,
    title: 'Drag & Drop Share Studio',
    desc: 'Switch between Passport Stamp, Polaroid Collage, and Café Receipt themes—complete with draggable stickers.',
    accent: 'bg-blush/50',
  },
];

const SCRAPBOOK_POLAROIDS = [
  {
    id: 'cortado',
    badge: 'STAMPED',
    highlight: '★ 5.0',
    caption: 'Swipe or tap for next memory',
    title: 'Kape & Croissant Co.',
    meta: 'Spanish Latte • ₱175',
    surfaceClass: 'bg-[#f9e1e6]/70',
    restRot: 2,
  },
  {
    id: 'matcha',
    badge: 'FAVORITE',
    highlight: '★ 4.9',
    caption: 'Sunlit corner & warm pastry',
    title: 'Matcha Atelier',
    meta: 'Iced Oat Matcha • ₱185',
    surfaceClass: 'bg-[#e8efe8]/80',
    restRot: -3,
  },
  {
    id: 'pastry',
    badge: 'WEEKEND',
    highlight: '★ 5.0',
    caption: 'Flaky almond croissant run',
    title: 'Hearth & Bean',
    meta: 'Cold Brew + Croissant • ₱220',
    surfaceClass: 'bg-[#f4ebe1]/90',
    restRot: 4,
  },
];

function useScrollReveal(options = { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.unobserve(node);
      }
    }, options);

    observer.observe(node);
    return () => observer.disconnect();
  }, [options.threshold, options.rootMargin]);

  return [ref, visible];
}

export default function LandingPage({ onOpenAuth, onContinueGuest }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [pageWidth, setPageWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  const rootRef = useRef(null);
  const dragStartXRef = useRef(null);
  const didSwipeRef = useRef(false);
  const [craftRef, craftVisible] = useScrollReveal();
  const [featuresRef, featuresVisible] = useScrollReveal();
  const [ctaRef, ctaVisible] = useScrollReveal();

  const totalCards = SCRAPBOOK_POLAROIDS.length;

  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const updateWidth = () => {
      if (rootRef.current) {
        setPageWidth(rootRef.current.getBoundingClientRect().width);
      } else if (typeof window !== 'undefined') {
        setPageWidth(window.innerWidth);
      }
    };

    updateWidth();
    const observer =
      typeof ResizeObserver !== 'undefined' && rootRef.current
        ? new ResizeObserver(updateWidth)
        : null;

    if (observer && rootRef.current) {
      observer.observe(rootRef.current);
    }
    window.addEventListener('resize', updateWidth);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const showFloatingCards = pageWidth >= 768;
  const showHeaderSubtitle = pageWidth >= 640;

  const goNextCard = () => {
    setActiveCardIndex((prev) => (prev + 1) % totalCards);
  };

  const goPrevCard = () => {
    setActiveCardIndex((prev) => (prev - 1 + totalCards) % totalCards);
  };

  const handlePointerDown = (e) => {
    dragStartXRef.current = e.clientX;
    didSwipeRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) {
      didSwipeRef.current = true;
    }
    setDragOffsetX(dx);
  };

  const finishSwipe = () => {
    if (!isDragging) return;
    const threshold = 45;
    if (dragOffsetX < -threshold) {
      goNextCard();
    } else if (dragOffsetX > threshold) {
      goPrevCard();
    }
    setIsDragging(false);
    setDragOffsetX(0);
    dragStartXRef.current = null;
    setTimeout(() => {
      didSwipeRef.current = false;
    }, 0);
  };

  const handleSignUp = () => {
    setMobileMenuOpen(false);
    onOpenAuth?.('signup');
  };

  const handleLogIn = () => {
    setMobileMenuOpen(false);
    onOpenAuth?.('login');
  };

  const handleGuest = () => {
    setMobileMenuOpen(false);
    onContinueGuest?.();
  };

  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.getElementById(sectionId);
    if (!target) return;

    const headerOffset = 84;
    const elementTop = target.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: Math.max(0, elementTop - headerOffset),
      behavior: 'smooth',
    });
  };

  return (
    <div
      ref={rootRef}
      className="min-h-screen overflow-x-hidden bg-[#fdfbf7] text-espresso selection:bg-sakura/50"
    >
      <style>{`
        @keyframes cafeFloatLeft {
          0%, 100% { transform: translateY(0px) rotate(-6deg); }
          50% { transform: translateY(-6px) rotate(-4.5deg); }
        }
        @keyframes cafeFloatRight {
          0%, 100% { transform: translateY(0px) rotate(6deg); }
          50% { transform: translateY(-7px) rotate(7.5deg); }
        }
        .cafe-float-left {
          animation: cafeFloatLeft 4.8s ease-in-out infinite;
        }
        .cafe-float-right {
          animation: cafeFloatRight 5.4s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .cafe-float-left,
          .cafe-float-right {
            animation: none;
          }
        }
      `}</style>

      {/* Sticky Scalloped Café Awning Header */}
      <header className="sticky top-0 z-40 bg-espresso text-parchment shadow-md">
        <div
          style={{
            paddingLeft: 'clamp(10px, 3vw, 32px)',
            paddingRight: 'clamp(10px, 3vw, 32px)',
            paddingTop: 'clamp(9px, 1.2vw, 16px)',
            paddingBottom: 'clamp(9px, 1.2vw, 16px)',
            gap: 'clamp(6px, 1.2vw, 16px)',
          }}
          className="mx-auto flex max-w-6xl items-center justify-between"
        >
          <a
            href="#top"
            onClick={(e) => scrollToSection(e, 'top')}
            style={{ gap: 'clamp(5px, 0.9vw, 10px)' }}
            className="flex shrink-0 items-center"
          >
            <span
              style={{
                width: 'clamp(24px, 3vw, 32px)',
                height: 'clamp(24px, 3vw, 32px)',
              }}
              className="flex shrink-0 items-center justify-center rounded-full border border-sakura/60 bg-roast text-sakura"
            >
              <Coffee
                style={{
                  width: 'clamp(12px, 1.5vw, 16px)',
                  height: 'clamp(12px, 1.5vw, 16px)',
                }}
              />
            </span>
            <div className="leading-none">
              <span
                style={{ fontSize: 'clamp(13px, 1.8vw, 20px)' }}
                className="block whitespace-nowrap font-display font-bold uppercase tracking-wider"
              >
                CAFESTAMP
              </span>
              {showHeaderSubtitle && (
                <span className="mt-0.5 block font-type text-[9px] uppercase tracking-[0.22em] text-blush/80">
                  Digital Café Passport
                </span>
              )}
            </div>
          </a>

          {/* Desktop Smooth-Scroll Nav */}
          <nav
            style={{ gap: 'clamp(14px, 2.2vw, 24px)' }}
            className="hidden items-center font-type text-xs text-blush/90 md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => scrollToSection(e, link.id)}
                className="relative whitespace-nowrap py-1 transition-colors hover:text-sakura after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-sakura after:transition-all hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Header Auth Buttons + Mobile Drawer Toggle */}
          <div
            style={{ gap: 'clamp(4px, 0.8vw, 8px)' }}
            className="flex shrink-0 items-center font-type font-bold"
          >
            <button
              type="button"
              onClick={handleLogIn}
              style={{
                fontSize: 'clamp(10px, 1.15vw, 12px)',
                paddingLeft: 'clamp(8px, 1.3vw, 14px)',
                paddingRight: 'clamp(8px, 1.3vw, 14px)',
                paddingTop: 'clamp(4px, 0.6vw, 6px)',
                paddingBottom: 'clamp(4px, 0.6vw, 6px)',
              }}
              className="whitespace-nowrap rounded-full border border-vintage/40 text-parchment transition-colors hover:border-sakura hover:text-sakura"
            >
              Log In
            </button>
            <button
              type="button"
              onClick={handleSignUp}
              style={{
                fontSize: 'clamp(10px, 1.15vw, 12px)',
                paddingLeft: 'clamp(9px, 1.5vw, 16px)',
                paddingRight: 'clamp(9px, 1.5vw, 16px)',
                paddingTop: 'clamp(4px, 0.6vw, 6px)',
                paddingBottom: 'clamp(4px, 0.6vw, 6px)',
              }}
              className="whitespace-nowrap rounded-full bg-sakura text-espresso shadow-xs transition-colors hover:bg-blush"
            >
              Sign Up
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              style={{
                padding: 'clamp(3px, 0.5vw, 6px)',
              }}
              className="ml-0.5 rounded-lg border border-vintage/30 text-parchment hover:border-sakura hover:text-sakura md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Collapsible Nav Drawer */}
        <div
          className={`overflow-hidden border-t border-roast/70 bg-espresso transition-all duration-300 ease-out md:hidden ${
            mobileMenuOpen ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0 border-t-0'
          }`}
        >
          <nav className="flex flex-col gap-1 px-4 py-3 font-type text-xs">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => scrollToSection(e, link.id)}
                className="rounded-lg px-3 py-2 text-blush transition-colors hover:bg-roast/60 hover:text-sakura"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleGuest}
              className="mt-1 flex items-center justify-center gap-1.5 rounded-lg border border-sakura/50 bg-roast/60 px-3 py-2 font-bold text-sakura"
            >
              <Compass className="h-3.5 w-3.5" /> Explore as Guest
            </button>
          </nav>
        </div>

        {/* Striped Awning Valance */}
        <div
          style={{
            height: 'clamp(14px, 1.6vw, 20px)',
            backgroundImage:
              'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 20px, #f7dce1 20px, #f7dce1 40px)',
          }}
          className="w-full"
        />
      </header>

      {/* Hero Section */}
      <section
        id="top"
        style={{
          paddingLeft: 'clamp(14px, 3.5vw, 32px)',
          paddingRight: 'clamp(14px, 3.5vw, 32px)',
          paddingTop: 'clamp(28px, 4.5vw, 56px)',
          paddingBottom: 'clamp(44px, 5.5vw, 64px)',
        }}
        className="relative overflow-hidden bg-gradient-to-b from-[#f9e1e6] via-[#fbecef] to-[#fdfbf7]"
      >
        <div className="mx-auto max-w-5xl text-center">
          {/* Postage-Stamp Tilted Ribbon */}
          <div
            className={`mb-5 inline-block transition-all duration-700 ease-out motion-reduce:transition-none ${
              entered
                ? 'opacity-100 -rotate-2 sm:-rotate-3 scale-100'
                : 'opacity-0 -rotate-6 scale-90 -translate-y-3'
            }`}
          >
            <div
              style={{
                fontSize: 'clamp(14px, 2vw, 20px)',
                paddingLeft: 'clamp(16px, 2.5vw, 24px)',
                paddingRight: 'clamp(16px, 2.5vw, 24px)',
                paddingTop: 'clamp(5px, 0.8vw, 8px)',
                paddingBottom: 'clamp(5px, 0.8vw, 8px)',
                clipPath:
                  'polygon(4% 0%, 96% 0%, 100% 18%, 97% 35%, 100% 50%, 97% 65%, 100% 82%, 96% 100%, 4% 100%, 0% 82%, 3% 65%, 0% 50%, 3% 35%, 0% 18%)',
              }}
              className="bg-espresso font-display italic font-bold tracking-wide text-parchment shadow-md"
            >
              Your Café Story, Stamped
            </div>
          </div>

          {/* Illustrated Café Storefront + Floating Polaroid & Stamp Collage */}
          <div
            style={{ maxWidth: 'clamp(320px, 72vw, 768px)' }}
            className="relative mx-auto my-3"
          >
            {/* Desktop Floating Left: Mini Tasting Receipt Card */}
            {showFloatingCards && (
              <div
                style={{
                  width: 'clamp(144px, 18vw, 184px)',
                  left: 'clamp(-24px, -2.5vw, -16px)',
                }}
                className={`absolute top-8 z-20 transition-all duration-700 delay-150 ease-out motion-reduce:transition-none ${
                  entered ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-5'
                }`}
              >
                <div
                  style={{ padding: 'clamp(9px, 1.2vw, 12px)' }}
                  className="cafe-float-left w-full rounded-lg border-2 border-espresso bg-[#fdfbf7] text-left font-type shadow-xl"
                >
                  <div className="border-b border-dashed border-mocha/40 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-espresso">
                    CAFESTAMP LOG #014
                  </div>
                  <p
                    style={{ fontSize: 'clamp(11px, 1.15vw, 12px)' }}
                    className="mt-1.5 font-display font-bold text-espresso"
                  >
                    Iced Oat Matcha
                  </p>
                  <p className="text-[10px] text-mocha">₱185 • ★★★★★</p>
                  <p className="mt-1.5 italic text-[10px] text-roast">
                    &ldquo;Creamy ceremonial matcha &amp; warm sunlit corner.&rdquo;
                  </p>
                </div>
              </div>
            )}

            {/* Centerpiece: Illustrated Café Facade */}
            <div
              style={{ maxWidth: 'clamp(300px, 46vw, 448px)' }}
              className={`mx-auto overflow-hidden rounded-t-3xl border-4 border-espresso bg-[#fdfbf7] shadow-2xl transition-all duration-700 delay-100 ease-out motion-reduce:transition-none ${
                entered ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-[0.98]'
              }`}
            >
              <div className="border-b-4 border-espresso bg-espresso px-3 py-2 text-center">
                <p
                  style={{ fontSize: 'clamp(10px, 1.1vw, 12px)' }}
                  className="font-display font-bold uppercase tracking-[0.22em] text-parchment"
                >
                  CAFÉ PASSPORT CLUB
                </p>
              </div>
              <div
                style={{
                  height: 'clamp(22px, 2.8vw, 28px)',
                  backgroundImage:
                    'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 20px, #ec9c9d 20px, #ec9c9d 40px)',
                }}
                className="w-full border-b-4 border-espresso"
              />

              {/* Café Windows & Door Illustration */}
              <div
                style={{
                  gap: 'clamp(6px, 1.1vw, 12px)',
                  padding: 'clamp(12px, 2vw, 20px)',
                }}
                className="grid grid-cols-3 bg-[#f9e1e6]/75"
              >
                <div
                  style={{ padding: 'clamp(7px, 1vw, 10px)' }}
                  className="flex flex-col items-center justify-between rounded-t-full border-2 border-espresso bg-[#fdfbf7] shadow-inner"
                >
                  <span className="mt-1.5 font-type text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-mocha">
                    POUR OVER
                  </span>
                  <Coffee
                    style={{
                      width: 'clamp(20px, 2.8vw, 28px)',
                      height: 'clamp(20px, 2.8vw, 28px)',
                    }}
                    className="my-1.5 text-roast"
                  />
                  <div className="h-1.5 sm:h-2 w-full rounded-full bg-espresso/20" />
                </div>

                <div
                  style={{ padding: 'clamp(7px, 1vw, 10px)' }}
                  className="flex flex-col items-center justify-between rounded-t-xl border-2 border-espresso bg-espresso text-parchment"
                >
                  <span className="mt-1 rounded-full border border-sakura/60 px-1.5 py-0.5 font-type text-[7px] sm:text-[8px] uppercase tracking-widest text-sakura">
                    OPEN
                  </span>
                  <div className="my-1.5 flex gap-1 sm:gap-1.5">
                    <div
                      style={{
                        width: 'clamp(14px, 2vw, 20px)',
                        height: 'clamp(36px, 4.8vw, 48px)',
                      }}
                      className="rounded-xs border border-parchment/40 bg-roast/80"
                    />
                    <div
                      style={{
                        width: 'clamp(14px, 2vw, 20px)',
                        height: 'clamp(36px, 4.8vw, 48px)',
                      }}
                      className="rounded-xs border border-parchment/40 bg-roast/80"
                    />
                  </div>
                  <span className="font-type text-[7px] sm:text-[8px] tracking-wider text-blush">
                    EST. 2026
                  </span>
                </div>

                <div
                  style={{ padding: 'clamp(7px, 1vw, 10px)' }}
                  className="flex flex-col items-center justify-between rounded-t-full border-2 border-espresso bg-[#fdfbf7] shadow-inner"
                >
                  <span className="mt-1.5 font-type text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-mocha">
                    PASTRIES
                  </span>
                  <Sparkles
                    style={{
                      width: 'clamp(20px, 2.8vw, 28px)',
                      height: 'clamp(20px, 2.8vw, 28px)',
                    }}
                    className="my-1.5 text-sakura"
                  />
                  <div className="h-1.5 sm:h-2 w-full rounded-full bg-espresso/20" />
                </div>
              </div>
            </div>

            {/* Desktop Floating Right: Stacked Polaroid Card */}
            {showFloatingCards && (
              <div
                style={{
                  width: 'clamp(144px, 18vw, 184px)',
                  right: 'clamp(-24px, -2.5vw, -16px)',
                }}
                className={`absolute bottom-2 z-20 transition-all duration-700 delay-200 ease-out motion-reduce:transition-none ${
                  entered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-5'
                }`}
              >
                <div
                  style={{
                    paddingTop: 'clamp(8px, 1.1vw, 10px)',
                    paddingLeft: 'clamp(8px, 1.1vw, 10px)',
                    paddingRight: 'clamp(8px, 1.1vw, 10px)',
                    paddingBottom: 'clamp(12px, 1.6vw, 16px)',
                  }}
                  className="cafe-float-right w-full rounded-sm border-2 border-espresso/40 bg-[#fdfbf7] text-left shadow-xl"
                >
                  <div className="flex aspect-square w-full flex-col items-center justify-center border border-espresso/20 bg-[#f9e1e6]/80 text-espresso">
                    <Camera
                      style={{
                        width: 'clamp(24px, 3vw, 32px)',
                        height: 'clamp(24px, 3vw, 32px)',
                      }}
                      className="text-roast"
                    />
                    <span className="mt-1 font-type text-[10px] font-bold text-mocha">
                      3 Photos Stacked
                    </span>
                  </div>
                  <p
                    style={{ fontSize: 'clamp(11px, 1.15vw, 12px)' }}
                    className="mt-2 truncate font-display font-bold text-espresso"
                  >
                    Sunday Cortado
                  </p>
                  <p className="font-type text-[10px] text-mocha">Dec 1, 2026</p>
                </div>
              </div>
            )}

            {/* Mobile-only Compact Collage Strip */}
            {!showFloatingCards && (
              <div
                className={`mx-auto mt-4 grid max-w-sm grid-cols-2 gap-2.5 transition-all duration-700 delay-200 ease-out motion-reduce:transition-none ${
                  entered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                <div className="-rotate-1 rounded-lg border-2 border-espresso bg-[#fdfbf7] p-2.5 text-left font-type shadow-md">
                  <div className="border-b border-dashed border-mocha/40 pb-1 text-[9px] font-bold uppercase text-espresso">
                    LOG #014
                  </div>
                  <p className="mt-1 truncate font-display text-xs font-bold text-espresso">
                    Iced Oat Matcha
                  </p>
                  <p className="text-[10px] text-mocha">₱185 • ★★★★★</p>
                </div>

                <div className="rotate-1 rounded-lg border-2 border-espresso/30 bg-[#fdfbf7] p-2.5 text-left shadow-md">
                  <div className="flex items-center gap-1.5 rounded bg-[#f9e1e6]/80 px-1.5 py-1 text-roast">
                    <Camera className="h-4 w-4 shrink-0" />
                    <span className="font-type text-[10px] font-bold text-mocha">
                      3 Photos Stacked
                    </span>
                  </div>
                  <p className="mt-1 truncate font-display text-xs font-bold text-espresso">
                    Sunday Cortado
                  </p>
                  <p className="font-type text-[10px] text-mocha">Dec 1, 2026</p>
                </div>
              </div>
            )}
          </div>

          {/* Editorial Quote & Description */}
          <div
            className={`transition-all duration-700 delay-200 ease-out motion-reduce:transition-none ${
              entered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <h1
              style={{
                fontSize: 'clamp(22px, 3.6vw, 36px)',
                marginTop: 'clamp(22px, 3.2vw, 32px)',
              }}
              className="mx-auto max-w-2xl font-display italic font-bold leading-snug text-espresso"
            >
              &ldquo;Every café visit begins with a ritual — collect yours one stamp at a time.&rdquo;
            </h1>

            <p
              style={{ fontSize: 'clamp(12px, 1.3vw, 14px)' }}
              className="mx-auto mt-3 max-w-xl font-type leading-relaxed text-roast sm:mt-4"
            >
              CafeStamp turns every coffee run, matcha date, and pastry discovery into a tactile digital passport. Stack Polaroid memories, track your monthly visits on a stamp calendar, and design shareable story cards.
            </p>
          </div>

          {/* Primary CTAs */}
          <div
            style={{
              gap: 'clamp(10px, 1.4vw, 12px)',
              marginTop: 'clamp(22px, 3vw, 32px)',
            }}
            className={`flex flex-col items-center justify-center sm:flex-row transition-all duration-700 delay-300 ease-out motion-reduce:transition-none ${
              entered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <button
              type="button"
              onClick={handleSignUp}
              style={{
                fontSize: 'clamp(12px, 1.3vw, 14px)',
                paddingLeft: 'clamp(20px, 2.8vw, 28px)',
                paddingRight: 'clamp(20px, 2.8vw, 28px)',
                paddingTop: 'clamp(10px, 1.2vw, 12px)',
                paddingBottom: 'clamp(10px, 1.2vw, 12px)',
              }}
              className="flex w-full max-w-xs shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-espresso bg-espresso font-type font-bold text-parchment shadow-md transition-colors hover:bg-roast sm:w-auto sm:max-w-none"
            >
              <UserPlus className="h-4 w-4 text-sakura" />
              Create Free Passport
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleGuest}
              style={{
                fontSize: 'clamp(12px, 1.3vw, 14px)',
                paddingLeft: 'clamp(20px, 2.8vw, 28px)',
                paddingRight: 'clamp(20px, 2.8vw, 28px)',
                paddingTop: 'clamp(10px, 1.2vw, 12px)',
                paddingBottom: 'clamp(10px, 1.2vw, 12px)',
              }}
              className="flex w-full max-w-xs shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-espresso bg-white/90 font-type font-bold text-espresso shadow-xs transition-colors hover:bg-blush/50 sm:w-auto sm:max-w-none"
            >
              <Compass className="h-4 w-4 text-roast" />
              Explore as Guest
            </button>
          </div>

          <p
            className={`mx-auto mt-3 max-w-md font-type text-[11px] text-mocha transition-opacity duration-700 delay-300 motion-reduce:transition-none ${
              entered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            Guest mode lets you try out stamping &amp; Share Studio right away—sign up anytime to sync your passport across devices.
          </p>
        </div>
      </section>

      {/* Repeating Ribbon Strip */}
      <div className="overflow-hidden border-y-2 border-espresso bg-espresso py-2 text-parchment">
        <div
          style={{ fontSize: 'clamp(11px, 1.3vw, 14px)' }}
          className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 font-display italic tracking-wide text-blush sm:gap-x-6"
        >
          <span>Stamp Your Visits</span>
          <span className="text-sakura">✦</span>
          <span>Stack Multi-Photo Polaroids</span>
          <span className="text-sakura">✦</span>
          <span>Track Your Bean Ratings</span>
          <span className="text-sakura">✦</span>
          <span>Design Custom Share Cards</span>
        </div>
      </div>

      {/* Scalloped Transition Strip */}
      <div
        style={{
          height: 'clamp(12px, 1.5vw, 16px)',
          backgroundImage:
            'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 20px, #f7dce1 20px, #f7dce1 40px)',
        }}
        className="w-full"
      />

      {/* Split Editorial Section (Scroll Reveal) */}
      <section
        id="craft"
        ref={craftRef}
        style={{
          paddingLeft: 'clamp(14px, 3.5vw, 32px)',
          paddingRight: 'clamp(14px, 3.5vw, 32px)',
          paddingTop: 'clamp(36px, 4.5vw, 56px)',
          paddingBottom: 'clamp(36px, 4.5vw, 56px)',
        }}
        className="mx-auto max-w-6xl scroll-mt-24"
      >
        <div
          className={`grid overflow-hidden rounded-3xl border-4 border-espresso shadow-xl lg:grid-cols-2 transition-all duration-700 ease-out motion-reduce:transition-none ${
            craftVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div
            style={{ padding: 'clamp(22px, 4vw, 40px)' }}
            className="flex flex-col justify-between bg-espresso text-parchment"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sakura/50 bg-roast/70 px-3 py-1 font-type text-[11px] text-sakura">
                <Sparkles className="h-3 w-3" /> SCRAPBOOK + SHARE STUDIO
              </span>

              <h2
                style={{ fontSize: 'clamp(22px, 3.5vw, 36px)' }}
                className="mt-4 font-display italic font-bold text-parchment"
              >
                Made for Slow Mornings &amp; Café Hopping
              </h2>

              <p
                style={{ fontSize: 'clamp(12px, 1.3vw, 14px)' }}
                className="mt-3 font-type leading-relaxed text-blush/90 sm:mt-4"
              >
                Forget buried camera rolls and forgotten drink orders. Every entry in CafeStamp earns a custom ink stamp, pairs with a swipeable stack of Polaroid photos, and transforms into a 9:16 story or square post with drag-and-drop café stickers.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:items-center sm:gap-3">
              <button
                type="button"
                onClick={handleSignUp}
                className="shrink-0 whitespace-nowrap rounded-full bg-sakura px-5 py-2.5 text-center font-type text-xs font-bold text-espresso transition-colors hover:bg-blush"
              >
                Start Your Collection
              </button>
              <button
                type="button"
                onClick={handleGuest}
                className="shrink-0 whitespace-nowrap rounded-full border border-parchment/40 px-5 py-2.5 text-center font-type text-xs font-bold text-parchment transition-colors hover:border-sakura hover:text-sakura"
              >
                Try Guest Mode
              </button>
            </div>
          </div>

          <div
            style={{ padding: 'clamp(24px, 3.5vw, 36px)' }}
            className="flex flex-col items-center justify-center bg-[#f9e1e6]/40"
          >
            {/* 3-Card Swipeable Polaroid Stack */}
            <div
              style={{ maxWidth: 'clamp(220px, 30vw, 310px)' }}
              className="relative w-full touch-pan-y select-none"
            >
              <div className="relative aspect-[3/3.65] w-full">
                {SCRAPBOOK_POLAROIDS.map((card, idx) => {
                  const depth = (idx - activeCardIndex + totalCards) % totalCards;
                  const isTop = depth === 0;
                  const backOffsetX = depth === 1 ? -10 : depth === 2 ? 10 : 0;
                  const backOffsetY = depth === 1 ? 8 : depth === 2 ? 16 : 0;
                  const backRot = depth === 1 ? -5 : depth === 2 ? 5 : card.restRot;
                  const zIndex = totalCards - depth;

                  const topTransform = `translate3d(${dragOffsetX}px, 0px, 0) rotate(${
                    card.restRot + dragOffsetX * 0.04
                  }deg)`;
                  const backTransform = `translate3d(${backOffsetX}px, ${backOffsetY}px, 0) rotate(${backRot}deg) scale(${
                    1 - depth * 0.03
                  })`;

                  return (
                    <div
                      key={card.id}
                      role={isTop ? 'button' : undefined}
                      tabIndex={isTop ? 0 : -1}
                      aria-label={
                        isTop
                          ? `${card.title}, card ${idx + 1} of ${totalCards}. Swipe or click to flip.`
                          : undefined
                      }
                      onPointerDown={isTop ? handlePointerDown : undefined}
                      onPointerMove={isTop ? handlePointerMove : undefined}
                      onPointerUp={isTop ? finishSwipe : undefined}
                      onPointerCancel={isTop ? finishSwipe : undefined}
                      onClick={
                        isTop
                          ? () => {
                              if (!didSwipeRef.current) goNextCard();
                            }
                          : undefined
                      }
                      onKeyDown={
                        isTop
                          ? (e) => {
                              if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                goNextCard();
                              } else if (e.key === 'ArrowLeft') {
                                e.preventDefault();
                                goPrevCard();
                              }
                            }
                          : undefined
                      }
                      style={{
                        zIndex,
                        transform: isTop ? topTransform : backTransform,
                        transition: isDragging
                          ? 'none'
                          : 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease',
                        opacity: depth === 2 ? 0.92 : 1,
                      }}
                      className={`absolute inset-0 flex flex-col justify-between rounded-xl border-2 border-espresso/35 bg-[#fdfbf7] p-3 pb-3.5 shadow-xl ${
                        isTop ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                      }`}
                    >
                      <div
                        className={`flex aspect-square w-full flex-col items-center justify-center rounded-lg border border-espresso/20 ${card.surfaceClass} p-4 text-center`}
                      >
                        <div
                          style={{
                            width: 'clamp(64px, 7.5vw, 80px)',
                            height: 'clamp(64px, 7.5vw, 80px)',
                          }}
                          className="flex items-center justify-center rounded-full border-4 border-dashed border-espresso/80 bg-[#fdfbf7] text-espresso shadow-xs"
                        >
                          <div className="text-center leading-tight">
                            <span className="block font-type text-[8px] sm:text-[9px] font-bold uppercase tracking-widest">
                              {card.badge}
                            </span>
                            <span
                              style={{ fontSize: 'clamp(15px, 1.8vw, 18px)' }}
                              className="font-display font-bold"
                            >
                              {card.highlight}
                            </span>
                          </div>
                        </div>
                        <p className="mt-3 font-type text-[11px] sm:text-xs font-bold text-espresso">
                          {card.caption}
                        </p>
                      </div>

                      <div className="mt-2.5 flex items-baseline justify-between gap-2">
                        <div className="min-w-0">
                          <p
                            style={{ fontSize: 'clamp(12px, 1.35vw, 14px)' }}
                            className="truncate font-display font-bold text-espresso"
                          >
                            {card.title}
                          </p>
                          <p className="truncate font-type text-[10px] sm:text-[11px] text-mocha">
                            {card.meta}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full border border-espresso/30 bg-[#f9e1e6] px-2 py-0.5 font-type text-[10px] font-bold text-espresso">
                          {idx + 1}/{totalCards}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Stack Controls */}
              <div className="mt-6 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={goPrevCard}
                  aria-label="Previous polaroid card"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-espresso/40 bg-white text-espresso transition-colors hover:bg-blush/60"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <div className="flex items-center gap-1.5">
                  {SCRAPBOOK_POLAROIDS.map((card, idx) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setActiveCardIndex(idx)}
                      aria-label={`Show polaroid ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeCardIndex
                          ? 'w-5 bg-espresso'
                          : 'w-2 bg-espresso/30 hover:bg-espresso/55'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={goNextCard}
                  aria-label="Next polaroid card"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-espresso/40 bg-white text-espresso transition-colors hover:bg-blush/60"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Features Grid (Staggered Scroll Reveal) */}
      <section
        id="features"
        ref={featuresRef}
        style={{
          paddingLeft: 'clamp(14px, 3.5vw, 32px)',
          paddingRight: 'clamp(14px, 3.5vw, 32px)',
          paddingBottom: 'clamp(44px, 5.5vw, 64px)',
        }}
        className="mx-auto max-w-6xl scroll-mt-24"
      >
        <div
          className={`mb-7 text-center sm:mb-8 transition-all duration-700 ease-out motion-reduce:transition-none ${
            featuresVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
          }`}
        >
          <p className="font-type text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-mocha">
            WHAT&apos;S INSIDE YOUR PASSPORT
          </p>
          <h2
            style={{ fontSize: 'clamp(22px, 3vw, 30px)' }}
            className="mt-1 font-display font-bold text-espresso"
          >
            Everything You Need to Log Every Sip
          </h2>
        </div>

        <div
          style={{ gap: 'clamp(14px, 1.8vw, 20px)' }}
          className="grid sm:grid-cols-2 lg:grid-cols-4"
        >
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                style={{
                  transitionDelay: featuresVisible ? `${idx * 110}ms` : '0ms',
                  padding: 'clamp(16px, 2vw, 20px)',
                }}
                className={`flex flex-col justify-between rounded-2xl border-2 border-espresso bg-white shadow-md transition-all duration-700 ease-out hover:-translate-y-1 motion-reduce:transition-none ${
                  featuresVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                }`}
              >
                <div>
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border border-espresso ${feat.accent} text-espresso`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-espresso">
                    {feat.title}
                  </h3>
                  <p className="mt-2 font-type text-xs leading-relaxed text-roast">
                    {feat.desc}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-1 font-type text-[11px] font-bold text-mocha">
                  <Star className="h-3.5 w-3.5 fill-sakura text-espresso" /> Included in Passport
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Sign Up / Guest CTA Banner (Scroll Reveal) */}
      <section
        id="start"
        ref={ctaRef}
        style={{
          paddingLeft: 'clamp(14px, 3.5vw, 32px)',
          paddingRight: 'clamp(14px, 3.5vw, 32px)',
          paddingBottom: 'clamp(44px, 5.5vw, 64px)',
        }}
        className="scroll-mt-24"
      >
        <div
          style={{ padding: 'clamp(22px, 4vw, 40px)' }}
          className={`mx-auto max-w-4xl rounded-3xl border-4 border-espresso bg-[#f9e1e6] text-center shadow-xl transition-all duration-700 ease-out motion-reduce:transition-none ${
            ctaVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-[0.98]'
          }`}
        >
          <h2
            style={{ fontSize: 'clamp(22px, 3vw, 30px)' }}
            className="font-display font-bold text-espresso"
          >
            Ready to Stamp Your First Café?
          </h2>
          <p
            style={{ fontSize: 'clamp(12px, 1.3vw, 14px)' }}
            className="mx-auto mt-2 max-w-lg font-type text-roast"
          >
            Create an account to save your stamps, photos, and custom cards permanently—or jump straight in as a guest to test the experience.
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleSignUp}
              style={{
                fontSize: 'clamp(12px, 1.3vw, 14px)',
                paddingLeft: 'clamp(20px, 2.8vw, 28px)',
                paddingRight: 'clamp(20px, 2.8vw, 28px)',
                paddingTop: 'clamp(10px, 1.2vw, 12px)',
                paddingBottom: 'clamp(10px, 1.2vw, 12px)',
              }}
              className="w-full max-w-xs shrink-0 whitespace-nowrap rounded-full border-2 border-espresso bg-espresso font-type font-bold text-parchment transition-colors hover:bg-roast sm:w-auto sm:max-w-none"
            >
              Sign Up for Free
            </button>
            <button
              type="button"
              onClick={handleLogIn}
              style={{
                fontSize: 'clamp(12px, 1.3vw, 14px)',
                paddingLeft: 'clamp(18px, 2.4vw, 24px)',
                paddingRight: 'clamp(18px, 2.4vw, 24px)',
                paddingTop: 'clamp(10px, 1.2vw, 12px)',
                paddingBottom: 'clamp(10px, 1.2vw, 12px)',
              }}
              className="w-full max-w-xs shrink-0 whitespace-nowrap rounded-full border-2 border-espresso bg-white font-type font-bold text-espresso transition-colors hover:bg-blush/40 sm:w-auto sm:max-w-none"
            >
              I Already Have an Account
            </button>
            <button
              type="button"
              onClick={handleGuest}
              style={{
                fontSize: 'clamp(12px, 1.3vw, 14px)',
                paddingLeft: 'clamp(18px, 2.4vw, 24px)',
                paddingRight: 'clamp(18px, 2.4vw, 24px)',
                paddingTop: 'clamp(10px, 1.2vw, 12px)',
                paddingBottom: 'clamp(10px, 1.2vw, 12px)',
              }}
              className="w-full max-w-xs shrink-0 whitespace-nowrap rounded-full border-2 border-dashed border-espresso bg-transparent font-type font-bold text-espresso transition-colors hover:bg-white/60 sm:w-auto sm:max-w-none"
            >
              Continue as Guest
            </button>
          </div>
        </div>
      </section>

      {/* Footer with Scalloped Awning Trim */}
      <footer className="bg-espresso text-parchment">
        <div
          style={{
            height: 'clamp(12px, 1.5vw, 16px)',
            backgroundImage:
              'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 20px, #f7dce1 20px, #f7dce1 40px)',
          }}
          className="w-full"
        />
        <div
          style={{
            paddingLeft: 'clamp(14px, 3.5vw, 32px)',
            paddingRight: 'clamp(14px, 3.5vw, 32px)',
            paddingTop: 'clamp(18px, 2.4vw, 24px)',
            paddingBottom: 'clamp(18px, 2.4vw, 24px)',
          }}
          className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-center font-type text-xs text-blush/80 sm:flex-row sm:text-left"
        >
          <span className="font-display font-bold tracking-wider text-parchment">
            CAFESTAMP
          </span>
          <span>Brewed for coffee lovers &amp; digital scrapbookers • 2026</span>
        </div>
      </footer>
    </div>
  );
}