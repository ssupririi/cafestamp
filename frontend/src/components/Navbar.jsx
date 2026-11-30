import { useEffect, useRef, useState } from 'react';
import { BookOpen, Calendar, ChevronDown, Coffee, LogOut, MapPin, Share2, Shield, User } from 'lucide-react';

const TABS = [
  { id: 'passport', label: 'My Passport', compactLabel: 'Passport', icon: BookOpen },
  { id: 'calendar', label: 'Calendar', compactLabel: 'Calendar', icon: Calendar },
  { id: 'explore', label: 'Explore Spots', compactLabel: 'Explore', icon: MapPin },
  { id: 'share', label: 'Share Studio', compactLabel: 'Studio', icon: Share2 },
];

export default function Navbar({ view, onChange, user, explorerName, onOpenSettings, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [navWidth, setNavWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  const navRef = useRef(null);
  const mobileRef = useRef(null);
  const desktopRef = useRef(null);

  useEffect(() => {
    const updateWidth = () => {
      if (navRef.current) {
        setNavWidth(navRef.current.getBoundingClientRect().width);
      } else if (typeof window !== 'undefined') {
        setNavWidth(window.innerWidth);
      }
    };

    updateWidth();
    const observer =
      typeof ResizeObserver !== 'undefined' && navRef.current
        ? new ResizeObserver(updateWidth)
        : null;

    if (observer && navRef.current) {
      observer.observe(navRef.current);
    }
    window.addEventListener('resize', updateWidth);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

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
  const useFullLabels = navWidth >= 740;
  const showTabIcons = navWidth >= 540;
  const showSubtitle = navWidth >= 780;

  const openTab = (tab) => {
    setMenuOpen(false);
    onOpenSettings(tab);
  };

  const renderMenuDropdown = () =>
    menuOpen && (
      <div
        role="menu"
        className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border-2 border-[#3e2723] bg-[#fdfbf7] font-type text-sm text-[#3e2723] shadow-xl"
      >
        <div className="border-b border-dashed border-[#3e2723]/30 bg-[#f9e1e6]/65 px-4 py-3">
          <p className="truncate font-display font-bold text-[#3e2723]">{explorerName}</p>
          <p className="truncate text-xs text-[#6d4c41]">{user?.email}</p>
        </div>

        <div className="py-1.5">
          <button
            type="button"
            role="menuitem"
            onClick={() => openTab('profile')}
            className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-[#3e2723] transition-colors hover:bg-[#f9e1e6]/60"
          >
            <User className="h-4 w-4 text-[#6d4c41]" />
            Profile
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => openTab('account')}
            className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-[#3e2723] transition-colors hover:bg-[#f9e1e6]/60"
          >
            <Shield className="h-4 w-4 text-[#6d4c41]" />
            Account &amp; Security
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => openTab('socials')}
            className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs text-[#3e2723] transition-colors hover:bg-[#f9e1e6]/60"
          >
            <Share2 className="h-4 w-4 text-[#6d4c41]" />
            Connected Socials
          </button>
        </div>

        <div className="border-t border-dashed border-[#3e2723]/30 py-1.5">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onLogout();
            }}
            className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-bold text-[#9e3b33] transition-colors hover:bg-[#f9e1e6]/70"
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
      style={{
        gap: 'clamp(2px, 0.5vw, 6px)',
        paddingTop: 'clamp(2px, 0.35vw, 4px)',
        paddingBottom: 'clamp(2px, 0.35vw, 4px)',
        paddingLeft: 'clamp(2px, 0.35vw, 4px)',
        paddingRight: 'clamp(4px, 1vw, 10px)',
      }}
      className="flex shrink-0 items-center rounded-full border border-[#3e2723]/35 bg-white text-[#3e2723] shadow-2xs transition-colors hover:border-[#3e2723] hover:bg-[#f9e1e6]/60 focus:outline-none"
    >
      <div
        style={{
          width: 'clamp(20px, 3vw, 32px)',
          height: 'clamp(20px, 3vw, 32px)',
        }}
        className="flex items-center justify-center overflow-hidden rounded-full border border-[#3e2723]/40 bg-[#f9e1e6] text-[#3e2723]"
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt={explorerName} className="h-full w-full object-cover" />
        ) : (
          <User
            style={{
              width: 'clamp(11px, 1.5vw, 16px)',
              height: 'clamp(11px, 1.5vw, 16px)',
            }}
          />
        )}
      </div>
      <ChevronDown
        style={{
          width: 'clamp(11px, 1.5vw, 16px)',
          height: 'clamp(11px, 1.5vw, 16px)',
        }}
        className={`text-[#6d4c41] transition-transform duration-150 ${
          menuOpen ? 'rotate-180' : ''
        }`}
      />
    </button>
  );

  return (
    <header className="relative z-40 border-b-2 border-[#3e2723]/20 bg-[#fdfbf7] text-[#3e2723]">
      <nav
        ref={navRef}
        style={{
          gap: 'clamp(4px, 1.4vw, 16px)',
          paddingLeft: 'clamp(8px, 2.5vw, 24px)',
          paddingRight: 'clamp(8px, 2.5vw, 24px)',
          paddingTop: 'clamp(7px, 1.1vw, 12px)',
          paddingBottom: 'clamp(7px, 1.1vw, 12px)',
        }}
        className="mx-auto flex max-w-6xl items-center justify-between"
        aria-label="Main"
      >
        {/* Fluid Brand */}
        <div
          style={{ gap: 'clamp(4px, 0.9vw, 10px)' }}
          className="flex shrink-0 items-center"
        >
          <span
            style={{
              width: 'clamp(20px, 3vw, 32px)',
              height: 'clamp(20px, 3vw, 32px)',
            }}
            className="flex shrink-0 items-center justify-center rounded-full border border-[#3e2723] bg-[#f9e1e6] text-[#3e2723] shadow-2xs"
          >
            <Coffee
              style={{
                width: 'clamp(10px, 1.5vw, 16px)',
                height: 'clamp(10px, 1.5vw, 16px)',
              }}
            />
          </span>
          <div className="leading-none">
            <span
              style={{ fontSize: 'clamp(10px, 1.85vw, 20px)' }}
              className="block whitespace-nowrap font-display font-bold uppercase tracking-tight text-[#3e2723]"
            >
              CafeStamp
            </span>
            {showSubtitle && (
              <span className="mt-0.5 block font-type text-[9px] uppercase tracking-[0.2em] text-[#6d4c41]">
                Café Passport
              </span>
            )}
          </div>
        </div>

        {/* Fluid 4 Page Tabs */}
        <ul
          style={{ gap: 'clamp(2px, 0.8vw, 8px)' }}
          className="flex min-w-0 flex-1 items-center justify-center"
        >
          {TABS.map(({ id, label, compactLabel, icon: Icon, soon }) => {
            const isActive = view === id;
            return (
              <li key={id} className="min-w-0">
                <button
                  type="button"
                  disabled={soon}
                  onClick={() => onChange(id)}
                  aria-current={isActive ? 'page' : undefined}
                  title={soon ? 'Coming soon' : label}
                  style={{
                    fontSize: 'clamp(9px, 1.15vw, 12px)',
                    gap: 'clamp(3px, 0.65vw, 8px)',
                    paddingLeft: isActive
                      ? 'clamp(6px, 1.35vw, 14px)'
                      : 'clamp(4px, 1vw, 10px)',
                    paddingRight: isActive
                      ? 'clamp(6px, 1.35vw, 14px)'
                      : 'clamp(4px, 1vw, 10px)',
                    paddingTop: isActive
                      ? 'clamp(4px, 0.65vw, 6px)'
                      : 'clamp(4px, 0.65vw, 6px)',
                    paddingBottom: isActive
                      ? 'clamp(4px, 0.65vw, 6px)'
                      : 'clamp(4px, 0.65vw, 6px)',
                  }}
                  className={`flex items-center whitespace-nowrap font-type font-bold transition-colors ${
                    isActive
                      ? 'rounded-full border border-[#3e2723] bg-[#3e2723] text-[#fdfbf7] shadow-xs'
                      : soon
                        ? 'cursor-not-allowed text-[#6d4c41]/50'
                        : 'text-[#3e2723]/75 hover:text-[#3e2723]'
                  }`}
                >
                  {showTabIcons && (
                    <Icon
                      style={{
                        width: 'clamp(11px, 1.3vw, 14px)',
                        height: 'clamp(11px, 1.3vw, 14px)',
                      }}
                      className={`shrink-0 ${
                        isActive ? 'text-[#f9e1e6]' : 'text-[#6d4c41]'
                      }`}
                    />
                  )}
                  <span>{useFullLabels ? label : compactLabel}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Profile Dropdown */}
        <div className="relative shrink-0" ref={mobileRef}>
          <div ref={desktopRef}>
            {renderProfileButton()}
            {renderMenuDropdown()}
          </div>
        </div>
      </nav>
    </header>
  );
}