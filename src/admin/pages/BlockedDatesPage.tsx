import { useEffect, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { BlockedDate } from '../../lib/types';
import PageHeader from '../components/PageHeader';
import { demoBlocked } from '../../lib/demo';

export default function BlockedDatesPage() {
  const [list, setList] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    if (!isSupabaseConfigured) {
      setList([...demoBlocked].sort((a, b) => a.blocked_date.localeCompare(b.blocked_date)));
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from('blocked_dates')
      .select('*')
      .order('blocked_date', { ascending: true });
    setList((data as BlockedDate[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function add() {
    setError(null);
    if (!date) {
      setError('Please choose a date.');
      return;
    }
    setAdding(true);
    if (!isSupabaseConfigured) {
      await new Promise((r) => setTimeout(r, 200));
      setList((prev) =>
        [
          ...prev,
          {
            id: `demo-block-${Date.now()}`,
            blocked_date: date,
            reason: reason.trim() || null,
            created_at: new Date().toISOString(),
          },
        ].sort((a, b) => a.blocked_date.localeCompare(b.blocked_date))
      );
      setDate('');
      setReason('');
      setAdding(false);
      return;
    }
    const { error: err } = await supabase
      .from('blocked_dates')
      .insert({ blocked_date: date, reason: reason.trim() || null });
    setAdding(false);
    if (err) {
      setError(err.message);
      return;
    }
    setDate('');
    setReason('');
    await load();
  }

  async function remove(id: string) {
    setBusy(id);
    if (!isSupabaseConfigured) {
      await new Promise((r) => setTimeout(r, 150));
      setList((prev) => prev.filter((b) => b.id !== id));
      setBusy(null);
      return;
    }
    const { error: err } = await supabase.from('blocked_dates').delete().eq('id', id);
    setBusy(null);
    if (!err) setList((prev) => prev.filter((b) => b.id !== id));
  }

  return (
    <div>
      <PageHeader
        eyebrow="Blocked dates"
        title="Holidays, travel, and personal time"
        description="Block specific dates to prevent any bookings from being made."
      />

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 card-soft p-6">
          <h3 className="font-display text-xl text-ink-900">Add a blocked date</h3>
          <p className="mt-1 text-sm text-taupe-600">
            Optional reason is only visible in the dashboard.
          </p>
          <div className="mt-5 space-y-4">
            <div>
              <label className="label-field">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Reason</label>
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="input-field"
                placeholder="e.g. Studio retreat"
              />
            </div>
            {error && (
              <div className="rounded-xl border border-blush-200 bg-blush-50 px-4 py-3 text-sm text-rosegold-600">
                {error}
              </div>
            )}
            <button onClick={add} disabled={adding} className="btn-primary w-full justify-center">
              {adding ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Adding…
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Block this date
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 card-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-ink-800/[0.06]">
            <h3 className="font-display text-xl text-ink-900">Currently blocked</h3>
          </div>
          {loading ? (
            <div className="py-16 grid place-items-center text-taupe-500">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : list.length === 0 ? (
            <div className="py-16 text-center text-sm text-taupe-600">
              Nothing blocked. Your calendar is fully open.
            </div>
          ) : (
            <ul className="divide-y divide-ink-800/[0.06]">
              {list.map((b) => (
                <li
                  key={b.id}
                  className="px-6 py-4 flex items-center gap-5 hover:bg-ivory-100/50 transition-colors"
                >
                  <div className="w-16 text-center rounded-xl border border-ink-800/[0.07] bg-white py-2">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-taupe-600">
                      {format(parseISO(b.blocked_date), 'MMM')}
                    </div>
                    <div className="font-display text-xl text-ink-900 leading-none mt-0.5">
                      {format(parseISO(b.blocked_date), 'd')}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-ink-900">
                      {format(parseISO(b.blocked_date), 'EEEE, MMMM d, yyyy')}
                    </div>
                    {b.reason && (
                      <div className="text-xs text-taupe-600 mt-1">{b.reason}</div>
                    )}
                  </div>
                  <button
                    onClick={() => remove(b.id)}
                    disabled={busy === b.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink-800/10 px-3 py-2 text-xs text-ink-800 hover:bg-blush-50 hover:text-rosegold-500 hover:border-blush-200 transition-all"
                  >
                    {busy === b.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
