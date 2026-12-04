import { useEffect, useState } from 'react';
import { Check, Coffee, Compass, KeyRound, Mail, User } from 'lucide-react';
import { supabase } from '../services/supabase';

const PASSWORD_RULES = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: (pwd) => pwd.length >= 8,
  },
  {
    id: 'number',
    label: 'At least 1 number (0–9)',
    test: (pwd) => /\d/.test(pwd),
  },
  {
    id: 'symbol',
    label: 'At least 1 symbol (!@#$%^&*)',
    test: (pwd) => /[^A-Za-z0-9]/.test(pwd),
  },
];

export default function AuthPage({ initialMode = 'login', isModal = false }) {
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [explorerName, setExplorerName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setIsSignUp(initialMode === 'signup');
    setError('');
    setMessage('');
  }, [initialMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (isSignUp) {
      const failedRule = PASSWORD_RULES.find((rule) => !rule.test(password));
      if (failedRule) {
        setError(`Password requirement not met: ${failedRule.label.toLowerCase()}.`);
        return;
      }
    }

    setLoading(true);

    try {
      if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              explorer_name: explorerName.trim() || 'Café Explorer',
            },
          },
        });
        if (signUpError) throw signUpError;
        setMessage('Passport issued! Check your email to confirm your account, or sign in if confirmation is disabled.');
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const formCard = (
    <div
      className={
        isModal
          ? 'bg-gradient-to-b from-[#f9e1e6] via-[#fdfbf7] to-[#fdfbf7] px-6 pb-6 pt-5'
          : 'w-full max-w-md overflow-hidden rounded-2xl border-4 border-espresso bg-espresso p-2.5 shadow-2xl'
      }
    >
      <div className={isModal ? '' : 'book-page rounded-xl p-8'}>
        {/* Passport Emblem Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-espresso bg-white/90 text-espresso shadow-xs">
            <Coffee className="h-6 w-6" />
          </div>
          <p className="mt-2.5 font-type text-[10px] uppercase tracking-[0.2em] text-mocha">
            Official Travel Log
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-espresso">CafeStamp</h1>
          <p className="mt-1 font-type text-xs text-roast">
            {isSignUp ? 'Issue a new café explorer passport' : 'Present your credentials to open your passport'}
          </p>
        </div>

        {/* Quick Mode Switcher */}
        <div className="mx-auto mt-4 grid max-w-[220px] grid-cols-2 rounded-full border-2 border-espresso bg-white p-0.5 font-type text-xs">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(false);
              setError('');
              setMessage('');
            }}
            className={`rounded-full py-1 font-bold transition-colors ${
              !isSignUp ? 'bg-espresso text-parchment' : 'text-roast hover:text-espresso'
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsSignUp(true);
              setError('');
              setMessage('');
            }}
            className={`rounded-full py-1 font-bold transition-colors ${
              isSignUp ? 'bg-espresso text-parchment' : 'text-roast hover:text-espresso'
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-espresso bg-sakura/35 p-3 font-type text-xs text-espresso">
            {error}
          </div>
        )}

        {message && (
          <div role="status" className="mt-4 rounded-xl border border-[#688e68] bg-[#e8efe8] p-3 font-type text-xs text-espresso">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 font-type text-xs sm:text-sm">
          {isSignUp && (
            <div>
              <label htmlFor="explorer-name" className="block text-xs font-bold text-espresso">
                Explorer Name
              </label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mocha" />
                <input
                  id="explorer-name"
                  type="text"
                  required
                  maxLength={28}
                  value={explorerName}
                  onChange={(e) => setExplorerName(e.target.value)}
                  placeholder="e.g., Ishi"
                  className="w-full rounded-xl border-2 border-vintage bg-white py-2 pl-9 pr-3 text-xs sm:text-sm text-espresso focus:border-espresso focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-xs font-bold text-espresso">
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mocha" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="explorer@cafestamp.app"
                className="w-full rounded-xl border-2 border-vintage bg-white py-2 pl-9 pr-3 text-xs sm:text-sm text-espresso focus:border-espresso focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-bold text-espresso">
              Password
            </label>
            <div className="relative mt-1">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mocha" />
              <input
                id="password"
                type="password"
                required
                minLength={isSignUp ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border-2 border-vintage bg-white py-2 pl-9 pr-3 text-xs sm:text-sm text-espresso focus:border-espresso focus:outline-none"
              />
            </div>

            {isSignUp && (
              <ul className="mt-2 space-y-1 rounded-xl border border-espresso/20 bg-white/75 px-3 py-2 text-[11px]">
                {PASSWORD_RULES.map((rule) => {
                  const passed = rule.test(password);
                  return (
                    <li
                      key={rule.id}
                      className={`flex items-center gap-1.5 transition-colors ${
                        passed ? 'font-bold text-[#4a6b4a]' : 'text-mocha'
                      }`}
                    >
                      <span
                        className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                          passed
                            ? 'border-[#688e68] bg-[#688e68] text-white'
                            : 'border-mocha/40 bg-transparent'
                        }`}
                      >
                        {passed && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                      </span>
                      <span>{rule.label}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border-2 border-espresso bg-espresso py-2.5 text-xs sm:text-sm font-bold text-parchment shadow-md transition-colors hover:bg-roast disabled:opacity-50"
          >
            <Compass className="h-4 w-4 text-sakura" />
            {loading ? 'Verifying...' : isSignUp ? 'Issue Passport' : 'Open Passport'}
          </button>
        </form>

        <div className="mt-4 border-t border-dashed border-mocha/35 pt-3.5 text-center font-type text-xs text-mocha">
          {isSignUp ? 'Already have a passport?' : "Don't have a passport yet?"}{' '}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
              setMessage('');
            }}
            className="font-bold text-espresso underline hover:text-roast"
          >
            {isSignUp ? 'Sign In' : 'Create One'}
          </button>
        </div>
      </div>
    </div>
  );

  if (isModal) return formCard;

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-12">
      {formCard}
    </div>
  );
}