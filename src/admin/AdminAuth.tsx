import { useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import AdminLogin from './AdminLogin';
import AdminUnauthorized from './AdminUnauthorized';
import { Loader2 } from 'lucide-react';

interface Props {
  children: (ctx: { session: Session; signOut: () => Promise<void> }) => ReactNode;
}

type Status = 'loading' | 'no-session' | 'unauthorized' | 'admin';

// Synthetic session used only when Supabase env vars are missing, so the admin
// dashboard can still be browsed against demo data without crashing.
const DEMO_SESSION = {
  user: { email: 'demo@studio.local', id: 'demo-user' },
} as unknown as Session;

export default function AdminAuth({ children }: Props) {
  const [status, setStatus] = useState<Status>(
    isSupabaseConfigured ? 'loading' : 'admin'
  );
  const [session, setSession] = useState<Session | null>(
    isSupabaseConfigured ? null : DEMO_SESSION
  );

  async function check(s: Session | null) {
    setStatus('loading');
    try {
      if (!s) {
        setSession(null);
        setStatus('no-session');
        return;
      }
      setSession(s);

      const { data: userResult } = await supabase.auth.getUser();
      const userId = userResult?.user?.id;
      if (!userId) {
        setStatus('no-session');
        return;
      }

      const { data: row, error } = await supabase
        .from('admin_users')
        .select('id, user_id')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        // Don't sign the admin out on a transient query error
        console.warn('[admin] admin lookup error', error.message);
        setStatus('unauthorized');
        return;
      }

      setStatus(row ? 'admin' : 'unauthorized');
    } finally {
      // no-op (status set in branches)
    }
  }

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let mounted = true;

    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      await check(data.session ?? null);
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (!mounted) return;
      if (event === 'SIGNED_OUT') {
        setSession(null);
        setStatus('no-session');
        return;
      }
      check(s ?? null);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    if (!isSupabaseConfigured) return;
    await supabase.auth.signOut();
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-ivory-50 grid place-items-center">
        <div className="flex flex-col items-center gap-3 text-taupe-600">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-xs uppercase tracking-[0.22em]">Verifying access…</span>
        </div>
      </div>
    );
  }

  if (status === 'no-session') {
    return <AdminLogin />;
  }

  if (status === 'unauthorized') {
    return <AdminUnauthorized onSignOut={signOut} />;
  }

  return <>{session && children({ session, signOut })}</>;
}
