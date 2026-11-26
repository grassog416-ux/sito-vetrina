import { Layers, Paintbrush, Shield, EyeOff } from 'lucide-react';
import { SERVICES, buildWhatsAppUrl } from '@/src/config/contact';
import { WhatsAppIcon } from '@/src/components/WhatsAppIcon';
import type { ServiceCategory } from '@/src/types';

function ServiceIcon({ id }: { id: ServiceCategory }) {
  const iconClass = 'h-6 w-6 text-[#E10600]';
  switch (id) {
    case 'wrap':
      return <Layers className={iconClass} aria-hidden="true" />;
    case 'verniciatura':
      return <Paintbrush className={iconClass} aria-hidden="true" />;
    case 'vetri-oscurati':
      return <Shield className={iconClass} aria-hidden="true" />;
    case 'fari-oscurati':
      return <EyeOff className={iconClass} aria-hidden="true" />;
  }
}

export function ServicesSection() {
  return (
    <section
      id="servizi"
      className="border-t border-white/10 bg-[#0A0A0A] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="mb-3 flex items-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-8 bg-[#E10600]" />
            <span className="text-xs font-semibold tracking-[0.26em] text-[#B3B3B3] uppercase">
              Specializzazioni
            </span>
          </div>
          <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
            I nostri servizi
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#B3B3B3]">
            Interventi su misura per proteggere, rinnovare e personalizzare ogni dettaglio della tua auto.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service) => (
            <article
              key={service.id}
              className="card-lab group relative flex flex-col justify-between overflow-hidden rounded-xl p-6"
            >
              {/* Thin horizontal top accent line on hover */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] bg-[#E10600] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              />

              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-white/10 bg-[#0A0A0A]">
                    <ServiceIcon id={service.id} />
                  </div>
                  <span className="font-display text-xl font-bold tabular-nums text-white/25">
                    {service.number}
                  </span>
                </div>

                <h3 className="font-display mt-6 text-2xl font-bold uppercase tracking-wide text-white">
                  {service.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#B3B3B3]">
                  {service.description}
                </p>
              </div>

              <div className="mt-7 border-t border-white/8 pt-5">
                <a
                  href={buildWhatsAppUrl(service.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-white/15 bg-[#0A0A0A] px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition-colors duration-200 hover:border-[#25D366] hover:bg-[#25D366] hover:text-[#0A0A0A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>Richiedi info</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
