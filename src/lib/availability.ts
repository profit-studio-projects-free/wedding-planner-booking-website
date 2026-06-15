import { addMinutes, format, isBefore } from 'date-fns';
import type {
  Appointment,
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from './types';
import { combineDateAndTime, toDateISO } from './utils';

interface BuildSlotsArgs {
  date: Date;
  service: Service;
  hours: BusinessHour[];
  blocked: BlockedDate[];
  appointments: Appointment[];
  settings: BusinessSettings | null;
}

/**
 * Generate normalized time slots for a given date and service, respecting
 * business hours, slot interval, booking notice, blocked dates and existing
 * (non-cancelled) appointments.
 */
export function buildAvailableSlots({
  date,
  service,
  hours,
  blocked,
  appointments,
  settings,
}: BuildSlotsArgs): TimeSlot[] {
  if (!service) return [];

  const dateISO = toDateISO(date);
  if (blocked.some((b) => b.blocked_date === dateISO)) return [];

  const weekday = date.getDay();
  const hour = hours.find((h) => h.weekday === weekday);
  if (!hour || !hour.is_open) return [];

  const interval = Math.max(5, settings?.slot_interval_minutes ?? 30);
  const notice = Math.max(0, settings?.booking_notice_hours ?? 0);
  const duration = Math.max(5, service.duration_minutes);

  const dayStart = combineDateAndTime(dateISO, hour.start_time);
  const dayEnd = combineDateAndTime(dateISO, hour.end_time);

  const minBookable = addMinutes(new Date(), notice);

  const dayAppointments = appointments.filter(
    (a) =>
      a.appointment_date === dateISO &&
      a.status !== 'cancelled'
  );

  const slots: TimeSlot[] = [];
  let cursor = new Date(dayStart);

  while (true) {
    const slotEnd = addMinutes(cursor, duration);
    if (slotEnd > dayEnd) break;

    // Respect booking notice
    const passesNotice = !isBefore(cursor, minBookable);

    if (passesNotice) {
      const overlaps = dayAppointments.some((appt) => {
        const existingStart = combineDateAndTime(
          appt.appointment_date,
          appt.start_time
        );
        const existingEnd = combineDateAndTime(
          appt.appointment_date,
          appt.end_time
        );
        return cursor < existingEnd && slotEnd > existingStart;
      });

      if (!overlaps) {
        slots.push({
          start: new Date(cursor),
          end: new Date(slotEnd),
          label: format(cursor, 'h:mm a'),
        });
      }
    }

    cursor = addMinutes(cursor, interval);
  }

  return slots;
}
