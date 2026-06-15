import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import type { BusinessSettings } from '../../lib/types';

interface Props {
  settings: BusinessSettings;
}

const links = [
  { href: '#services', label: 'Services' },
  { href: '#story', label: 'Our Process' },
  { href: '#about', label: 'Studio' },
  { href: '#booking', label: 'Booking' },
];

export default function Navbar({ settings }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={
        'fixed inset-x-0 top-0 z-50 transition-all duration-500 ' +
        (scrolled
          ? 'bg-ivory-50/85 backdrop-blur-xl border-b border-ink-800/[0.06]'
          : 'bg-transparent')
      }
    >
      <div className="container-page flex h-20 items-center justify-between">
        <a href="#top" className="group flex items-center gap-3">
          <div className="relative h-10 w-10 grid place-items-center rounded-full border border-champagne-300/60 bg-ivory-50">
            <span className="font-display text-lg italic text-ink-900">A</span>
            <span className="absolute -bottom-1 -right-1 h-2 w-2 rounded-full bg-champagne-400" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg tracking-tightest text-ink-900">
              {settings.business_name}
            </div>
            <div className="text-[10px] uppercase tracking-[0.28em] text-taupe-500">
              Wedding Planning Studio
            </div>
          </div>
        </a>

        <nav className="hidden md:flex items-center gap-9">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="relative text-sm text-ink-800/80 hover:text-ink-900 transition-colors after:absolute after:left-0 after:-bottom-1.5 after:h-px after:w-0 after:bg-champagne-400 after:transition-all hover:after:w-full"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/admin"
            className="text-xs uppercase tracking-[0.18em] text-taupe-600 hover:text-ink-900 transition-colors"
          >
            Studio Login
          </Link>
          <a href="#booking" className="btn-gold">
            Book Consultation
          </a>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden grid place-items-center h-10 w-10 rounded-full border border-ink-800/10 bg-white/70"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-ink-800/[0.06] bg-ivory-50/95 backdrop-blur-xl animate-fade-in">
          <div className="container-page py-6 space-y-4">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="block text-base text-ink-900"
              >
                {l.label}
              </a>
            ))}
            <div className="flex items-center gap-3 pt-3">
              <a href="#booking" onClick={() => setOpen(false)} className="btn-gold flex-1">
                Book Consultation
              </a>
              <Link
                to="/admin"
                className="btn-ghost"
                onClick={() => setOpen(false)}
              >
                Studio Login
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
