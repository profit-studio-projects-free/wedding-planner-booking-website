import { addDays, format } from 'date-fns';
import type {
  Appointment,
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
} from './types';

const today = new Date();
const isoNow = today.toISOString();
const isoDate = (offset: number) => format(addDays(today, offset), 'yyyy-MM-dd');

export const demoSettings: BusinessSettings = {
  id: 'demo-settings',
  business_name: 'Auroral & Vine',
  business_email: 'hello@auroralandvine.co',
  business_phone: '+1 (415) 555-0148',
  business_address: '210 Linden Lane, Studio 4 — Sausalito, CA',
  slot_interval_minutes: 30,
  booking_notice_hours: 24,
  created_at: isoNow,
};

export const demoServices: Service[] = [
  {
    id: 'demo-svc-1',
    name: 'Wedding Planning Consultation',
    description:
      'A 60-minute discovery session to discuss your wedding vision, planning needs, and how our studio can help.',
    duration_minutes: 60,
    price: 150,
    is_active: true,
    created_at: isoNow,
  },
  {
    id: 'demo-svc-2',
    name: 'Full-Service Wedding Planning',
    description:
      'End-to-end planning, design and coordination — from the first mood board to the last dance. Booked by application.',
    duration_minutes: 90,
    price: 9500,
    is_active: true,
    created_at: isoNow,
  },
  {
    id: 'demo-svc-3',
    name: 'Wedding Design Session',
    description:
      'A focused styling session to refine palette, florals, stationery and tablescape direction.',
    duration_minutes: 75,
    price: 850,
    is_active: true,
    created_at: isoNow,
  },
  {
    id: 'demo-svc-4',
    name: 'Day-of Wedding Coordination',
    description:
      'A calm, organized hand on the wedding day. Timeline, vendor liaison, and on-site coordination.',
    duration_minutes: 60,
    price: 2400,
    is_active: true,
    created_at: isoNow,
  },
  {
    id: 'demo-svc-5',
    name: 'Elopement Planning Session',
    description:
      'An intimate planning conversation for couples designing a thoughtful elopement or micro wedding.',
    duration_minutes: 45,
    price: 350,
    is_active: true,
    created_at: isoNow,
  },
  {
    id: 'demo-svc-6',
    name: 'Vendor Coordination Consultation',
    description:
      'Curated introductions to our trusted florists, photographers, stationers and venues.',
    duration_minutes: 60,
    price: null,
    is_active: false,
    created_at: isoNow,
  },
];

export const demoHours: BusinessHour[] = [0, 1, 2, 3, 4, 5, 6].map((d) => ({
  id: `demo-hour-${d}`,
  weekday: d,
  is_open: d !== 0,
  start_time: '09:00:00',
  end_time: d === 6 ? '16:00:00' : '18:00:00',
}));

export const demoBlocked: BlockedDate[] = [
  {
    id: 'demo-block-1',
    blocked_date: isoDate(12),
    reason: 'Studio retreat',
    created_at: isoNow,
  },
];

export const demoAppointments: Appointment[] = [
  {
    id: 'demo-appt-1',
    full_name: 'Sophie Tran',
    email: 'sophie@example.com',
    phone: '+1 (415) 555-0188',
    service_id: 'demo-svc-1',
    appointment_date: isoDate(3),
    start_time: '10:00:00',
    end_time: '11:00:00',
    status: 'confirmed',
    notes: 'Looking for a coastal venue near SF, ~80 guests.',
    created_at: isoNow,
  },
  {
    id: 'demo-appt-2',
    full_name: 'Marcus & Elena Hayes',
    email: 'hayes.wedding@example.com',
    phone: '+1 (212) 555-0142',
    service_id: 'demo-svc-2',
    appointment_date: isoDate(5),
    start_time: '14:30:00',
    end_time: '16:00:00',
    status: 'pending',
    notes: 'Spring 2027 — full-service planning inquiry.',
    created_at: isoNow,
  },
  {
    id: 'demo-appt-3',
    full_name: 'Amelia Whitfield',
    email: 'amelia.w@example.com',
    phone: '+1 (646) 555-0117',
    service_id: 'demo-svc-3',
    appointment_date: isoDate(-2),
    start_time: '11:00:00',
    end_time: '12:15:00',
    status: 'completed',
    notes: null,
    created_at: isoNow,
  },
  {
    id: 'demo-appt-4',
    full_name: 'Jules Okonkwo',
    email: 'jules@example.com',
    phone: '+1 (415) 555-0166',
    service_id: 'demo-svc-5',
    appointment_date: isoDate(7),
    start_time: '13:00:00',
    end_time: '13:45:00',
    status: 'pending',
    notes: 'Sonoma elopement, late summer.',
    created_at: isoNow,
  },
];
