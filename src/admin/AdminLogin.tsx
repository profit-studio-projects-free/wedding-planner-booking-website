import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { imagery } from '../lib/imagery';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isSupabaseConfigured) {
      setError(
        'Supabase is not connected. Add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable admin sign-in.'
      );
      return;
    }
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (err) throw err;
      // AdminAuth listens to onAuthStateChange and will route automatically
    } catch (e: any) {
      setError(e?.message ?? 'Unable to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-ivory-50">
      <div className="relative hidden lg:block overflow-hidden">
        <img
          src={imagery.bookingAside}
          alt="Wedding planning desk with palette swatches and notebook"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-ink-900/80 via-ink-900/30 to-transparent" />
        <div className="relative z-10 p-12 flex flex-col h-full text-ivory-50">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 grid place-items-center rounded-full border border-champagne-300/40">
              <span className="font-display italic">A</span>
            </div>
            <div className="font-display text-lg">Auroral & Vine</div>
          </div>
          <div className="mt-auto">
            <div className="text-[11px] uppercase tracking-[0.28em] opacity-80">Studio</div>
            <h2 className="mt-2 font-display text-4xl leading-tight">
              A quiet place to manage the studio's day.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed opacity-85">
              Appointments, services, business hours, and settings — all in one calm dashboard.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-8 md:p-14">
        <div className="w-full max-w-sm">
          <Link
            to="/"
            className="text-[11px] uppercase tracking-[0.22em] text-taupe-600 hover:text-ink-900"
          >
            ← Back to studio
          </Link>
          <h1 className="mt-6 font-display text-3xl text-ink-900">Studio login</h1>
          <p className="mt-2 text-sm text-ink-700/75">
            Sign in to manage appointments, services, and studio settings.
          </p>

          <form className="mt-8 space-y-5" onSubmit={submit}>
            <div>
              <label className="label-field">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-taupe-500" />
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  placeholder="you@studio.com"
                />
              </div>
            </div>
            <div>
              <label className="label-field">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-taupe-500" />
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-blush-200 bg-blush-50 px-4 py-3 text-sm text-rosegold-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
                </>
              ) : (
                <>
                  Sign in <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-xs text-taupe-600">
            Studio access is restricted. If you need an account, please contact the studio owner.
          </p>
        </div>
      </div>
    </div>
  );
}
