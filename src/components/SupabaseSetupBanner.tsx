import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Database, X } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';

const DISMISS_KEY = 'av-supabase-banner-dismissed';

export default function SupabaseSetupBanner() {
  const [dismissed, setDismissed] = useState(true); // start true to avoid flicker
  const [showSetup, setShowSetup] = useState(false);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    const d = sessionStorage.getItem(DISMISS_KEY) === '1';
    setDismissed(d);
  }, []);

  if (isSupabaseConfigured || dismissed) return null;

  function dismiss() {
    sessionStorage.setItem(DISMISS_KEY, '1');
    setDismissed(true);
  }

  return (
    <>
      <div className="fixed bottom-5 right-5 z-[60] max-w-sm animate-fade-up">
        <div className="relative overflow-hidden rounded-2xl border border-ink-800/[0.08] bg-white shadow-card">
          <div className="absolute -top-10 -right-10 h-24 w-24 rounded-full bg-champagne-200/50 blur-2xl" />
          <div className="relative p-5">
            <div className="flex items-start gap-3">
              <div className="shrink-0 h-9 w-9 rounded-full bg-gradient-to-b from-champagne-200 to-champagne-400 grid place-items-center text-ink-900">
                <Database className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[10px] uppercase tracking-[0.22em] text-taupe-600">
                  Demo mode
                </div>
                <h4 className="mt-1 font-display text-lg text-ink-900 leading-tight">
                  Supabase isn't connected yet
                </h4>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-700/75">
                  The studio is running with safe demo data. Add your Supabase
                  URL & anon key and the app will load real data automatically.
                </p>
                <div className="mt-3.5 flex items-center gap-2">
                  <button
                    onClick={() => setShowSetup(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-3.5 py-1.5 text-xs text-ivory-50 hover:bg-ink-800 transition-colors"
                  >
                    How to connect
                  </button>
                  <button
                    onClick={dismiss}
                    className="text-xs text-taupe-600 hover:text-ink-900 transition-colors"
                  >
                    Hide
                  </button>
                </div>
              </div>
              <button
                onClick={dismiss}
                aria-label="Dismiss"
                className="h-7 w-7 grid place-items-center rounded-full hover:bg-ivory-100 transition-colors text-taupe-500"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {showSetup && <SetupModal onClose={() => setShowSetup(false)} />}
    </>
  );
}

function SetupModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center px-4 py-6">
      <div
        className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div className="relative w-full max-w-xl card-soft p-7 md:p-9 animate-fade-up max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 h-9 w-9 grid place-items-center rounded-full hover:bg-ivory-100 transition-colors"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="text-[11px] uppercase tracking-[0.22em] text-taupe-600">
          Setup
        </div>
        <h3 className="mt-1 font-display text-2xl text-ink-900">
          Connect your Supabase project
        </h3>
        <p className="mt-2 text-sm text-ink-700/75">
          Add the two environment variables below and restart the dev server.
          The app will switch from demo data to your real backend automatically
          — no code changes needed.
        </p>

        <ol className="mt-6 space-y-5 text-sm">
          <Step n={1} title="Open your project's .env file">
            <p>
              In the project root, open the <Code>.env</Code> file (it already
              exists with placeholder values).
            </p>
          </Step>

          <Step n={2} title="Paste your Supabase credentials">
            <p>From Supabase → Settings → API, copy your Project URL and anon key.</p>
            <EnvSnippet />
          </Step>

          <Step n={3} title="Restart the dev server">
            <p>
              Stop the running server and run <Code>npm run dev</Code> again.
              The demo banner will disappear and the app will load real data.
            </p>
          </Step>
        </ol>

        <div className="mt-7 rounded-xl border border-ink-800/[0.07] bg-ivory-100 px-4 py-3 text-xs text-ink-700/85 flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 mt-0.5 text-champagne-500 shrink-0" />
          <span>
            While Supabase isn't connected, the public site shows demo services
            & availability, and the admin dashboard displays demo data. Nothing
            is written to a real database.
          </span>
        </div>
      </div>
    </div>
  );
}

function Step({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-4">
      <div className="shrink-0 h-7 w-7 rounded-full bg-ink-900 text-ivory-50 grid place-items-center text-xs font-medium">
        {n}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-medium text-ink-900">{title}</div>
        <div className="mt-1 text-ink-700/80 space-y-2">{children}</div>
      </div>
    </li>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded-md bg-ivory-100 border border-ink-800/[0.06] px-1.5 py-0.5 text-[12.5px] font-mono text-ink-900">
      {children}
    </code>
  );
}

function EnvSnippet() {
  const text = `VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...your-anon-key...`;
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* ignore */
    }
  }
  return (
    <div className="relative mt-1 rounded-xl border border-ink-800/[0.08] bg-ink-900 text-ivory-50 font-mono text-[12.5px] leading-relaxed p-4 pr-12">
      <pre className="whitespace-pre-wrap break-all">{text}</pre>
      <button
        onClick={copy}
        className="absolute top-3 right-3 h-8 w-8 grid place-items-center rounded-md bg-white/10 hover:bg-white/15 transition-colors"
        aria-label="Copy"
      >
        {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}
