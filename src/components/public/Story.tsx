import { imagery } from '../../lib/imagery';

const steps = [
  {
    n: '01',
    title: 'Discovery',
    body:
      'A relaxed conversation about the celebration you imagine — guest experience, atmosphere, the small details that matter.',
  },
  {
    n: '02',
    title: 'Design',
    body:
      'We translate your story into a refined visual direction: palette, florals, stationery, ceremony and reception design.',
  },
  {
    n: '03',
    title: 'Coordination',
    body:
      'Vendor curation, contracts, timeline, logistics. Quiet, considered planning so nothing falls between the cracks.',
  },
  {
    n: '04',
    title: 'Wedding Day',
    body:
      'Day-of coordination, calm decision-making and a beautifully run timeline — you stay fully present with your people.',
  },
];

export default function Story() {
  return (
    <section
      id="story"
      className="relative py-24 md:py-32 bg-gradient-to-b from-ivory-50 via-ivory-100 to-ivory-50"
    >
      <div className="container-page">
        <div className="grid lg:grid-cols-12 gap-10 mb-16">
          <div className="lg:col-span-7">
            <span className="eyebrow">Our process</span>
            <h2 className="mt-5 font-display text-4xl md:text-5xl leading-[1.05] tracking-tightest text-ink-900">
              Four quiet chapters that
              <span className="italic font-serif-soft text-rosegold-500"> shape a wedding.</span>
            </h2>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
            {steps.map((s, i) => (
              <div
                key={s.n}
                className="group relative card-soft p-7 transition-all duration-500 hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-3xl italic text-champagne-500">
                    {s.n}
                  </span>
                  <span className="h-px w-12 bg-champagne-300 group-hover:w-16 transition-all" />
                </div>
                <h3 className="mt-5 font-display text-xl text-ink-900">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700/75">
                  {s.body}
                </p>
                <img
                  src={imagery.process[i]}
                  alt={s.title}
                  className="mt-6 h-40 w-full object-cover rounded-xl"
                  loading="lazy"
                />
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="relative overflow-hidden rounded-[24px] shadow-soft">
              <img
                src={imagery.story.moodboard}
                alt="A planning mood board with fabric swatches, palette and floral notes"
                className="h-[420px] w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/45 via-transparent to-transparent" />
              <div className="absolute left-6 bottom-6 right-6 text-ivory-50">
                <div className="text-[11px] uppercase tracking-[0.28em] opacity-80">
                  From the studio
                </div>
                <p className="mt-2 font-display text-2xl leading-snug">
                  "A wedding is a memory you build slowly — we plan as carefully
                  as you'd want someone to remember it."
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-5">
              <img
                src={imagery.story.timeline}
                alt="Wedding planning timeline and notebook"
                className="h-44 w-full object-cover rounded-xl shadow-card"
                loading="lazy"
              />
              <img
                src={imagery.story.setup}
                alt="Reception setup before guests arrive"
                className="h-44 w-full object-cover rounded-xl shadow-card"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
