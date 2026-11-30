import { useState } from 'react';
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
} from 'lucide-react';

const NAV_LINKS = [
  { id: 'features', label: 'Passport Features' },
  { id: 'craft', label: 'Scrapbook & Studio' },
  { id: 'start', label: 'Start Stamping' },
];

export default function LandingPage({ onOpenAuth, onContinueGuest }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    <div className="min-h-screen overflow-x-hidden bg-[#fdfbf7] text-espresso selection:bg-sakura/50">
      {/* Sticky Scalloped Café Awning Header */}
      <header className="sticky top-0 z-40 bg-espresso text-parchment shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:px-8 sm:py-4">
          <a
            href="#top"
            onClick={(e) => scrollToSection(e, 'top')}
            className="flex shrink-0 items-center gap-1.5 sm:gap-2"
          >
            <span className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full border border-sakura/60 bg-roast text-sakura">
              <Coffee className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <div className="leading-none">
              <span className="block font-display text-sm sm:text-xl font-bold tracking-wider sm:tracking-widest uppercase whitespace-nowrap">
                CAFESTAMP
              </span>
              <span className="hidden sm:block font-type text-[9px] tracking-[0.22em] text-blush/80 uppercase">
                Digital Café Passport
              </span>
            </div>
          </a>

          {/* Desktop Smooth-Scroll Nav */}
          <nav className="hidden items-center gap-6 font-type text-xs text-blush/90 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => scrollToSection(e, link.id)}
                className="relative py-1 hover:text-sakura transition-colors after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-sakura after:transition-all hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Header Auth Buttons + Mobile Drawer Toggle */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2 font-type text-[11px] sm:text-xs">
            <button
              type="button"
              onClick={handleLogIn}
              className="whitespace-nowrap rounded-full border border-vintage/40 px-2.5 py-1 sm:px-3.5 sm:py-1.5 font-bold text-parchment hover:border-sakura hover:text-sakura transition-colors"
            >
              Log In
            </button>
            <button
              type="button"
              onClick={handleSignUp}
              className="whitespace-nowrap rounded-full bg-sakura px-2.5 py-1 sm:px-4 sm:py-1.5 font-bold text-espresso hover:bg-blush transition-colors shadow-xs"
            >
              Sign Up
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="ml-0.5 rounded-lg border border-vintage/30 p-1 sm:p-1.5 text-parchment hover:border-sakura hover:text-sakura md:hidden"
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
                className="rounded-lg px-3 py-2 text-blush hover:bg-roast/60 hover:text-sakura transition-colors"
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
          className="h-4 sm:h-5 w-full"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 20px, #f7dce1 20px, #f7dce1 40px)',
          }}
        />
      </header>

      {/* Hero Section */}
      <section
        id="top"
        className="relative overflow-hidden bg-gradient-to-b from-[#f9e1e6] via-[#fbecef] to-[#fdfbf7] px-4 pb-12 pt-8 sm:px-8 sm:pb-16 sm:pt-14"
      >
        <div className="mx-auto max-w-5xl text-center">
          {/* Postage-Stamp Tilted Ribbon */}
          <div className="mb-5 inline-block -rotate-2 sm:-rotate-3">
            <div
              className="bg-espresso px-5 py-1.5 sm:px-6 sm:py-2 font-display text-base sm:text-xl italic font-bold tracking-wide text-parchment shadow-md"
              style={{
                clipPath:
                  'polygon(4% 0%, 96% 0%, 100% 18%, 97% 35%, 100% 50%, 97% 65%, 100% 82%, 96% 100%, 4% 100%, 0% 82%, 3% 65%, 0% 50%, 3% 35%, 0% 18%)',
              }}
            >
              Your Café Story, Stamped
            </div>
          </div>

          {/* Illustrated Café Storefront + Floating Polaroid & Stamp Collage */}
          <div className="relative mx-auto my-3 max-w-3xl">
            {/* Desktop Floating Left: Mini Tasting Receipt Card */}
            <div className="hidden md:block absolute -left-2 lg:-left-4 top-8 z-20 w-44 -rotate-6 rounded-lg border-2 border-espresso bg-[#fdfbf7] p-3 text-left font-type shadow-xl">
              <div className="border-b border-dashed border-mocha/40 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-espresso">
                CAFESTAMP LOG #014
              </div>
              <p className="mt-1.5 font-display text-xs font-bold text-espresso">
                Iced Oat Matcha
              </p>
              <p className="text-[10px] text-mocha">₱185 • ★★★★★</p>
              <p className="mt-1.5 italic text-[10px] text-roast">
                &ldquo;Creamy ceremonial matcha &amp; warm sunlit corner.&rdquo;
              </p>
            </div>

            {/* Centerpiece: Illustrated Café Facade */}
            <div className="mx-auto max-w-sm sm:max-w-md rounded-t-3xl border-4 border-espresso bg-[#fdfbf7] shadow-2xl overflow-hidden">
              <div className="border-b-4 border-espresso bg-espresso px-3 py-2 text-center">
                <p className="font-display text-[11px] sm:text-xs font-bold tracking-[0.22em] text-parchment uppercase">
                  CAFÉ PASSPORT CLUB
                </p>
              </div>
              <div
                className="h-6 sm:h-7 w-full border-b-4 border-espresso"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 20px, #ec9c9d 20px, #ec9c9d 40px)',
                }}
              />

              {/* Café Windows & Door Illustration */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 bg-[#f5ebe0] p-3.5 sm:p-5">
                <div className="flex flex-col items-center justify-between rounded-t-full border-2 border-espresso bg-white p-2 sm:p-2.5 shadow-inner">
                  <span className="mt-1.5 font-type text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-mocha">
                    POUR OVER
                  </span>
                  <Coffee className="my-1.5 h-6 w-6 sm:h-7 sm:w-7 text-roast" />
                  <div className="h-1.5 sm:h-2 w-full rounded-full bg-[#688e68]/40" />
                </div>

                <div className="flex flex-col items-center justify-between rounded-t-xl border-2 border-espresso bg-espresso p-2 sm:p-2.5 text-parchment">
                  <span className="mt-1 rounded-full border border-sakura/60 px-1.5 py-0.5 font-type text-[7px] sm:text-[8px] tracking-widest text-sakura uppercase">
                    OPEN
                  </span>
                  <div className="my-1.5 flex gap-1 sm:gap-1.5">
                    <div className="h-10 w-4 sm:h-12 sm:w-5 rounded-xs border border-parchment/40 bg-roast/80" />
                    <div className="h-10 w-4 sm:h-12 sm:w-5 rounded-xs border border-parchment/40 bg-roast/80" />
                  </div>
                  <span className="font-type text-[7px] sm:text-[8px] tracking-wider text-blush">
                    EST. 2026
                  </span>
                </div>

                <div className="flex flex-col items-center justify-between rounded-t-full border-2 border-espresso bg-white p-2 sm:p-2.5 shadow-inner">
                  <span className="mt-1.5 font-type text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-mocha">
                    PASTRIES
                  </span>
                  <Sparkles className="my-1.5 h-6 w-6 sm:h-7 sm:w-7 text-sakura" />
                  <div className="h-1.5 sm:h-2 w-full rounded-full bg-[#688e68]/40" />
                </div>
              </div>
            </div>

            {/* Desktop Floating Right: Stacked Polaroid Card */}
            <div className="hidden md:block absolute -right-2 lg:-right-4 bottom-2 z-20 w-44 rotate-6 border-2 border-espresso/30 bg-white p-2.5 pb-4 text-left shadow-xl">
              <div className="flex aspect-square w-full flex-col items-center justify-center bg-[#f6ece3] text-espresso">
                <Camera className="h-8 w-8 text-roast" />
                <span className="mt-1 font-type text-[10px] font-bold text-mocha">
                  3 Photos Stacked
                </span>
              </div>
              <p className="mt-2 truncate font-display text-xs font-bold text-espresso">
                Sunday Cortado
              </p>
              <p className="font-type text-[10px] text-mocha">Dec 1, 2026</p>
            </div>

            {/* Mobile-only Compact Collage Strip */}
            <div className="mx-auto mt-4 grid max-w-sm grid-cols-2 gap-2.5 md:hidden">
              <div className="-rotate-1 rounded-lg border-2 border-espresso bg-[#fdfbf7] p-2.5 text-left font-type shadow-md">
                <div className="border-b border-dashed border-mocha/40 pb-1 text-[9px] font-bold uppercase text-espresso">
                  LOG #014
                </div>
                <p className="mt-1 truncate font-display text-xs font-bold text-espresso">
                  Iced Oat Matcha
                </p>
                <p className="text-[10px] text-mocha">₱185 • ★★★★★</p>
              </div>

              <div className="rotate-1 rounded-lg border-2 border-espresso/30 bg-white p-2.5 text-left shadow-md">
                <div className="flex items-center gap-1.5 text-roast">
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
          </div>

          {/* Editorial Quote & Description */}
          <h1 className="mx-auto mt-6 sm:mt-8 max-w-2xl font-display text-2xl sm:text-4xl italic font-bold leading-snug text-espresso">
            &ldquo;Every café visit begins with a ritual — collect yours one stamp at a time.&rdquo;
          </h1>

          <p className="mx-auto mt-3 sm:mt-4 max-w-xl font-type text-xs sm:text-sm leading-relaxed text-roast">
            CafeStamp turns every coffee run, matcha date, and pastry discovery into a tactile digital passport. Stack Polaroid memories, track your monthly visits on a stamp calendar, and design shareable story cards.
          </p>

          {/* Primary CTAs */}
          <div className="mt-6 sm:mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleSignUp}
              className="flex w-full max-w-xs sm:w-auto sm:max-w-none shrink-0 whitespace-nowrap items-center justify-center gap-2 rounded-full border-2 border-espresso bg-espresso px-7 py-3 font-type text-xs sm:text-sm font-bold text-parchment shadow-md hover:bg-roast transition-colors"
            >
              <UserPlus className="h-4 w-4 text-sakura" />
              Create Free Passport
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleGuest}
              className="flex w-full max-w-xs sm:w-auto sm:max-w-none shrink-0 whitespace-nowrap items-center justify-center gap-2 rounded-full border-2 border-espresso bg-white/90 px-7 py-3 font-type text-xs sm:text-sm font-bold text-espresso shadow-xs hover:bg-blush/50 transition-colors"
            >
              <Compass className="h-4 w-4 text-roast" />
              Explore as Guest
            </button>
          </div>

          <p className="mx-auto mt-3 max-w-md font-type text-[11px] text-mocha">
            Guest mode lets you try out stamping &amp; Share Studio right away—sign up anytime to sync your passport across devices.
          </p>
        </div>
      </section>

      {/* Repeating Ribbon Strip */}
      <div className="border-y-2 border-espresso bg-espresso py-2 text-parchment overflow-hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-1 px-4 font-display italic text-[11px] sm:text-sm tracking-wide text-blush">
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
        className="h-4 w-full"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 20px, #f7dce1 20px, #f7dce1 40px)',
        }}
      />

      {/* Split Editorial Section */}
      <section id="craft" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10 sm:px-8 sm:py-14">
        <div className="grid overflow-hidden rounded-3xl border-4 border-espresso shadow-xl lg:grid-cols-2">
          <div className="flex flex-col justify-between bg-espresso p-6 text-parchment sm:p-10">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sakura/50 bg-roast/70 px-3 py-1 font-type text-[11px] text-sakura">
                <Sparkles className="h-3 w-3" /> SCRAPBOOK + SHARE STUDIO
              </span>

              <h2 className="mt-4 font-display text-2xl sm:text-4xl italic font-bold text-parchment">
                Made for Slow Mornings &amp; Café Hopping
              </h2>

              <p className="mt-3 sm:mt-4 font-type text-xs sm:text-sm leading-relaxed text-blush/90">
                Forget buried camera rolls and forgotten drink orders. Every entry in CafeStamp earns a custom ink stamp, pairs with a swipeable stack of Polaroid photos, and transforms into a 9:16 story or square post with drag-and-drop café stickers.
              </p>
            </div>

            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={handleSignUp}
                className="shrink-0 whitespace-nowrap rounded-full bg-sakura px-5 py-2.5 text-center font-type text-xs font-bold text-espresso hover:bg-blush transition-colors"
              >
                Start Your Collection
              </button>
              <button
                type="button"
                onClick={handleGuest}
                className="shrink-0 whitespace-nowrap rounded-full border border-parchment/40 px-5 py-2.5 text-center font-type text-xs font-bold text-parchment hover:border-sakura hover:text-sakura transition-colors"
              >
                Try Guest Mode
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center bg-[#f6ece3] p-8 sm:p-10">
            <div className="relative w-full max-w-[250px] sm:max-w-xs">
              <div className="absolute -left-2.5 top-2.5 w-full -rotate-6 border-2 border-espresso/20 bg-white p-3 pb-10 shadow-md">
                <div className="aspect-square w-full bg-[#e9dccf]" />
              </div>

              <div className="relative rotate-2 border-2 border-espresso/30 bg-white p-3 pb-4 shadow-xl">
                <div className="flex aspect-square w-full flex-col items-center justify-center bg-gradient-to-br from-[#f8e4e8] to-[#efe3d6] p-4 text-center">
                  <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border-4 border-dashed border-espresso/80 bg-white/80 text-espresso shadow-xs">
                    <div className="text-center leading-tight">
                      <span className="block font-type text-[8px] sm:text-[9px] font-bold uppercase tracking-widest">
                        STAMPED
                      </span>
                      <span className="font-display text-base sm:text-lg font-bold">★ 5.0</span>
                    </div>
                  </div>
                  <p className="mt-3 font-type text-[11px] sm:text-xs font-bold text-espresso">
                    Tap or swipe to flip photos
                  </p>
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <p className="font-display text-xs sm:text-sm font-bold text-espresso">
                      Kape &amp; Croissant Co.
                    </p>
                    <p className="font-type text-[10px] sm:text-[11px] text-mocha">
                      Spanish Latte • ₱175
                    </p>
                  </div>
                  <span className="font-type text-[11px] font-bold text-mocha">1/3</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Features Grid */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-12 sm:px-8 sm:pb-16">
        <div className="mb-7 sm:mb-8 text-center">
          <p className="font-type text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-mocha">
            WHAT&apos;S INSIDE YOUR PASSPORT
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-espresso">
            Everything You Need to Log Every Sip
          </h2>
        </div>

        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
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
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="flex flex-col justify-between rounded-2xl border-2 border-espresso bg-white p-5 shadow-md transition-transform hover:-translate-y-0.5"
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

      {/* Bottom Sign Up / Guest CTA Banner */}
      <section id="start" className="scroll-mt-24 px-4 pb-12 sm:px-8 sm:pb-16">
        <div className="mx-auto max-w-4xl rounded-3xl border-4 border-espresso bg-[#f9e1e6] p-6 text-center shadow-xl sm:p-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-espresso">
            Ready to Stamp Your First Café?
          </h2>
          <p className="mx-auto mt-2 max-w-lg font-type text-xs sm:text-sm text-roast">
            Create an account to save your stamps, photos, and custom cards permanently—or jump straight in as a guest to test the experience.
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleSignUp}
              className="w-full max-w-xs sm:w-auto sm:max-w-none shrink-0 whitespace-nowrap rounded-full border-2 border-espresso bg-espresso px-7 py-3 font-type text-xs sm:text-sm font-bold text-parchment hover:bg-roast transition-colors"
            >
              Sign Up for Free
            </button>
            <button
              type="button"
              onClick={handleLogIn}
              className="w-full max-w-xs sm:w-auto sm:max-w-none shrink-0 whitespace-nowrap rounded-full border-2 border-espresso bg-white px-6 py-3 font-type text-xs sm:text-sm font-bold text-espresso hover:bg-blush/40 transition-colors"
            >
              I Already Have an Account
            </button>
            <button
              type="button"
              onClick={handleGuest}
              className="w-full max-w-xs sm:w-auto sm:max-w-none shrink-0 whitespace-nowrap rounded-full border-2 border-dashed border-espresso bg-transparent px-6 py-3 font-type text-xs sm:text-sm font-bold text-espresso hover:bg-white/60 transition-colors"
            >
              Continue as Guest
            </button>
          </div>
        </div>
      </section>

      {/* Footer with Scalloped Awning Trim */}
      <footer className="bg-espresso text-parchment">
        <div
          className="h-4 w-full"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 20px, #f7dce1 20px, #f7dce1 40px)',
          }}
        />
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-center font-type text-xs text-blush/80 sm:flex-row sm:px-8 sm:text-left">
          <span className="font-display font-bold tracking-wider text-parchment">
            CAFESTAMP
          </span>
          <span>Brewed for coffee lovers &amp; digital scrapbookers • 2026</span>
        </div>
      </footer>
    </div>
  );
}