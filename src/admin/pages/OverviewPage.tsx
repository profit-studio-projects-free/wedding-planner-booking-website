import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { format, isAfter, parseISO, startOfDay } from 'date-fns';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { Appointment, Service } from '../../lib/types';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { combineDateAndTime } from '../../lib/utils';
import { demoAppointments, demoServices } from '../../lib/demo';

interface Stats {
  upcoming: number;
  pending: number;
  completed: number;
  activeServices: number;
}

export default function OverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [upcoming, setUpcoming] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      let apptList: Appointment[];
      let svcList: Service[];
      if (!isSupabaseConfigured) {
        apptList = demoAppointments;
        svcList = demoServices;
      } else {
        const [{ data: appts }, { data: svc }] = await Promise.all([
          supabase
            .from('appointments')
            .select('*')
            .order('appointment_date', { ascending: true })
            .order('start_time', { ascending: true }),
          supabase.from('services').select('*'),
        ]);
        apptList = (appts as Appointment[]) ?? [];
        svcList = (svc as Service[]) ?? [];
      }
      setServices(svcList);

      const now = new Date();
      const today = startOfDay(now);

      const upcomingList = apptList.filter((a) => {
        if (a.status === 'cancelled' || a.status === 'completed') return false;
        const d = combineDateAndTime(a.appointment_date, a.start_time);
        return isAfter(d, now) || a.appointment_date === format(today, 'yyyy-MM-dd');
      });

      setStats({
        upcoming: upcomingList.length,
        pending: apptList.filter((a) => a.status === 'pending').length,
        completed: apptList.filter((a) => a.status === 'completed').length,
        activeServices: svcList.filter((s) => s.is_active).length,
      });

      setUpcoming(upcomingList.slice(0, 6));
      setLoading(false);
    })();
  }, []);

  const serviceMap = Object.fromEntries(services.map((s) => [s.id, s]));

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title="Welcome back to the studio."
        description="A calm look at what's happening this week, your pending requests, and active services."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <MetricCard
          label="Upcoming"
          value={stats?.upcoming ?? '—'}
          icon={CalendarCheck}
          accent="from-champagne-200 to-champagne-400"
        />
        <MetricCard
          label="Pending requests"
          value={stats?.pending ?? '—'}
          icon={Clock3}
          accent="from-blush-100 to-blush-200"
        />
        <MetricCard
          label="Completed"
          value={stats?.completed ?? '—'}
          icon={CheckCircle2}
          accent="from-emerald-100 to-emerald-200"
        />
        <MetricCard
          label="Active services"
          value={stats?.activeServices ?? '—'}
          icon={Sparkles}
          accent="from-ivory-100 to-champagne-100"
        />
      </div>

      <div className="mt-10 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-soft p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-xl text-ink-900">Upcoming appointments</h2>
              <p className="text-xs text-taupe-600 mt-1">
                Next sessions across all services
              </p>
            </div>
            <a
              href="/admin/appointments"
              className="inline-flex items-center gap-1.5 text-sm text-ink-800 hover:text-rosegold-500 transition-colors"
            >
              View all <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          {loading ? (
            <div className="py-12 grid place-items-center text-taupe-500">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : upcoming.length === 0 ? (
            <EmptyState
              title="No upcoming sessions yet"
              body="When clients reserve a consultation, it will appear here."
            />
          ) : (
            <ul className="divide-y divide-ink-800/[0.06]">
              {upcoming.map((a) => (
                <li key={a.id} className="py-4 flex items-center gap-5">
                  <DateChip iso={a.appointment_date} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink-900 truncate">{a.full_name}</span>
                      <StatusBadge status={a.status} />
                    </div>
                    <div className="text-xs text-taupe-600 mt-1 truncate">
                      {serviceMap[a.service_id]?.name ?? 'Wedding service'} ·{' '}
                      {a.start_time.slice(0, 5)} – {a.end_time.slice(0, 5)} · {a.email}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card-soft p-6 md:p-8">
          <h2 className="font-display text-xl text-ink-900">Active services</h2>
          <p className="text-xs text-taupe-600 mt-1">
            Currently bookable on the studio website
          </p>
          <ul className="mt-5 space-y-3">
            {services
              .filter((s) => s.is_active)
              .slice(0, 6)
              .map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-ink-800/[0.06] bg-ivory-50 px-4 py-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm text-ink-900 truncate">{s.name}</div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-taupe-600 mt-1">
                      {s.duration_minutes} min
                    </div>
                  </div>
                  <span className="text-sm text-ink-900">
                    {s.price != null
                      ? `$${Number(s.price).toLocaleString()}`
                      : '—'}
                  </span>
                </li>
              ))}
            {services.filter((s) => s.is_active).length === 0 && (
              <EmptyState
                title="No active services"
                body="Activate or add a service to start receiving bookings."
              />
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string | number;
  icon: any;
  accent: string;
}) {
  return (
    <div className="card-soft p-5 md:p-6 relative overflow-hidden">
      <div
        className={
          'absolute -top-10 -right-10 h-32 w-32 rounded-full opacity-50 blur-2xl bg-gradient-to-b ' +
          accent
        }
      />
      <div className="relative">
        <div className="h-9 w-9 rounded-lg bg-ivory-100 grid place-items-center text-champagne-500">
          <Icon className="h-4 w-4" />
        </div>
        <div className="mt-5 text-[10px] uppercase tracking-[0.22em] text-taupe-600">
          {label}
        </div>
        <div className="mt-1 font-display text-3xl text-ink-900">{value}</div>
      </div>
    </div>
  );
}

function DateChip({ iso }: { iso: string }) {
  const d = parseISO(iso);
  return (
    <div className="shrink-0 w-14 text-center rounded-xl border border-ink-800/[0.07] bg-white py-2">
      <div className="text-[10px] uppercase tracking-[0.2em] text-taupe-600">
        {format(d, 'MMM')}
      </div>
      <div className="font-display text-xl text-ink-900 leading-none mt-0.5">
        {format(d, 'd')}
      </div>
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="py-10 text-center">
      <div className="mx-auto h-12 w-12 rounded-full bg-ivory-100 grid place-items-center text-champagne-500">
        <Sparkles className="h-4 w-4" />
      </div>
      <div className="mt-3 font-display text-lg text-ink-900">{title}</div>
      <p className="mt-1 text-xs text-taupe-600 max-w-xs mx-auto">{body}</p>
    </div>
  );
}
