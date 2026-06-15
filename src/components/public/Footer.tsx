import { Mail, MapPin, Phone } from 'lucide-react';
import type { BusinessSettings } from '../../lib/types';

interface Props {
  settings: BusinessSettings;
}

export default function Footer({ settings }: Props) {
  return (
    <footer className="relative bg-ink-900 text-ivory-100 overflow-hidden">
      <div className="absolute -top-32 left-1/4 h-[420px] w-[420px] rounded-full bg-rosegold-500/15 blur-3xl" />
      <div className="container-page relative py-20">
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 grid place-items-center rounded-full border border-champagne-300/30">
                <span className="font-display italic text-lg text-ivory-50">A</span>
              </div>
              <div>
                <div className="font-display text-xl">{settings.business_name}</div>
                <div className="text-[10px] uppercase tracking-[0.28em] text-ivory-100/60">
                  Wedding planning studio
                </div>
              </div>
            </div>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-ivory-100/75">
              A small, design-led studio planning weddings with care — from quiet
              elopements to full-service celebrations. By appointment.
            </p>
            <a
              href="#booking"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-champagne-400 text-ink-900 px-5 py-3 text-sm font-medium hover:bg-champagne-300 transition-colors"
            >
              Reserve your consultation
            </a>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-ivory-100/60">
              Studio
            </h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a href="#services" className="hover:text-champagne-300 transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="#story" className="hover:text-champagne-300 transition-colors">
                  Our process
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-champagne-300 transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#booking" className="hover:text-champagne-300 transition-colors">
                  Booking
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-ivory-100/60">
              Contact
            </h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-champagne-300" />
                <a
                  href={`mailto:${settings.business_email}`}
                  className="hover:text-champagne-300 transition-colors"
                >
                  {settings.business_email}
                </a>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-champagne-300" />
                <a
                  href={`tel:${settings.business_phone.replace(/[^+\d]/g, '')}`}
                  className="hover:text-champagne-300 transition-colors"
                >
                  {settings.business_phone}
                </a>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-champagne-300" />
                <span className="text-ivory-100/85">{settings.business_address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-6 border-t border-ivory-100/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs text-ivory-100/60">
          <div>© {new Date().getFullYear()} {settings.business_name}. All rights reserved.</div>
          <div className="flex items-center gap-5">
            <span>Privacy</span>
            <span>Terms</span>
            <span>Press</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
