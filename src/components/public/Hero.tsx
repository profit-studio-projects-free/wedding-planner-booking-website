import { ArrowRight, Sparkles } from 'lucide-react';
import { imagery } from '../../lib/imagery';

export default function Hero() {
  return (
    <section id="top" className="relative pt-32 md:pt-36 pb-20 md:pb-28 overflow-hidden">
      {/* Backdrop wash */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-ivory-50 via-ivory-100 to-ivory-50" />
        <div className="absolute -top-40 -right-32 h-[520px] w-[520px] rounded-full bg-blush-100/60 blur-3xl" />
        <div className="absolute -bottom-40 -left-32 h-[480px] w-[480px] rounded-full bg-champagne-100/60 blur-3xl" />
      </div>

      <div className="container-page grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 animate-fade-up">
          <span className="eyebrow">A wedding planning studio · Est. 2014</span>
          <h1 className="mt-6 font-display text-[44px] md:text-[60px] lg:text-[72px] leading-[1.02] tracking-tightest text-ink-900">
            Weddings, gently
            <span className="block italic font-serif-soft text-rosegold-500">
              orchestrated
            </span>
            with intention.
          </h1>
          <p className="mt-7 max-w-xl text-[15.5px] leading-relaxed text-ink-700/80">
            Auroral & Vine is a full-service wedding planning studio for couples
            who want a celebration that feels considered in every small detail —
            from the first mood board to the last dance. We design, organize and
            coordinate, so the day belongs to you.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#booking" className="btn-gold group">
              Reserve your consultation
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a href="#services" className="btn-ghost">
              Explore services
            </a>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-6 max-w-md">
            {[
              { k: '120+', v: 'Weddings planned' },
              { k: '38', v: 'Trusted vendors' },
              { k: '11 yrs', v: 'In studio practice' },
            ].map((s) => (
              <div key={s.v}>
                <div className="font-display text-2xl text-ink-900">{s.k}</div>
                <div className="mt-1 text-[11px] uppercase tracking-[0.18em] text-taupe-600">
                  {s.v}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative">
            <div className="relative overflow-hidden rounded-[28px] shadow-soft animate-fade-up">
              <img
                src={imagery.hero.primary}
                alt="An elegant wedding tablescape with candles, florals and refined place settings"
                className="h-[520px] md:h-[600px] w-full object-cover"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/30 via-transparent to-transparent" />
              <div className="absolute left-6 bottom-6 right-6 flex items-end justify-between">
                <div className="chip bg-white/80 backdrop-blur">
                  <Sparkles className="h-3 w-3 text-champagne-500" />
                  Now booking 2026 & 2027 celebrations
                </div>
              </div>
            </div>

            {/* Floating side images */}
            <div className="hidden md:block absolute -left-10 bottom-10 w-44 rotate-[-4deg] overflow-hidden rounded-2xl border border-ivory-50 shadow-card animate-fade-up">
              <img
                src={imagery.hero.side1}
                alt="Wedding stationery and refined invitation details"
                className="h-40 w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="hidden md:block absolute -right-6 top-10 w-40 rotate-[4deg] overflow-hidden rounded-2xl border border-ivory-50 shadow-card animate-fade-up">
              <img
                src={imagery.hero.side2}
                alt="A ceremony aisle setup at golden hour"
                className="h-36 w-full object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Marquee whisper */}
      <div className="mt-16 md:mt-24">
        <div className="container-page">
          <div className="divider-gold" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-10 pt-6 text-[11px] uppercase tracking-[0.28em] text-taupe-600">
            <span>Design-led planning</span>
            <span>Vendor curation</span>
            <span>Day-of coordination</span>
            <span>Elopements & micro weddings</span>
          </div>
        </div>
      </div>
    </section>
  );
}
