import { useCallback, useEffect, useState } from 'react';
import { X, Coffee, Compass, Sparkles } from 'lucide-react';
import Navbar from './components/Navbar';
import Passport from './pages/Passport';
import CalendarView from './components/CalendarView';
import NewEntryModal from './components/NewEntryModal';
import AccountSettingsModal from './components/AccountSettingsModal';
import AuthPage from './pages/AuthPage';
import LandingPage from './pages/LandingPage';
import ShareStudio from './pages/ShareStudio';
import Explore from './pages/Explore';
import { supabase } from './services/supabase';
import { createEntry, deleteEntry, updateEntry, errorMessage, getEntries } from './services/api';
import {
  createInitialGuestEntries,
  addGuestEntry,
  updateGuestEntry,
  removeGuestEntry,
} from './services/guestMode';

export default function App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);
  const [authMode, setAuthMode] = useState(null); // null | 'login' | 'signup'
  const [view, setView] = useState('passport');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState(null);
  const [explorerName, setExplorerName] = useState('Café Explorer');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user?.user_metadata?.explorer_name) {
        setExplorerName(session.user.user_metadata.explorer_name);
      }
      if (session) {
        setIsGuest(false);
        setAuthMode(null);
      }
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user?.user_metadata?.explorer_name) {
        setExplorerName(session.user.user_metadata.explorer_name);
      }
      if (session) {
        setIsGuest(false);
        setAuthMode(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!authMode) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setAuthMode(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authMode]);

  const load = useCallback(async () => {
    if (isGuest && !session) {
      setLoading(false);
      setError('');
      setEntries((prev) => (prev.length ? prev : createInitialGuestEntries()));
      return;
    }
    if (!session) return;

    setLoading(true);
    try {
      setError('');
      setEntries(await getEntries());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [session, isGuest]);

  useEffect(() => {
    if (session || isGuest) load();
  }, [session, isGuest, load]);

  const rename = async (name) => {
    setExplorerName(name);
    if (isGuest && !session) return;
    await supabase.auth.updateUser({
      data: { explorer_name: name },
    });
  };

  const handleLogout = async () => {
    if (isGuest && !session) {
      setIsGuest(false);
      setAuthMode(null);
      setEntries([]);
      setView('passport');
      return;
    }
    await supabase.auth.signOut();
    setEntries([]);
    setAuthMode(null);
    setView('passport');
  };

  const handleCreate = async (payload) => {
    if (isGuest && !session) {
      setEntries((prev) => addGuestEntry(prev, payload));
      return;
    }

    await createEntry(payload);
    await load();
  };

  const handleUpdate = async (id, payload) => {
    if (isGuest && !session) {
      setEntries((prev) => updateGuestEntry(prev, id, payload));
      return;
    }

    await updateEntry(id, payload);
    await load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this stamp and its notes?')) return;
    if (isGuest && !session) {
      setEntries((prev) => removeGuestEntry(prev, id));
      return;
    }
    try {
      await deleteEntry(id);
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-[#fdfbf7] px-4 py-8 text-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#3e2723] bg-[#f9e1e6] text-[#3e2723] shadow-xs">
          <Coffee className="h-5 w-5 animate-pulse" />
        </div>
        <p className="mt-3 max-w-xs font-type text-xs font-bold uppercase tracking-widest text-[#6d4c41]">
          Checking passport credentials…
        </p>
      </div>
    );
  }

  if (!session && !isGuest) {
    return (
      <>
        <LandingPage
          onOpenAuth={(mode) => setAuthMode(mode || 'signup')}
          onContinueGuest={() => {
            setExplorerName('Guest Explorer');
            setEntries(createInitialGuestEntries());
            setIsGuest(true);
          }}
        />

        {authMode && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={authMode === 'login' ? 'Log in to CafeStamp' : 'Sign up for CafeStamp'}
            onClick={() => setAuthMode(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#3e2723]/65 p-4 backdrop-blur-xs"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-3xl border-4 border-[#3e2723] bg-[#fdfbf7] shadow-2xl"
            >
              <div className="bg-[#3e2723] text-[#fdfbf7]">
                <div className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#f9e1e6]/60 bg-[#5d4037] text-[#f9e1e6]">
                      <Coffee className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-display text-sm font-bold tracking-widest uppercase">
                      CAFESTAMP
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAuthMode(null)}
                    aria-label="Close authentication modal"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[#fdfbf7]/30 text-[#fdfbf7] hover:border-[#f9e1e6] hover:text-[#f9e1e6] transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div
                  className="h-3 w-full"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 16px, #f7dce1 16px, #f7dce1 32px)',
                  }}
                />
              </div>

              <div className="max-h-[80vh] overflow-y-auto">
                <AuthPage initialMode={authMode} isModal />
                <div className="bg-[#fdfbf7] px-6 pb-5 text-center font-type text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode(null);
                      setExplorerName('Guest Explorer');
                      setEntries(createInitialGuestEntries());
                      setIsGuest(true);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[#3e2723] bg-white px-4 py-2 font-bold text-[#3e2723] hover:bg-[#f9e1e6] transition-colors"
                  >
                    <Compass className="h-3.5 w-3.5 text-[#5d4037]" />
                    Continue as Guest Instead
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  const activeUser = session?.user || {
    id: 'guest',
    email: 'guest@cafestamp.app',
    user_metadata: { explorer_name: explorerName },
  };

    // Temporary iOS diagnostic overlay — remove once fixed
  if (typeof window !== 'undefined') {
    const showIOSError = (label, detail) => {
      let box = document.getElementById('ios-debug-box');
      if (!box) {
        box = document.createElement('div');
        box.id = 'ios-debug-box';
        Object.assign(box.style, {
          position: 'fixed',
          inset: '16px',
          zIndex: '999999',
          background: '#fdfbf7',
          color: '#3e2723',
          border: '3px solid #b91c1c',
          borderRadius: '16px',
          padding: '16px',
          fontFamily: 'monospace',
          fontSize: '12px',
          overflow: 'auto',
          whiteSpace: 'pre-wrap',
        });
        document.body.appendChild(box);
      }
      box.textContent += `[${label}]\n${detail}\n\n`;
    };

    window.addEventListener('error', (e) => {
      showIOSError('JS Error', `${e.message}\n${e.filename}:${e.lineno}`);
    });

    window.addEventListener('unhandledrejection', (e) => {
      showIOSError('Promise Error', String(e.reason?.stack || e.reason));
    });
  }

  return (
    <div className="min-h-dvh bg-gradient-to-b from-[#f9e1e6]/55 via-[#fdfbf7] to-[#fdfbf7] text-[#3e2723] selection:bg-[#f9e1e6]">
      <Navbar
        view={view}
        onChange={setView}
        user={activeUser}
        explorerName={explorerName}
        onOpenSettings={(tab) => {
          if (isGuest && !session) {
            setIsGuest(false);
            setAuthMode('signup');
            return;
          }
          setSettingsTab(tab);
        }}
        onLogout={handleLogout}
      />

      {/* Awning Strip Accent Matching Landing Page */}
      <div
        className="h-2.5 w-full border-b border-[#3e2723]/20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 18px, #f7dce1 18px, #f7dce1 36px)',
        }}
      />

      {isGuest && !session && (
        <div className="border-b-2 border-[#3e2723]/20 bg-[#f9e1e6] px-4 py-2.5 text-center font-type text-xs text-[#3e2723]">
          <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#5d4037]" />
            <span>
              Exploring in <strong>Guest Mode</strong> (session only, not saved).
            </span>
            <button
              type="button"
              onClick={() => {
                setIsGuest(false);
                setAuthMode('signup');
              }}
              className="rounded-full border border-[#3e2723] bg-[#3e2723] px-3 py-0.5 text-[11px] font-bold text-[#fdfbf7] hover:bg-[#5d4037] transition-colors"
            >
              Sign Up to Sync
            </button>
          </span>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#3e2723] bg-[#f9e1e6] p-4 font-type text-xs sm:text-sm text-[#3e2723] shadow-xs"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={load}
              className="rounded-full border border-[#3e2723] bg-white px-3 py-1 text-xs font-bold text-[#3e2723] hover:bg-[#f9e1e6] transition-colors"
            >
              Try again
            </button>
          </div>
        )}

        {view === 'calendar' ? (
          <CalendarView entries={entries} />
        ) : view === 'explore' ? (
          <Explore entries={entries} onNew={() => setModalOpen(true)} />
        ) : view === 'share' ? (
          <ShareStudio entries={entries} user={activeUser} />
        ) : (
          <Passport
            entries={entries}
            explorerName={explorerName}
            user={activeUser}
            loading={loading}
            onRename={rename}
            onNew={() => setModalOpen(true)}
            onDelete={handleDelete}
            onUpdate={handleUpdate}
          />
        )}
      </main>

      <NewEntryModal open={modalOpen} onClose={() => setModalOpen(false)} onCreate={handleCreate} />

      {session && (
        <AccountSettingsModal
          open={Boolean(settingsTab)}
          initialTab={settingsTab || 'profile'}
          user={session.user}
          onClose={() => setSettingsTab(null)}
          onProfileUpdated={(newName) => setExplorerName(newName)}
        />
      )}
    </div>
  );
}
