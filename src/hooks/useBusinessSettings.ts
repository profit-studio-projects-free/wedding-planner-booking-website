import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { BusinessSettings } from '../lib/types';
import { demoSettings } from '../lib/demo';

export const DEFAULT_BUSINESS: BusinessSettings = demoSettings;

export function useBusinessSettings() {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!isSupabaseConfigured) {
        if (active) {
          setSettings(demoSettings);
          setLoading(false);
        }
        return;
      }
      try {
        const { data } = await supabase
          .from('business_settings')
          .select('*')
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle();
        if (active) setSettings((data as BusinessSettings) ?? null);
      } catch {
        if (active) setSettings(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return { settings: settings ?? DEFAULT_BUSINESS, dbSettings: settings, loading };
}
