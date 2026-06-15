import { createClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const PLACEHOLDERS = new Set([
  '',
  'PASTE_YOUR_SUPABASE_URL_HERE',
  'PASTE_YOUR_PUBLISHABLE_KEY_HERE',
  'YOUR_SUPABASE_URL',
  'YOUR_SUPABASE_ANON_KEY',
]);

function isFilled(v?: string) {
  return !!v && !PLACEHOLDERS.has(v);
}

/**
 * True only when both Supabase env values look real. When false the rest of
 * the app falls back to demo data so the site can still load locally.
 */
export const isSupabaseConfigured = isFilled(rawUrl) && isFilled(rawKey);

/**
 * createClient() throws on invalid URL strings (the default placeholders).
 * To keep the app from crashing, we hand it a harmless fallback URL when env
 * is missing. We never actually network with this stub — call sites check
 * isSupabaseConfigured before issuing real queries.
 */
const safeUrl = isSupabaseConfigured ? rawUrl : 'https://demo.supabase.co';
const safeKey = isSupabaseConfigured ? rawKey : 'demo-anon-key';

if (!isSupabaseConfigured) {
  console.warn(
    '[supabase] Running in DEMO mode — VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY missing. ' +
      'Add them to your .env file to enable the real backend.'
  );
}

export const supabase = createClient(safeUrl, safeKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
