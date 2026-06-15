import { Award, Heart, Leaf } from 'lucide-react';
import { imagery } from '../../lib/imagery';

const values = [
  {
    icon: Heart,
    title: 'Client-first',
    body:
      'We plan around your story, your guest list, and the way you want the day to feel — not a templated formula.',
  },
  {
    icon: Leaf,
    title: 'Quietly organized',
    body:
      'Detailed timelines, vendor briefs, and contingencies — handled. You see only the calm version of it.',
  },
  {
    icon: Award,
    title: 'Vendor curation',
    body:
      'A trusted, hand-built network of florists, photographers, venues and stationers across the region.',
  },
];

export default function About() {
  return (
    <section id="about" className="relative py-24 md:py-32">
      <div className="container-page grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 order-2 lg:order-1">
          <span className="eyebrow">The studio</span>
          <h2 className="mt-5 font-display text-4xl md:text-5xl leading-[1.05] tracking-tightest text-ink-900">
            A small studio,
            <span className="italic font-serif-soft text-rosegold-500"> careful with details.</span>
          </h2>
          <p className="mt-6 text-[15.5px] leading-relaxed text-ink-700/80">
            Auroral & Vine was founded in 2014 by lead planner Iris Halloway after
            a decade of designing weddings at coastal estates and city venues. We
            keep our calendar intentionally small so every couple gets a
            considered, deeply personal planning experience — and a day that
            unfolds without surprises.
          </p>

          <div className="mt-10 space-y-5">
            {values.map((v) => (
              <div key={v.title} className="flex gap-5">
                <div className="shrink-0 mt-1 h-10 w-10 rounded-full bg-ivory-100 grid place-items-center text-champagne-500 border border-champagne-300/50">
                  <v.icon className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-display text-lg text-ink-900">
                    {v.title}
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-ink-700/75">
                    {v.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2">
          <div className="relative">
            <div className="overflow-hidden rounded-[28px] shadow-soft">
              <img
                src={imagery.about.portrait}
                alt="A wedding planner reviewing a detailed timeline and mood board at her studio desk"
                className="h-[520px] w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="hidden md:block absolute -bottom-10 -left-10 w-56 overflow-hidden rounded-2xl border border-ivory-50 shadow-card">
              <img
                src={imagery.about.detail}
                alt="A bridal bouquet and place setting detail"
                className="h-44 w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="hidden md:flex absolute -top-6 -right-6 items-center gap-3 rounded-full bg-ivory-50 border border-ink-800/[0.06] px-5 py-3 shadow-card">
              <span className="h-2 w-2 rounded-full bg-rosegold-500 animate-pulse" />
              <span className="text-xs uppercase tracking-[0.22em] text-taupe-600">
                In studio · by appointment
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
