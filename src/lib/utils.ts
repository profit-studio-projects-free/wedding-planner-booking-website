import { format } from 'date-fns';

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'On request';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDuration(minutes: number): string {
  if (!minutes) return '—';
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hrs} hr` : `${hrs} hr ${mins} min`;
}

/** Build a real Date from a yyyy-MM-dd date string and an HH:mm[:ss] time string. */
export function combineDateAndTime(dateISO: string, timeISO: string): Date {
  const [y, m, d] = dateISO.split('-').map(Number);
  const [hh, mm] = timeISO.split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0);
}

/** Format a Date to a Supabase-compatible YYYY-MM-DD string. */
export function toDateISO(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/** Format a Date to a Supabase-compatible HH:mm:ss time string. */
export function toTimeISO(date: Date): string {
  return format(date, 'HH:mm:ss');
}

/** Format a time string (HH:mm:ss) into a friendly h:mm a label. */
export function formatTimeLabel(time: string): string {
  const [hh, mm] = time.split(':').map(Number);
  const d = new Date();
  d.setHours(hh || 0, mm || 0, 0, 0);
  return format(d, 'h:mm a');
}

export function formatDateLong(input: string | Date): string {
  const d = typeof input === 'string' ? new Date(input + 'T00:00:00') : input;
  return format(d, 'EEEE, MMMM d, yyyy');
}
