import { useEffect, useRef, useState } from 'react';
import { BookOpen, Calendar, ChevronDown, Coffee, LogOut, MapPin, Share2, Shield, User } from 'lucide-react';

const TABS = [
  { id: 'passport', label: 'My Passport', icon: BookOpen },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'explore', label: 'Explore Spots', icon: MapPin },
  { id: 'share', label: 'Share Studio', icon: Share2 },
];

export default function Navbar({ view, onChange, user, explorerName, onOpenSettings, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileRef = useRef(null);
  const desktopRef = useRef(null);

  // Close dropdown when clicking or tapping anywhere outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      const insideMobile = mobileRef.current && mobileRef.current.contains(e.target);
      const insideDesktop = desktopRef.current && desktopRef.current.contains(e.target);
      if (!insideMobile && !insideDesktop) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const avatarUrl = user?.user_metadata?.avatar_url;

  const openTab = (tab) => {
    setMenuOpen(false);
    onOpenSettings(tab);
  };

  const renderMenuDropdown = () =>
    menuOpen && (
      <div
        role="menu"
        className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border-2 border-espresso bg-[#fdfbf7] font-type text-sm text-espresso shadow-xl"
      >
        {/* User Summary Header */}
        <div className="border-b border-vintage bg-mist/60 px-4 py-3">
          <p className="truncate font-display font-bold text-espresso">{explorerName}</p>
          <p className="truncate text-xs text-mocha">{user?.email}</p>
        </div>

        <div className="py-1.5">
          <button
            type="button"
            role="menuitem"
            onClick={() => openTab('profile')}
            className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-roast transition-colors hover:bg-blush/40 hover:text-espresso"
          >
            <User className="h-4 w-4 text-mocha" />
            Profile
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => openTab('account')}
            className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-roast transition-colors hover:bg-blush/40 hover:text-espresso"
          >
            <Shield className="h-4 w-4 text-mocha" />
            Account & Security
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => openTab('socials')}
            className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-roast transition-colors hover:bg-blush/40 hover:text-espresso"
          >
            <Share2 className="h-4 w-4 text-mocha" />
            Connected Socials
          </button>
        </div>

        <div className="border-t border-vintage py-1.5">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onLogout();
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-bold text-[#b5655f] transition-colors hover:bg-blush/50"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </div>
    );

  const renderProfileButton = () => (
    <button
      type="button"
      onClick={() => setMenuOpen((prev) => !prev)}
      aria-expanded={menuOpen}
      aria-haspopup="menu"
      aria-label="User menu"
      className="flex items-center gap-1.5 rounded-full p-1 pr-2 transition-colors hover:bg-roast/70 focus:outline-none"
    >
      <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-vintage bg-mist text-roast">
        {avatarUrl ? (
          <img src={avatarUrl} alt={explorerName} className="h-full w-full object-cover" />
        ) : (
          <User className="h-4 w-4" />
        )}
      </div>
      <ChevronDown
        className={`h-4 w-4 text-vintage transition-transform duration-150 ${menuOpen ? 'rotate-180' : ''}`}
      />
    </button>
  );

  return (
    <header className="relative z-40 bg-espresso text-parchment">
      <nav
        className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between"
        aria-label="Main"
      >
        {/* Top Row on Mobile / Left Group on Desktop */}
        <div className="flex items-center justify-between gap-4 lg:justify-start lg:gap-6">
          <div className="flex items-center gap-2 pr-2">
            <Coffee className="h-6 w-6 text-sakura" />
            <span className="font-display text-xl font-bold tracking-wide">CafeStamp</span>
          </div>

          {/* Desktop Navigation Tabs */}
          <ul className="hidden flex-wrap gap-1 lg:flex">
            {TABS.map(({ id, label, icon: Icon, soon }) => {
              const isActive = view === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    disabled={soon}
                    onClick={() => onChange(id)}
                    aria-current={isActive ? 'page' : undefined}
                    title={soon ? 'Coming soon' : undefined}
                    className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? 'bg-roast font-bold text-blush ring-1 ring-sakura/60'
                        : soon
                          ? 'cursor-not-allowed text-latte/80'
                          : 'font-medium text-vintage hover:bg-roast/60 hover:text-blush'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? 'text-sakura' : ''}`} />
                    <span>{label}</span>
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-sakura" />}
                    {soon && <span className="rounded bg-roast px-1.5 py-0.5 text-[10px] text-gold">soon</span>}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Mobile Profile Dropdown (upper right, aligned with CafeStamp) */}
          <div className="relative lg:hidden" ref={mobileRef}>
            {renderProfileButton()}
            {renderMenuDropdown()}
          </div>
        </div>

        {/* Mobile Navigation Tabs */}
        <ul className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap lg:hidden">
          {TABS.map(({ id, label, icon: Icon, soon }) => {
            const isActive = view === id;
            return (
              <li key={id} className="sm:flex-1">
                <button
                  type="button"
                  disabled={soon}
                  onClick={() => onChange(id)}
                  aria-current={isActive ? 'page' : undefined}
                  title={soon ? 'Coming soon' : undefined}
                  className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs transition-colors ${
                    isActive
                      ? 'bg-roast font-bold text-blush ring-1 ring-sakura shadow-xs'
                      : soon
                        ? 'cursor-not-allowed text-latte/80'
                        : 'bg-roast/30 font-medium text-vintage hover:bg-roast/60 hover:text-blush'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-sakura' : ''}`} />
                  <span className="truncate">{label}</span>
                  {isActive && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sakura" />}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Desktop Profile Dropdown */}
        <div className="relative hidden lg:block" ref={desktopRef}>
          {renderProfileButton()}
          {renderMenuDropdown()}
        </div>
      </nav>
    </header>
  );
}
