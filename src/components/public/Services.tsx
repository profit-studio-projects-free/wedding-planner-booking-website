import { ArrowUpRight, Clock, Loader2 } from 'lucide-react';
import type { Service } from '../../lib/types';
import { formatDuration, formatPrice } from '../../lib/utils';
import { resolveServiceImage } from '../../lib/imagery';

interface Props {
  services: Service[];
  loading: boolean;
  onSelect: (service: Service) => void;
}

export default function Services({ services, loading, onSelect }: Props) {
  return (
    <section id="services" className="relative py-24 md:py-32">
      <div className="container-page">
        <div className="grid lg:grid-cols-12 gap-10 items-end mb-14 md:mb-20">
          <div className="lg:col-span-7">
            <span className="eyebrow">Services</span>
            <h2 className="mt-5 font-display text-4xl md:text-5xl lg:text-[56px] leading-[1.05] tracking-tightest text-ink-900">
              Considered planning,
              <span className="italic font-serif-soft text-rosegold-500"> from first sketch to last toast.</span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[15px] leading-relaxed text-ink-700/80">
              Every wedding we plan begins with a conversation. Choose the
              service that meets you where you are — whether you need full-service
              design, a thoughtful coordinator for the final weeks, or a quiet
              hand for an elopement.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-taupe-600">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="ml-3 text-sm">Gathering our service collection…</span>
          </div>
        ) : services.length === 0 ? (
          <EmptyServices />
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-7">
            {services.map((service, i) => (
              <ServiceCard
                key={service.id}
                service={service}
                index={i}
                onSelect={() => onSelect(service)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ServiceCard({
  service,
  index,
  onSelect,
}: {
  service: Service;
  index: number;
  onSelect: () => void;
}) {
  return (
    <article
      className="group card-soft overflow-hidden flex flex-col transition-all duration-500 hover:-translate-y-1 hover:shadow-soft"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="relative overflow-hidden">
        <img
          src={resolveServiceImage(service.name)}
          alt={service.name}
          className="h-56 w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.04]"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/40 via-transparent to-transparent" />
        <div className="absolute left-4 top-4 chip bg-white/80 backdrop-blur">
          <Clock className="h-3 w-3 text-champagne-500" />
          {formatDuration(service.duration_minutes)}
        </div>
        <div className="absolute right-4 bottom-4 rounded-full bg-ivory-50/95 backdrop-blur px-3 py-1.5 text-xs font-medium text-ink-900 shadow-soft">
          {formatPrice(service.price)}
        </div>
      </div>

      <div className="p-7 flex-1 flex flex-col">
        <h3 className="font-display text-2xl text-ink-900 tracking-tight">
          {service.name}
        </h3>
        {service.description && (
          <p className="mt-3 text-[14.5px] leading-relaxed text-ink-700/80 line-clamp-4">
            {service.description}
          </p>
        )}
        <div className="mt-6 pt-6 border-t border-ink-800/[0.06] flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-[0.22em] text-taupe-600">
            Wedding service
          </span>
          <button
            onClick={onSelect}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-900 hover:text-rosegold-500 transition-colors"
          >
            Book
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

function EmptyServices() {
  return (
    <div className="card-soft p-12 text-center">
      <div className="mx-auto h-14 w-14 rounded-full bg-ivory-100 grid place-items-center text-champagne-500">
        <Clock className="h-5 w-5" />
      </div>
      <h3 className="mt-5 font-display text-2xl text-ink-900">
        Services coming soon
      </h3>
      <p className="mt-2 text-sm text-ink-700/70 max-w-md mx-auto">
        Our studio is curating the next season's offering. Reach out and we'll
        share what's available for your wedding date.
      </p>
    </div>
  );
}
