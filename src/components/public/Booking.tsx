import { useEffect, useMemo, useRef, useState } from 'react';
import {
  addDays,
  format,
  isSameDay,
  isToday,
  startOfDay,
  startOfMonth,
  startOfWeek,
  endOfMonth,
  addMonths,
  subMonths,
} from 'date-fns';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Mail,
  Phone,
  Sparkles,
  User2,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { demoAppointments, demoBlocked, demoHours } from '../../lib/demo';
import type {
  Appointment,
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from '../../lib/types';
import { buildAvailableSlots } from '../../lib/availability';
import {
  formatDateLong,
  formatDuration,
  formatPrice,
  toDateISO,
  toTimeISO,
} from '../../lib/utils';
import { imagery, resolveServiceImage } from '../../lib/imagery';

interface Props {
  services: Service[];
  settings: BusinessSettings;
  preselectedServiceId: string | null;
  clearPreselect: () => void;
}

type Step = 1 | 2 | 3 | 4;

interface FormData {
  full_name: string;
  email: string;
  phone: string;
  notes: string;
}

const initialForm: FormData = {
  full_name: '',
  email: '',
  phone: '',
  notes: '',
};

export default function Booking({
  services,
  settings,
  preselectedServiceId,
  clearPreselect,
}: Props) {
  const [step, setStep] = useState<Step>(1);
  const [service, setService] = useState<Service | null>(null);
  const [date, setDate] = useState<Date | null>(null);
  const [slot, setSlot] = useState<TimeSlot | null>(null);
  const [form, setForm] = useState<FormData>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [blocked, setBlocked] = useState<BlockedDate[]>([]);
  const [monthAppointments, setMonthAppointments] = useState<Appointment[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const [calendarMonth, setCalendarMonth] = useState<Date>(
    startOfMonth(new Date())
  );

  const sectionRef = useRef<HTMLDivElement | null>(null);

  // Preselect service from external "Book" buttons
  useEffect(() => {
    if (preselectedServiceId) {
      const found = services.find((s) => s.id === preselectedServiceId);
      if (found) {
        setService(found);
        setStep(2);
        clearPreselect();
        setTimeout(() => {
          sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
      }
    }
  }, [preselectedServiceId, services, clearPreselect]);

  // Load business hours + blocked dates once
  useEffect(() => {
    (async () => {
      if (!isSupabaseConfigured) {
        setHours(demoHours);
        setBlocked(demoBlocked);
        return;
      }
      const [{ data: bh }, { data: bd }] = await Promise.all([
        supabase.from('business_hours').select('*'),
        supabase.from('blocked_dates').select('*'),
      ]);
      setHours((bh as BusinessHour[]) ?? []);
      setBlocked((bd as BlockedDate[]) ?? []);
    })();
  }, []);

  // Load appointments overlapping the visible month + selected date
  useEffect(() => {
    (async () => {
      if (!date) return;
      if (!isSupabaseConfigured) {
        setMonthAppointments(demoAppointments);
        return;
      }
      const monthStart = toDateISO(startOfMonth(date));
      const monthEnd = toDateISO(endOfMonth(date));
      const { data } = await supabase
        .from('appointments')
        .select('id, appointment_date, start_time, end_time, status, service_id')
        .gte('appointment_date', monthStart)
        .lte('appointment_date', monthEnd);
      setMonthAppointments((data as Appointment[]) ?? []);
    })();
  }, [date]);

  const availableSlots = useMemo<TimeSlot[]>(() => {
    if (!service || !date) return [];
    return buildAvailableSlots({
      date,
      service,
      hours,
      blocked,
      appointments: monthAppointments,
      settings,
    });
  }, [service, date, hours, blocked, monthAppointments, settings]);

  // Track loading-state for slot generation visual
  useEffect(() => {
    if (!service || !date) return;
    setSlotsLoading(true);
    const t = setTimeout(() => setSlotsLoading(false), 200);
    return () => clearTimeout(t);
  }, [service, date]);

  function go(nextStep: Step) {
    setError(null);
    setStep(nextStep);
    setTimeout(() => {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }

  function chooseService(s: Service) {
    setService(s);
    setSlot(null);
    go(2);
  }

  function chooseDate(d: Date) {
    setDate(d);
    setSlot(null);
  }

  function chooseSlot(s: TimeSlot) {
    setSlot(s);
  }

  async function submit() {
    if (!service || !date || !slot) return;
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        notes: form.notes.trim() || null,
        service_id: service.id,
        appointment_date: toDateISO(slot.start),
        start_time: toTimeISO(slot.start),
        end_time: toTimeISO(slot.end),
        status: 'pending' as const,
      };
      if (!isSupabaseConfigured) {
        await new Promise((r) => setTimeout(r, 350));
        go(4);
        return;
      }
      const { error: insertError } = await supabase
        .from('appointments')
        .insert(payload);
      if (insertError) throw insertError;
      go(4);
    } catch (e: any) {
      setError(
        e?.message ??
          'We could not save your appointment. Please try again in a moment.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setStep(1);
    setService(null);
    setDate(null);
    setSlot(null);
    setForm(initialForm);
  }

  return (
    <section id="booking" className="relative py-24 md:py-32 bg-ivory-100/60">
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-32 right-1/4 h-[360px] w-[360px] rounded-full bg-blush-100/50 blur-3xl" />
      </div>

      <div className="container-page" ref={sectionRef}>
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <span className="eyebrow">Booking</span>
            <h2 className="mt-5 font-display text-4xl md:text-5xl leading-[1.05] tracking-tightest text-ink-900">
              Reserve your
              <span className="italic font-serif-soft text-rosegold-500"> planning session.</span>
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-ink-700/80">
              Choose a service, find a time that works, and share a few details.
              We'll confirm by email within one business day.
            </p>

            <div className="mt-8 overflow-hidden rounded-2xl border border-ink-800/[0.06] shadow-card">
              <img
                src={imagery.bookingAside}
                alt="Wedding planning consultation with palette swatches and notebook"
                className="h-56 w-full object-cover"
                loading="lazy"
              />
            </div>

            <div className="mt-8 space-y-4 text-sm">
              <div className="flex gap-3">
                <div className="h-8 w-8 rounded-full bg-white border border-ink-800/10 grid place-items-center">
                  <Mail className="h-3.5 w-3.5 text-champagne-500" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-taupe-600">Email</div>
                  <div className="text-ink-900">{settings.business_email}</div>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="h-8 w-8 rounded-full bg-white border border-ink-800/10 grid place-items-center">
                  <Phone className="h-3.5 w-3.5 text-champagne-500" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-taupe-600">Studio</div>
                  <div className="text-ink-900">{settings.business_phone}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="card-soft p-6 md:p-10">
              <StepIndicator step={step} />

              <div className="mt-10">
                {step === 1 && (
                  <StepService
                    services={services}
                    selected={service}
                    onChoose={chooseService}
                  />
                )}

                {step === 2 && service && (
                  <StepDateTime
                    service={service}
                    month={calendarMonth}
                    setMonth={setCalendarMonth}
                    selectedDate={date}
                    onSelectDate={chooseDate}
                    hours={hours}
                    blocked={blocked}
                    settings={settings}
                    slots={availableSlots}
                    selectedSlot={slot}
                    onSelectSlot={chooseSlot}
                    loading={slotsLoading}
                    onBack={() => go(1)}
                    onNext={() => go(3)}
                  />
                )}

                {step === 3 && service && date && slot && (
                  <StepDetails
                    form={form}
                    setForm={setForm}
                    service={service}
                    slot={slot}
                    onBack={() => go(2)}
                    onSubmit={submit}
                    submitting={submitting}
                    error={error}
                  />
                )}

                {step === 4 && service && slot && (
                  <StepSuccess
                    fullName={form.full_name}
                    email={form.email}
                    service={service}
                    slot={slot}
                    onReset={reset}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Step indicator ---------- */
function StepIndicator({ step }: { step: Step }) {
  const items = [
    { n: 1, label: 'Service' },
    { n: 2, label: 'Date & time' },
    { n: 3, label: 'Your details' },
    { n: 4, label: 'Confirmation' },
  ];
  return (
    <div className="flex items-center gap-4 md:gap-6 overflow-x-auto">
      {items.map((it, i) => {
        const active = step === it.n;
        const done = step > it.n;
        return (
          <div key={it.n} className="flex items-center gap-3 md:gap-4 shrink-0">
            <div
              className={
                'h-8 w-8 rounded-full grid place-items-center text-xs font-medium border transition-all ' +
                (done
                  ? 'bg-ink-900 text-ivory-50 border-ink-900'
                  : active
                  ? 'bg-champagne-300 text-ink-900 border-champagne-400 shadow-soft'
                  : 'bg-white text-taupe-500 border-ink-800/10')
              }
            >
              {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : it.n}
            </div>
            <div
              className={
                'text-xs uppercase tracking-[0.18em] whitespace-nowrap ' +
                (active ? 'text-ink-900' : 'text-taupe-600')
              }
            >
              {it.label}
            </div>
            {i < items.length - 1 && (
              <div className="hidden md:block h-px w-10 bg-ink-800/10" />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Step 1: Service ---------- */
function StepService({
  services,
  selected,
  onChoose,
}: {
  services: Service[];
  selected: Service | null;
  onChoose: (s: Service) => void;
}) {
  const active = services.filter((s) => s.is_active);
  if (active.length === 0) {
    return (
      <div className="py-12 text-center text-ink-700/70">
        <p>No services are currently available. Please check back soon.</p>
      </div>
    );
  }
  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h3 className="font-display text-2xl text-ink-900">
          Choose a wedding planning service
        </h3>
        <p className="mt-1 text-sm text-ink-700/70">
          You can always change this later in the conversation.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {active.map((s) => {
          const isActive = selected?.id === s.id;
          return (
            <button
              key={s.id}
              onClick={() => onChoose(s)}
              className={
                'group text-left rounded-2xl border bg-white overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft ' +
                (isActive
                  ? 'border-champagne-400 shadow-soft ring-2 ring-champagne-300/30'
                  : 'border-ink-800/[0.08]')
              }
            >
              <div className="relative h-32">
                <img
                  src={resolveServiceImage(s.name)}
                  alt={s.name}
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-900/45 via-transparent to-transparent" />
                <div className="absolute right-3 bottom-3 chip bg-white/85">
                  <Clock className="h-3 w-3 text-champagne-500" />
                  {formatDuration(s.duration_minutes)}
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h4 className="font-display text-lg text-ink-900">{s.name}</h4>
                  <span className="text-sm font-medium text-ink-900">
                    {formatPrice(s.price)}
                  </span>
                </div>
                {s.description && (
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ink-700/75 line-clamp-3">
                    {s.description}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Step 2: Date & time ---------- */
function StepDateTime({
  service,
  month,
  setMonth,
  selectedDate,
  onSelectDate,
  hours,
  blocked,
  settings,
  slots,
  selectedSlot,
  onSelectSlot,
  loading,
  onBack,
  onNext,
}: {
  service: Service;
  month: Date;
  setMonth: (d: Date) => void;
  selectedDate: Date | null;
  onSelectDate: (d: Date) => void;
  hours: BusinessHour[];
  blocked: BlockedDate[];
  settings: BusinessSettings;
  slots: TimeSlot[];
  selectedSlot: TimeSlot | null;
  onSelectSlot: (s: TimeSlot) => void;
  loading: boolean;
  onBack: () => void;
  onNext: () => void;
}) {
  const today = startOfDay(new Date());
  const earliest = addDays(
    today,
    Math.ceil((settings?.booking_notice_hours ?? 0) / 24)
  );

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
    const arr: Date[] = [];
    for (let i = 0; i < 42; i++) arr.push(addDays(start, i));
    return arr;
  }, [month]);

  function isAvailableDay(d: Date): boolean {
    if (d < earliest) return false;
    const iso = toDateISO(d);
    if (blocked.some((b) => b.blocked_date === iso)) return false;
    const hour = hours.find((h) => h.weekday === d.getDay());
    return !!hour?.is_open;
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h3 className="font-display text-2xl text-ink-900">Choose a date and time</h3>
          <p className="mt-1 text-sm text-ink-700/70">
            For <span className="text-ink-900">{service.name}</span> ·{' '}
            {formatDuration(service.duration_minutes)}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Calendar */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-ink-800/[0.07] bg-ivory-50/70 p-5">
            <div className="flex items-center justify-between mb-5">
              <button
                onClick={() => setMonth(subMonths(month, 1))}
                className="h-9 w-9 grid place-items-center rounded-full border border-ink-800/10 bg-white hover:bg-ivory-100 transition-colors"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="font-display text-lg text-ink-900">
                {format(month, 'MMMM yyyy')}
              </div>
              <button
                onClick={() => setMonth(addMonths(month, 1))}
                className="h-9 w-9 grid place-items-center rounded-full border border-ink-800/10 bg-white hover:bg-ivory-100 transition-colors"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-[10px] uppercase tracking-[0.2em] text-taupe-500 mb-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d} className="text-center py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {days.map((d) => {
                const inMonth = d.getMonth() === month.getMonth();
                const available = inMonth && isAvailableDay(d);
                const selected = selectedDate && isSameDay(d, selectedDate);
                const todayMark = isToday(d);
                return (
                  <button
                    key={d.toISOString()}
                    disabled={!available}
                    onClick={() => onSelectDate(d)}
                    className={
                      'aspect-square rounded-xl text-sm relative transition-all duration-200 ' +
                      (selected
                        ? 'bg-ink-900 text-ivory-50 shadow-soft'
                        : available
                        ? 'bg-white hover:bg-champagne-50 text-ink-900 border border-ink-800/[0.05]'
                        : 'text-taupe-400/60 cursor-not-allowed') +
                      (!inMonth ? ' opacity-30' : '')
                    }
                  >
                    <span>{format(d, 'd')}</span>
                    {todayMark && !selected && (
                      <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-rosegold-500" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center gap-4 text-[11px] text-taupe-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-ink-900" /> Selected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rosegold-500" /> Today
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-taupe-400/40" /> Unavailable
              </span>
            </div>
          </div>
        </div>

        {/* Time slots */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-ink-800/[0.07] bg-white p-5 h-full flex flex-col">
            <div className="flex items-center gap-2 mb-4 text-sm text-ink-900">
              <Clock className="h-4 w-4 text-champagne-500" />
              <span className="font-medium">
                {selectedDate
                  ? format(selectedDate, 'EEEE, MMMM d')
                  : 'Pick a date'}
              </span>
            </div>

            {!selectedDate ? (
              <div className="flex-1 grid place-items-center text-center text-sm text-ink-700/60 py-10">
                Select an open date on the calendar to see available times.
              </div>
            ) : loading ? (
              <div className="flex-1 grid place-items-center py-10 text-taupe-500">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : slots.length === 0 ? (
              <div className="flex-1 grid place-items-center text-center text-sm text-ink-700/65 py-10">
                No times available for this date. Please choose another day.
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
                {slots.map((s) => {
                  const active = selectedSlot?.start.getTime() === s.start.getTime();
                  return (
                    <button
                      key={s.start.toISOString()}
                      onClick={() => onSelectSlot(s)}
                      className={
                        'rounded-lg border px-2 py-2.5 text-sm transition-all ' +
                        (active
                          ? 'bg-ink-900 text-ivory-50 border-ink-900 shadow-soft'
                          : 'bg-white text-ink-900 border-ink-800/[0.08] hover:border-champagne-400 hover:bg-champagne-50')
                      }
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                onClick={onBack}
                className="inline-flex items-center gap-2 text-sm text-ink-700 hover:text-ink-900"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <button
                disabled={!selectedSlot}
                onClick={onNext}
                className="btn-primary disabled:bg-ink-800/40"
              >
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Step 3: Details ---------- */
function StepDetails({
  form,
  setForm,
  service,
  slot,
  onBack,
  onSubmit,
  submitting,
  error,
}: {
  form: FormData;
  setForm: (f: FormData) => void;
  service: Service;
  slot: TimeSlot;
  onBack: () => void;
  onSubmit: () => void;
  submitting: boolean;
  error: string | null;
}) {
  const canSubmit =
    form.full_name.trim().length > 1 &&
    /\S+@\S+\.\S+/.test(form.email) &&
    form.phone.trim().length > 3 &&
    !submitting;

  return (
    <div className="animate-fade-in grid lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7">
        <h3 className="font-display text-2xl text-ink-900">Your details</h3>
        <p className="mt-1 text-sm text-ink-700/70">
          We'll use this to confirm your appointment and reach you before the session.
        </p>

        <div className="mt-7 space-y-5">
          <Field
            id="full_name"
            label="Full name"
            icon={<User2 className="h-4 w-4" />}
            value={form.full_name}
            onChange={(v) => setForm({ ...form, full_name: v })}
            placeholder="Iris Halloway"
            autoComplete="name"
          />
          <div className="grid sm:grid-cols-2 gap-5">
            <Field
              id="email"
              label="Email"
              icon={<Mail className="h-4 w-4" />}
              value={form.email}
              type="email"
              onChange={(v) => setForm({ ...form, email: v })}
              placeholder="you@example.com"
              autoComplete="email"
            />
            <Field
              id="phone"
              label="Phone"
              icon={<Phone className="h-4 w-4" />}
              value={form.phone}
              type="tel"
              onChange={(v) => setForm({ ...form, phone: v })}
              placeholder="+1 (415) 555-0148"
              autoComplete="tel"
            />
          </div>
          <div>
            <label htmlFor="notes" className="label-field">
              Notes for the planner (optional)
            </label>
            <textarea
              id="notes"
              rows={4}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input-field resize-none"
              placeholder="Wedding date, venue, guest count, or anything you'd like us to know."
            />
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-blush-200 bg-blush-50 px-4 py-3 text-sm text-rosegold-600">
            {error}
          </div>
        )}

        <div className="mt-7 flex items-center justify-between gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm text-ink-700 hover:text-ink-900"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button
            disabled={!canSubmit}
            onClick={onSubmit}
            className="btn-gold disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Reserving…
              </>
            ) : (
              <>
                Reserve appointment
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      <div className="lg:col-span-5">
        <Summary service={service} slot={slot} />
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  icon,
  value,
  onChange,
  type = 'text',
  placeholder,
  autoComplete,
}: {
  id: string;
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="label-field">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe-500">
          {icon}
        </span>
        <input
          id={id}
          type={type}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input-field pl-10"
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}

function Summary({ service, slot }: { service: Service; slot: TimeSlot }) {
  return (
    <div className="rounded-2xl border border-ink-800/[0.07] bg-gradient-to-b from-ivory-50 to-ivory-100 overflow-hidden">
      <div className="relative h-32">
        <img
          src={resolveServiceImage(service.name)}
          alt={service.name}
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/55 to-transparent" />
        <div className="absolute left-4 bottom-3 right-4 text-ivory-50">
          <div className="text-[10px] uppercase tracking-[0.24em] opacity-80">
            Appointment summary
          </div>
          <div className="font-display text-xl">{service.name}</div>
        </div>
      </div>
      <div className="p-5 space-y-3 text-sm text-ink-800/85">
        <SummaryRow
          label="Date"
          value={format(slot.start, 'EEEE, MMMM d, yyyy')}
        />
        <SummaryRow
          label="Time"
          value={`${format(slot.start, 'h:mm a')} – ${format(slot.end, 'h:mm a')}`}
        />
        <SummaryRow label="Duration" value={formatDuration(service.duration_minutes)} />
        <SummaryRow label="Investment" value={formatPrice(service.price)} />
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-ink-800/[0.05] pb-2 last:border-none last:pb-0">
      <span className="text-[11px] uppercase tracking-[0.18em] text-taupe-600">
        {label}
      </span>
      <span className="text-right text-ink-900">{value}</span>
    </div>
  );
}

/* ---------- Step 4: Success ---------- */
function StepSuccess({
  fullName,
  email,
  service,
  slot,
  onReset,
}: {
  fullName: string;
  email: string;
  service: Service;
  slot: TimeSlot;
  onReset: () => void;
}) {
  return (
    <div className="animate-fade-up text-center">
      <div className="mx-auto h-16 w-16 rounded-full bg-gradient-to-b from-champagne-200 to-champagne-400 grid place-items-center text-ink-900 shadow-soft">
        <CalendarCheck2 className="h-7 w-7" />
      </div>
      <h3 className="mt-6 font-display text-3xl md:text-4xl text-ink-900">
        Your appointment is reserved.
      </h3>
      <p className="mt-3 text-[15px] text-ink-700/80 max-w-lg mx-auto">
        Thank you, {fullName || 'friend'}. A confirmation will follow at{' '}
        <span className="text-ink-900">{email}</span> within one business day.
      </p>

      <div className="mt-9 max-w-xl mx-auto card-soft p-6 text-left">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-taupe-600">
          <Sparkles className="h-3.5 w-3.5 text-champagne-500" />
          Appointment details
        </div>
        <div className="mt-4 grid grid-cols-2 gap-y-3 text-sm">
          <div className="text-taupe-600">Service</div>
          <div className="text-right text-ink-900">{service.name}</div>
          <div className="text-taupe-600">Date</div>
          <div className="text-right text-ink-900">
            {formatDateLong(slot.start)}
          </div>
          <div className="text-taupe-600">Time</div>
          <div className="text-right text-ink-900">
            {format(slot.start, 'h:mm a')} – {format(slot.end, 'h:mm a')}
          </div>
          <div className="text-taupe-600">Duration</div>
          <div className="text-right text-ink-900">
            {formatDuration(service.duration_minutes)}
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-3">
        <button onClick={onReset} className="btn-ghost">
          Book another session
        </button>
      </div>
    </div>
  );
}
