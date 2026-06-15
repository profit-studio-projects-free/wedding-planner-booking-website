import { useEffect, useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { Loader2, Search, Sparkles, Mail, Phone, NotebookText } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { Appointment, AppointmentStatus, Service } from '../../lib/types';
import { demoAppointments, demoServices } from '../../lib/demo';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';

const statuses: { label: string; value: AppointmentStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
];

export default function AppointmentsPage() {
  const [appts, setAppts] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<AppointmentStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    if (!isSupabaseConfigured) {
      setAppts(
        [...demoAppointments].sort((x, y) =>
          y.appointment_date.localeCompare(x.appointment_date)
        )
      );
      setServices(demoServices);
      setLoading(false);
      return;
    }
    const [{ data: a }, { data: s }] = await Promise.all([
      supabase
        .from('appointments')
        .select('*')
        .order('appointment_date', { ascending: false })
        .order('start_time', { ascending: false }),
      supabase.from('services').select('*'),
    ]);
    setAppts((a as Appointment[]) ?? []);
    setServices((s as Service[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const serviceMap = useMemo(
    () => Object.fromEntries(services.map((s) => [s.id, s])),
    [services]
  );

  const filtered = useMemo(() => {
    let list = appts;
    if (filter !== 'all') list = list.filter((a) => a.status === filter);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (a) =>
          a.full_name.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q) ||
          (serviceMap[a.service_id]?.name?.toLowerCase().includes(q) ?? false)
      );
    }
    return list;
  }, [appts, filter, query, serviceMap]);

  async function setStatus(id: string, status: AppointmentStatus) {
    setBusy(id);
    if (!isSupabaseConfigured) {
      await new Promise((r) => setTimeout(r, 200));
      setAppts((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      setSelected((cur) => (cur && cur.id === id ? { ...cur, status } : cur));
      setBusy(null);
      return;
    }
    const { error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id);
    setBusy(null);
    if (!error) {
      setAppts((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      setSelected((cur) => (cur && cur.id === id ? { ...cur, status } : cur));
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Appointments"
        title="Bookings & client requests"
        description="Review every appointment, update its status, and respond to incoming requests."
      />

      <div className="card-soft p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-taupe-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, phone, service…"
            className="input-field pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {statuses.map((s) => (
            <button
              key={s.value}
              onClick={() => setFilter(s.value)}
              className={
                'rounded-full px-4 py-2 text-xs font-medium border transition-all ' +
                (filter === s.value
                  ? 'bg-ink-900 text-ivory-50 border-ink-900'
                  : 'bg-white text-ink-800/80 border-ink-800/10 hover:bg-ivory-100')
              }
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card-soft overflow-hidden">
        {loading ? (
          <div className="py-20 grid place-items-center text-taupe-500">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <div className="mx-auto h-12 w-12 rounded-full bg-ivory-100 grid place-items-center text-champagne-500">
              <Sparkles className="h-4 w-4" />
            </div>
            <p className="mt-3 font-display text-lg text-ink-900">
              No appointments match this view.
            </p>
            <p className="mt-1 text-sm text-taupe-600">
              Try clearing your filter or search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-[0.18em] text-taupe-600 border-b border-ink-800/[0.07]">
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Service</th>
                  <th className="px-5 py-3 font-medium">When</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-800/[0.05]">
                {filtered.map((a) => (
                  <tr
                    key={a.id}
                    className="hover:bg-ivory-100/60 transition-colors cursor-pointer"
                    onClick={() => setSelected(a)}
                  >
                    <td className="px-5 py-4">
                      <div className="text-ink-900">{a.full_name}</div>
                      <div className="text-xs text-taupe-600 mt-0.5">{a.email}</div>
                    </td>
                    <td className="px-5 py-4 text-ink-800/85">
                      {serviceMap[a.service_id]?.name ?? '—'}
                    </td>
                    <td className="px-5 py-4 text-ink-800/85">
                      <div>{format(parseISO(a.appointment_date), 'EEE, MMM d, yyyy')}</div>
                      <div className="text-xs text-taupe-600 mt-0.5">
                        {a.start_time.slice(0, 5)} – {a.end_time.slice(0, 5)}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected(a);
                        }}
                        className="text-xs uppercase tracking-[0.18em] text-ink-800/80 hover:text-rosegold-500"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <Drawer
          appointment={selected}
          service={serviceMap[selected.service_id]}
          onClose={() => setSelected(null)}
          onSetStatus={(status) => setStatus(selected.id, status)}
          busy={busy === selected.id}
        />
      )}
    </div>
  );
}

function Drawer({
  appointment,
  service,
  onClose,
  onSetStatus,
  busy,
}: {
  appointment: Appointment;
  service: Service | undefined;
  onClose: () => void;
  onSetStatus: (s: AppointmentStatus) => void;
  busy: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={onClose} />
      <aside className="relative h-full w-full max-w-md bg-white border-l border-ink-800/[0.06] shadow-soft overflow-y-auto animate-fade-in">
        <div className="px-7 py-6 border-b border-ink-800/[0.06] flex items-start justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-taupe-600">
              Appointment
            </div>
            <div className="font-display text-2xl text-ink-900 mt-1">
              {appointment.full_name}
            </div>
            <div className="mt-2">
              <StatusBadge status={appointment.status} />
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-xs uppercase tracking-[0.18em] text-taupe-600 hover:text-ink-900"
          >
            Close
          </button>
        </div>

        <div className="px-7 py-6 space-y-5 text-sm">
          <Row label="Service" value={service?.name ?? '—'} />
          <Row
            label="Date & time"
            value={`${format(parseISO(appointment.appointment_date), 'EEEE, MMMM d, yyyy')} · ${appointment.start_time.slice(0, 5)} – ${appointment.end_time.slice(0, 5)}`}
          />
          <Row
            label="Email"
            value={
              <a
                href={`mailto:${appointment.email}`}
                className="inline-flex items-center gap-2 text-ink-900 hover:text-rosegold-500"
              >
                <Mail className="h-4 w-4" /> {appointment.email}
              </a>
            }
          />
          <Row
            label="Phone"
            value={
              <a
                href={`tel:${appointment.phone}`}
                className="inline-flex items-center gap-2 text-ink-900 hover:text-rosegold-500"
              >
                <Phone className="h-4 w-4" /> {appointment.phone}
              </a>
            }
          />

          <div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-taupe-600 mb-2 flex items-center gap-2">
              <NotebookText className="h-3.5 w-3.5" />
              Notes
            </div>
            <div className="rounded-xl border border-ink-800/[0.06] bg-ivory-50 px-4 py-3 text-sm text-ink-900 min-h-[80px]">
              {appointment.notes?.trim() || (
                <span className="text-taupe-600 italic">No notes added.</span>
              )}
            </div>
          </div>
        </div>

        <div className="px-7 py-6 border-t border-ink-800/[0.06]">
          <div className="text-[11px] uppercase tracking-[0.22em] text-taupe-600 mb-3">
            Update status
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['pending', 'confirmed', 'completed', 'cancelled'] as AppointmentStatus[]).map(
              (s) => {
                const active = appointment.status === s;
                return (
                  <button
                    key={s}
                    disabled={busy || active}
                    onClick={() => onSetStatus(s)}
                    className={
                      'rounded-xl px-4 py-3 text-sm font-medium border transition-all capitalize ' +
                      (active
                        ? 'bg-ink-900 text-ivory-50 border-ink-900'
                        : 'bg-white text-ink-800 border-ink-800/10 hover:bg-ivory-100')
                    }
                  >
                    {s}
                  </button>
                );
              }
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-ink-800/[0.05] pb-3 last:border-none">
      <span className="text-[11px] uppercase tracking-[0.18em] text-taupe-600 mt-0.5">
        {label}
      </span>
      <span className="text-right text-ink-900">{value}</span>
    </div>
  );
}
