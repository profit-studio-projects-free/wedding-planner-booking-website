import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Save } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { BusinessSettings } from '../../lib/types';
import PageHeader from '../components/PageHeader';
import { demoSettings } from '../../lib/demo';

const empty: Partial<BusinessSettings> = {
  business_name: '',
  business_email: '',
  business_phone: '',
  business_address: '',
  slot_interval_minutes: 30,
  booking_notice_hours: 24,
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [form, setForm] = useState<Partial<BusinessSettings>>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      let s: BusinessSettings | null = null;
      if (!isSupabaseConfigured) {
        s = demoSettings;
      } else {
        const { data } = await supabase
          .from('business_settings')
          .select('*')
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle();
        s = (data as BusinessSettings) ?? null;
      }
      setSettings(s);
      if (s) {
        setForm({
          business_name: s.business_name,
          business_email: s.business_email,
          business_phone: s.business_phone,
          business_address: s.business_address,
          slot_interval_minutes: s.slot_interval_minutes,
          booking_notice_hours: s.booking_notice_hours,
        });
      }
      setLoading(false);
    })();
  }, []);

  async function save() {
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const payload = {
        business_name: form.business_name?.trim() ?? '',
        business_email: form.business_email?.trim() ?? '',
        business_phone: form.business_phone?.trim() ?? '',
        business_address: form.business_address?.trim() ?? '',
        slot_interval_minutes: Number(form.slot_interval_minutes) || 30,
        booking_notice_hours: Number(form.booking_notice_hours) || 0,
      };

      if (!isSupabaseConfigured) {
        await new Promise((r) => setTimeout(r, 250));
        setSettings(
          (prev) =>
            ({
              ...(prev ?? demoSettings),
              ...payload,
            } as BusinessSettings)
        );
      } else if (settings) {
        const { error: err } = await supabase
          .from('business_settings')
          .update(payload)
          .eq('id', settings.id);
        if (err) throw err;
      } else {
        const { data, error: err } = await supabase
          .from('business_settings')
          .insert(payload)
          .select()
          .maybeSingle();
        if (err) throw err;
        if (data) setSettings(data as BusinessSettings);
      }
      setSuccess(true);
      setTimeout(() => setSuccess(false), 1800);
    } catch (e: any) {
      setError(e?.message ?? 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  }

  function update<K extends keyof BusinessSettings>(k: K, v: BusinessSettings[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  if (loading) {
    return (
      <div className="py-20 grid place-items-center text-taupe-500">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title="Studio settings"
        description="Studio information, booking rules, and contact details that appear across the public website."
      />

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-soft p-6 md:p-8 space-y-6">
          <h2 className="font-display text-xl text-ink-900">Studio identity</h2>
          <div className="grid sm:grid-cols-2 gap-5">
            <Input
              label="Studio name"
              value={form.business_name ?? ''}
              onChange={(v) => update('business_name', v)}
            />
            <Input
              label="Studio email"
              type="email"
              value={form.business_email ?? ''}
              onChange={(v) => update('business_email', v)}
            />
            <Input
              label="Studio phone"
              value={form.business_phone ?? ''}
              onChange={(v) => update('business_phone', v)}
            />
            <Input
              label="Studio address"
              value={form.business_address ?? ''}
              onChange={(v) => update('business_address', v)}
            />
          </div>

          <div className="h-px w-full bg-ink-800/[0.06]" />

          <h2 className="font-display text-xl text-ink-900">Booking rules</h2>
          <div className="grid sm:grid-cols-2 gap-5">
            <Input
              label="Slot interval (minutes)"
              type="number"
              value={String(form.slot_interval_minutes ?? '')}
              onChange={(v) => update('slot_interval_minutes', Number(v))}
              hint="How frequently slots appear on the calendar."
            />
            <Input
              label="Booking notice (hours)"
              type="number"
              value={String(form.booking_notice_hours ?? '')}
              onChange={(v) => update('booking_notice_hours', Number(v))}
              hint="Minimum lead time before a slot becomes bookable."
            />
          </div>

          {error && (
            <div className="rounded-xl border border-blush-200 bg-blush-50 px-4 py-3 text-sm text-rosegold-600">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <div className="text-xs text-taupe-600">
              Changes appear on the public website immediately.
            </div>
            <button onClick={save} disabled={saving} className="btn-primary">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                </>
              ) : success ? (
                <>
                  <CheckCircle2 className="h-4 w-4" /> Saved
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" /> Save settings
                </>
              )}
            </button>
          </div>
        </div>

        <aside className="lg:col-span-5 card-soft p-6 md:p-8 bg-gradient-to-b from-ivory-100 to-ivory-50">
          <h2 className="font-display text-xl text-ink-900">Public preview</h2>
          <p className="mt-1 text-sm text-taupe-600">
            How studio details appear on the public website.
          </p>
          <div className="mt-6 space-y-4 text-sm">
            <Row label="Studio" value={form.business_name || '—'} />
            <Row label="Email" value={form.business_email || '—'} />
            <Row label="Phone" value={form.business_phone || '—'} />
            <Row label="Address" value={form.business_address || '—'} />
            <Row
              label="Slot interval"
              value={`${form.slot_interval_minutes ?? '—'} min`}
            />
            <Row
              label="Booking notice"
              value={`${form.booking_notice_hours ?? '—'} hours`}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = 'text',
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  hint?: string;
}) {
  return (
    <div>
      <label className="label-field">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-field"
      />
      {hint && <p className="mt-1.5 text-[11px] text-taupe-600">{hint}</p>}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-ink-800/[0.05] pb-3 last:border-none">
      <span className="text-[11px] uppercase tracking-[0.18em] text-taupe-600 mt-1">
        {label}
      </span>
      <span className="text-right text-ink-900">{value}</span>
    </div>
  );
}
