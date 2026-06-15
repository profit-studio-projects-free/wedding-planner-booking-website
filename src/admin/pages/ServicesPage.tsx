import { useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Power, PowerOff, Sparkles } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { Service } from '../../lib/types';
import { demoServices } from '../../lib/demo';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';
import { formatDuration, formatPrice } from '../../lib/utils';

interface FormState {
  name: string;
  description: string;
  duration_minutes: number;
  price: number | '';
  is_active: boolean;
}

const emptyForm: FormState = {
  name: '',
  description: '',
  duration_minutes: 60,
  price: '',
  is_active: true,
};

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    if (!isSupabaseConfigured) {
      setServices(demoServices);
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from('services')
      .select('*')
      .order('created_at', { ascending: true });
    setServices((data as Service[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setError(null);
    setOpen(true);
  }

  function openEdit(s: Service) {
    setEditing(s);
    setForm({
      name: s.name,
      description: s.description ?? '',
      duration_minutes: s.duration_minutes,
      price: s.price ?? '',
      is_active: s.is_active,
    });
    setError(null);
    setOpen(true);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        duration_minutes: Number(form.duration_minutes) || 30,
        price: form.price === '' ? null : Number(form.price),
        is_active: form.is_active,
      };
      if (!payload.name) throw new Error('Please enter a service name.');

      if (!isSupabaseConfigured) {
        await new Promise((r) => setTimeout(r, 200));
        if (editing) {
          setServices((prev) =>
            prev.map((s) => (s.id === editing.id ? { ...s, ...payload } : s))
          );
        } else {
          setServices((prev) => [
            ...prev,
            {
              ...payload,
              id: `demo-svc-${Date.now()}`,
              created_at: new Date().toISOString(),
            } as Service,
          ]);
        }
        setOpen(false);
        return;
      }

      if (editing) {
        const { error: err } = await supabase
          .from('services')
          .update(payload)
          .eq('id', editing.id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase.from('services').insert(payload);
        if (err) throw err;
      }
      setOpen(false);
      await load();
    } catch (e: any) {
      setError(e?.message ?? 'Unable to save service.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(s: Service) {
    setBusy(s.id);
    if (!isSupabaseConfigured) {
      await new Promise((r) => setTimeout(r, 150));
      setServices((prev) =>
        prev.map((x) => (x.id === s.id ? { ...x, is_active: !s.is_active } : x))
      );
      setBusy(null);
      return;
    }
    const { error: err } = await supabase
      .from('services')
      .update({ is_active: !s.is_active })
      .eq('id', s.id);
    setBusy(null);
    if (!err) {
      setServices((prev) =>
        prev.map((x) => (x.id === s.id ? { ...x, is_active: !s.is_active } : x))
      );
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Services"
        title="Wedding planning services"
        description="Add new services, refine descriptions, and control what appears on the public booking page."
        actions={
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> New service
          </button>
        }
      />

      <div className="card-soft overflow-hidden">
        {loading ? (
          <div className="py-20 grid place-items-center text-taupe-500">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : services.length === 0 ? (
          <div className="py-20 text-center">
            <div className="mx-auto h-12 w-12 rounded-full bg-ivory-100 grid place-items-center text-champagne-500">
              <Sparkles className="h-4 w-4" />
            </div>
            <p className="mt-3 font-display text-lg text-ink-900">No services yet</p>
            <p className="mt-1 text-sm text-taupe-600">
              Add your first wedding planning service to start receiving bookings.
            </p>
            <button onClick={openCreate} className="btn-primary mt-5">
              <Plus className="h-4 w-4" /> Create service
            </button>
          </div>
        ) : (
          <div className="divide-y divide-ink-800/[0.06]">
            {services.map((s) => (
              <div
                key={s.id}
                className="px-5 md:px-7 py-5 flex flex-col md:flex-row md:items-center gap-5 hover:bg-ivory-100/50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="font-display text-lg text-ink-900 truncate">
                      {s.name}
                    </h4>
                    {!s.is_active && (
                      <span className="inline-flex items-center rounded-full border border-ink-800/15 bg-ink-900/5 px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-ink-900/70">
                        Inactive
                      </span>
                    )}
                  </div>
                  {s.description && (
                    <p className="mt-1 text-sm text-ink-700/75 line-clamp-2 max-w-xl">
                      {s.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-6 md:gap-10">
                  <div className="text-sm">
                    <div className="text-[10px] uppercase tracking-[0.18em] text-taupe-600">
                      Duration
                    </div>
                    <div className="text-ink-900 mt-0.5">
                      {formatDuration(s.duration_minutes)}
                    </div>
                  </div>
                  <div className="text-sm">
                    <div className="text-[10px] uppercase tracking-[0.18em] text-taupe-600">
                      Price
                    </div>
                    <div className="text-ink-900 mt-0.5">{formatPrice(s.price)}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    disabled={busy === s.id}
                    onClick={() => toggleActive(s)}
                    className={
                      'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs transition-all ' +
                      (s.is_active
                        ? 'border-ink-800/10 bg-white text-ink-900 hover:bg-ivory-100'
                        : 'border-champagne-300 bg-champagne-50 text-ink-900 hover:bg-champagne-100')
                    }
                  >
                    {s.is_active ? (
                      <>
                        <PowerOff className="h-3.5 w-3.5" /> Deactivate
                      </>
                    ) : (
                      <>
                        <Power className="h-3.5 w-3.5" /> Activate
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => openEdit(s)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-3.5 py-2 text-xs text-ivory-50 hover:bg-ink-800 transition-all"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit service' : 'New service'}
        description={
          editing
            ? 'Refine the details and update what your clients see.'
            : 'Create a new wedding planning service for the public booking page.'
        }
        size="md"
        footer={
          <>
            <button onClick={() => setOpen(false)} className="btn-ghost">
              Cancel
            </button>
            <button onClick={save} disabled={saving} className="btn-primary">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                </>
              ) : editing ? (
                'Save changes'
              ) : (
                'Create service'
              )}
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <div>
            <label className="label-field">Service name</label>
            <input
              className="input-field"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Full-Service Wedding Planning"
            />
          </div>
          <div>
            <label className="label-field">Description</label>
            <textarea
              rows={4}
              className="input-field resize-none"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="A short, warm description of what this service includes."
            />
          </div>
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="label-field">Duration (minutes)</label>
              <input
                type="number"
                min={5}
                step={5}
                className="input-field"
                value={form.duration_minutes}
                onChange={(e) =>
                  setForm({ ...form, duration_minutes: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="label-field">Price (USD)</label>
              <input
                type="number"
                min={0}
                className="input-field"
                value={form.price}
                onChange={(e) =>
                  setForm({
                    ...form,
                    price:
                      e.target.value === '' ? '' : Number(e.target.value),
                  })
                }
                placeholder="Leave blank to show 'On request'"
              />
            </div>
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="h-4 w-4 accent-ink-900"
            />
            <span className="text-sm text-ink-900">Active on public website</span>
          </label>
          {error && (
            <div className="rounded-xl border border-blush-200 bg-blush-50 px-4 py-3 text-sm text-rosegold-600">
              {error}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
