import type { AppointmentStatus } from '../../lib/types';

const styles: Record<AppointmentStatus, string> = {
  pending: 'bg-champagne-50 text-champagne-500 border-champagne-200',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  completed: 'bg-ink-900/5 text-ink-900 border-ink-900/15',
  cancelled: 'bg-blush-50 text-rosegold-500 border-blush-200',
};

const labels: Record<AppointmentStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export default function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span
      className={
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ' +
        styles[status]
      }
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {labels[status]}
    </span>
  );
}
