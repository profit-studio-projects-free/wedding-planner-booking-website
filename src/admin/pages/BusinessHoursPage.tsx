import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { BusinessHour } from '../../lib/types';
import PageHeader from '../components/PageHeader';
import { demoHours } from '../../lib/demo';

const dayNames = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export default function BusinessHoursPage() {
  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      if (!isSupabaseConfigured) {
        setHours([...demoHours].sort((a, b) => a.weekday - b.weekday));
        setLoading(false);
        return;
      }
      const { data } = await supabase
        .from('business_hours')
        .select('*')
        .order('weekday', { ascending: true });
      setHours((data as BusinessHour[]) ?? []);
      setLoading(false);
    })();
  }, []);

  function update(id: string, patch: Partial<BusinessHour>) {
    setHours((prev) => prev.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  }

  async function save(h: BusinessHour) {
    setSavingId(h.id);
    setSaved(null);
    if (!isSupabaseConfigured) {
      await new Promise((r) => setTimeout(r, 200));
      setSavingId(null);
      setSaved(h.id);
      setTimeout(() => setSaved(null), 1600);
      return;
    }
    const { error } = await supabase
      .from('business_hours')
      .update({
        is_open: h.is_open,
        start_time: h.start_time,
        end_time: h.end_time,
      })
      .eq('id', h.id);
    setSavingId(null);
    if (!error) {
      setSaved(h.id);
      setTimeout(() => setSaved(null), 1600);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Business hours"
        title="When the studio is open"
        description="Set the hours when consultations can be booked. Changes immediately affect the public booking page."
      />

      <div className="card-soft overflow-hidden">
        {loading ? (
          <div className="py-20 grid place-items-center text-taupe-500">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : hours.length === 0 ? (
          <div className="py-16 text-center text-sm text-taupe-600">
            No business hours configured yet. Seed your `business_hours` table to begin.
          </div>
        ) : (
          <div className="divide-y divide-ink-800/[0.06]">
            {hours.map((h) => (
              <div
                key={h.id}
                className="px-5 md:px-7 py-4 flex flex-col md:flex-row md:items-center gap-4"
              >
                <div className="md:w-44">
                  <div className="font-display text-lg text-ink-900">
                    {dayNames[h.weekday] ?? 'Day'}
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.18em] text-taupe-600">
                    Weekday {h.weekday}
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    checked={h.is_open}
                    onChange={(e) => update(h.id, { is_open: e.target.checked })}
                    className="h-4 w-4 accent-ink-900"
                  />
                  <span className="text-sm">{h.is_open ? 'Open' : 'Closed'}</span>
                </label>

                <div className="flex items-center gap-3 md:ml-auto">
                  <TimeInput
                    value={h.start_time?.slice(0, 5) ?? ''}
                    disabled={!h.is_open}
                    onChange={(v) => update(h.id, { start_time: `${v}:00` })}
                  />
                  <span className="text-taupe-600 text-sm">—</span>
                  <TimeInput
                    value={h.end_time?.slice(0, 5) ?? ''}
                    disabled={!h.is_open}
                    onChange={(v) => update(h.id, { end_time: `${v}:00` })}
                  />
                  <button
                    onClick={() => save(h)}
                    disabled={savingId === h.id}
                    className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-4 py-2 text-xs text-ivory-50 hover:bg-ink-800 transition-colors disabled:opacity-60"
                  >
                    {savingId === h.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    {saved === h.id ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TimeInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <input
      type="time"
      disabled={disabled}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-ink-800/10 bg-white px-3 py-2 text-sm text-ink-900 focus:outline-none focus:ring-2 focus:ring-champagne-400/40 disabled:opacity-50"
    />
  );
}
