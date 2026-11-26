import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, AlertCircle, ArrowLeft } from 'lucide-react';
import { BRAND_LOGO_SRC } from '@/src/config/contact';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [checkingSession, setCheckingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function checkAuth() {
      if (!supabase) {
        if (active) setCheckingSession(false);
        return;
      }
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      if (data.session) {
        navigate('/admin', { replace: true });
      } else {
        setCheckingSession(false);
      }
    }

    void checkAuth();
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setError(null);
    setSubmitting(true);

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError('Credenziali non valide');
        setSubmitting(false);
        return;
      }

      navigate('/admin', { replace: true });
    } catch {
      setError('Errore di connessione durante l’accesso. Riprova.');
      setSubmitting(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] px-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#E10600]" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A0A0A] px-4 py-12 text-white">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#141414] p-7 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <img
            src={BRAND_LOGO_SRC}
            alt="PG Custom Lab – Auto Services"
            referrerPolicy="no-referrer"
            className="h-16 w-auto object-contain"
          />
          <div className="mt-5 flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-[#B3B3B3] uppercase">
            <Lock className="h-3.5 w-3.5 text-[#E10600]" />
            <span>Area Riservata</span>
          </div>
          <h1 className="font-display mt-2 text-3xl font-bold uppercase tracking-wide text-white">
            Accesso Amministrazione
          </h1>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mt-6 rounded-lg border border-[#E10600]/40 bg-[#0A0A0A] p-4 text-sm text-[#B3B3B3]">
            <p className="font-semibold text-white">
              Configurazione Supabase mancante
            </p>
            <p className="mt-1.5 leading-relaxed">
              Per abilitare l&apos;area riservata configura le variabili{' '}
              <code className="text-white">VITE_SUPABASE_URL</code> e{' '}
              <code className="text-white">VITE_SUPABASE_ANON_KEY</code> nelle impostazioni dell&apos;ambiente.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-lg border border-[#E10600]/50 bg-[#E10600]/10 px-4 py-3 text-sm text-white"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-[#E10600]" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@pgcustomlab.it"
                className="mt-2 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder-white/30 focus:border-[#E10600] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-2 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder-white/30 focus:border-[#E10600] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#E10600] px-5 py-3 text-sm font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#FF1A12] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Accesso in corso...' : 'Accedi'}
            </button>
          </form>
        )}

        <div className="mt-7 border-t border-white/10 pt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#B3B3B3] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Torna al sito</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
