import { useState, type ReactNode } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarX,
  Clock,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import OverviewPage from './pages/OverviewPage';
import AppointmentsPage from './pages/AppointmentsPage';
import ServicesPage from './pages/ServicesPage';
import BusinessHoursPage from './pages/BusinessHoursPage';
import BlockedDatesPage from './pages/BlockedDatesPage';
import SettingsPage from './pages/SettingsPage';

const navItems = [
  { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/appointments', label: 'Appointments', icon: CalendarCheck },
  { to: '/admin/services', label: 'Services', icon: ListChecks },
  { to: '/admin/hours', label: 'Business Hours', icon: Clock },
  { to: '/admin/blocked', label: 'Blocked Dates', icon: CalendarX },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

interface Props {
  email?: string | null;
  onSignOut: () => Promise<void>;
}

export default function AdminLayout({ email, onSignOut }: Props) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-ivory-50 text-ink-900">
      {/* Mobile topbar */}
      <header className="lg:hidden sticky top-0 z-30 bg-ivory-50/90 backdrop-blur border-b border-ink-800/[0.06]">
        <div className="flex items-center justify-between px-5 h-16">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full border border-champagne-300/60 grid place-items-center">
              <span className="font-display italic">A</span>
            </div>
            <div>
              <div className="font-display text-base leading-none">Studio</div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-taupe-600 mt-1">
                Dashboard
              </div>
            </div>
          </div>
          <button
            onClick={() => setOpen((v) => !v)}
            className="h-10 w-10 grid place-items-center rounded-full border border-ink-800/10"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <Sidebar
          open={open}
          onClose={() => setOpen(false)}
          email={email}
          onSignOut={onSignOut}
        />

        {/* Page */}
        <main key={location.pathname} className="flex-1 min-w-0 animate-fade-in">
          <div className="px-6 md:px-10 py-8 md:py-12 max-w-[1280px] mx-auto">
            <Routes>
              <Route index element={<OverviewPage />} />
              <Route path="appointments" element={<AppointmentsPage />} />
              <Route path="services" element={<ServicesPage />} />
              <Route path="hours" element={<BusinessHoursPage />} />
              <Route path="blocked" element={<BlockedDatesPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

function Sidebar({
  open,
  onClose,
  email,
  onSignOut,
}: {
  open: boolean;
  onClose: () => void;
  email?: string | null;
  onSignOut: () => Promise<void>;
}) {
  return (
    <>
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-ink-900/50"
          onClick={onClose}
        />
      )}
      <aside
        className={
          'fixed lg:sticky lg:top-0 left-0 top-0 z-40 h-screen w-72 shrink-0 bg-white border-r border-ink-800/[0.06] transition-transform duration-300 ' +
          (open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0')
        }
      >
        <div className="h-full flex flex-col">
          <div className="px-6 py-7 border-b border-ink-800/[0.06]">
            <Link to="/" className="flex items-center gap-3">
              <div className="h-10 w-10 grid place-items-center rounded-full border border-champagne-300/60">
                <span className="font-display italic text-lg">A</span>
              </div>
              <div>
                <div className="font-display text-lg leading-none">Auroral & Vine</div>
                <div className="text-[10px] uppercase tracking-[0.28em] text-taupe-600 mt-1">
                  Studio dashboard
                </div>
              </div>
            </Link>
          </div>

          <nav className="px-3 py-5 flex-1 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all ' +
                  (isActive
                    ? 'bg-ivory-100 text-ink-900 shadow-[inset_0_0_0_1px_rgba(195,165,130,0.35)]'
                    : 'text-ink-800/75 hover:bg-ivory-100/70 hover:text-ink-900')
                }
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-ink-800/[0.06]">
            <Wrap>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-gradient-to-b from-champagne-200 to-champagne-400 grid place-items-center text-ink-900">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm text-ink-900 truncate">{email ?? 'Studio admin'}</div>
                  <div className="text-[10px] uppercase tracking-[0.22em] text-taupe-600">
                    Signed in
                  </div>
                </div>
              </div>
              <button
                onClick={onSignOut}
                className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-lg border border-ink-800/10 bg-white px-3 py-2 text-xs text-ink-800 hover:bg-ivory-100 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </Wrap>
          </div>
        </div>
      </aside>
    </>
  );
}

function Wrap({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-ink-800/[0.06] bg-ivory-50 p-3.5">
      {children}
    </div>
  );
}
