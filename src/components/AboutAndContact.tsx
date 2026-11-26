import { Phone, MapPin, Clock, Mail, Instagram, Facebook } from 'lucide-react';
import {
  DEFAULT_ABOUT_TEXT,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
  sanitizeExternalUrl,
} from '@/src/config/contact';
import { WhatsAppIcon } from '@/src/components/WhatsAppIcon';
import type { SiteSettings } from '@/src/types';

interface AboutAndContactProps {
  settings: SiteSettings;
}

export function AboutAndContact({ settings }: AboutAndContactProps) {
  const aboutText = settings.about_text.trim() || DEFAULT_ABOUT_TEXT;
  const address = settings.address.trim();
  const openingHours = settings.opening_hours.trim();
  const email = settings.email.trim();
  const instagramUrl = sanitizeExternalUrl(settings.instagram_url);
  const facebookUrl = sanitizeExternalUrl(settings.facebook_url);
  const hasSecondaryDetails = Boolean(
    address || openingHours || email || instagramUrl || facebookUrl
  );

  return (
    <>
      {/* Chi siamo */}
      <section
        id="chi-siamo"
        className="border-t border-white/10 bg-[#141414] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="mb-3 flex items-center gap-3">
                <span aria-hidden="true" className="h-[2px] w-8 bg-[#E10600]" />
                <span className="text-xs font-semibold tracking-[0.26em] text-[#B3B3B3] uppercase">
                  Chi siamo
                </span>
              </div>
              <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
                Passione artigianale, finiture da laboratorio
              </h2>
            </div>

            <div className="lg:col-span-7">
              <p className="text-base leading-relaxed text-[#B3B3B3] sm:text-lg">
                {aboutText}
              </p>
              <div className="mt-8 grid grid-cols-3 gap-6 border-t border-white/10 pt-6">
                <div>
                  <p className="font-display text-2xl font-bold uppercase text-white sm:text-3xl">
                    Pellicole Top
                  </p>
                  <p className="mt-1 text-xs text-[#B3B3B3]">
                    Materiali certificati e durevoli
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold uppercase text-white sm:text-3xl">
                    Cura Totale
                  </p>
                  <p className="mt-1 text-xs text-[#B3B3B3]">
                    Attenzione su ogni bordo e curva
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold uppercase text-white sm:text-3xl">
                    Su Misura
                  </p>
                  <p className="mt-1 text-xs text-[#B3B3B3]">
                    Consulenza diretta sul tuo veicolo
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contatti */}
      <section
        id="contatti"
        className="border-t border-white/10 bg-[#0A0A0A] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className={address ? 'lg:col-span-6' : 'lg:col-span-12'}>
              <div className="mb-3 flex items-center gap-3">
                <span aria-hidden="true" className="h-[2px] w-8 bg-[#E10600]" />
                <span className="text-xs font-semibold tracking-[0.26em] text-[#B3B3B3] uppercase">
                  Contatti Diretti
                </span>
              </div>
              <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
                Parliamo del tuo progetto
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[#B3B3B3]">
                Scrivici direttamente su WhatsApp per ricevere informazioni, consigli sulle finiture e fissare un appuntamento in laboratorio.
              </p>

              {/* Prominent WhatsApp & Phone Actions */}
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                <a
                  href={buildWhatsAppUrl(settings.whatsapp_default_message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[54px] items-center justify-center gap-3 whitespace-nowrap rounded-lg bg-[#25D366] px-7 py-4 text-base font-bold text-[#0A0A0A] shadow-lg shadow-[#25D366]/15 transition-transform duration-200 hover:scale-[1.02] hover:bg-[#2be06f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
                >
                  <WhatsAppIcon className="h-5 w-5 shrink-0" />
                  <span>Scrivici su WhatsApp</span>
                </a>

                <a
                  href={`tel:+${WHATSAPP_DISPLAY.replace(/\D/g, '')}`}
                  className="inline-flex min-h-[54px] items-center justify-center gap-3 whitespace-nowrap rounded-lg border border-white/15 bg-[#141414] px-6 py-4 text-base font-semibold tabular-nums text-white transition-colors duration-200 hover:border-[#E10600] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600]"
                >
                  <Phone className="h-5 w-5 shrink-0 text-[#E10600]" />
                  <span>{WHATSAPP_DISPLAY}</span>
                </a>
              </div>

              {/* Dynamic Optional Contact Details (hidden if empty) */}
              {hasSecondaryDetails && (
                <div className="mt-10 grid grid-cols-1 gap-5 border-t border-white/10 pt-8 sm:grid-cols-2">
                  {address && (
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E10600]" />
                      <div>
                        <p className="text-xs font-semibold tracking-wider text-white/60 uppercase">
                          Indirizzo
                        </p>
                        <p className="mt-1 text-sm text-white">{address}</p>
                      </div>
                    </div>
                  )}

                  {openingHours && (
                    <div className="flex items-start gap-3">
                      <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E10600]" />
                      <div>
                        <p className="text-xs font-semibold tracking-wider text-white/60 uppercase">
                          Orari di apertura
                        </p>
                        <p className="mt-1 whitespace-pre-line text-sm text-white">
                          {openingHours}
                        </p>
                      </div>
                    </div>
                  )}

                  {email && (
                    <div className="flex items-start gap-3">
                      <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#E10600]" />
                      <div>
                        <p className="text-xs font-semibold tracking-wider text-white/60 uppercase">
                          Email
                        </p>
                        <a
                          href={`mailto:${email}`}
                          className="mt-1 inline-block text-sm text-white hover:text-[#E10600]"
                        >
                          {email}
                        </a>
                      </div>
                    </div>
                  )}

                  {(instagramUrl || facebookUrl) && (
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex gap-2">
                        {instagramUrl && (
                          <a
                            href={instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Instagram PG Custom Lab"
                            className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-[#141414] text-white transition-colors hover:border-[#E10600] hover:text-[#E10600]"
                          >
                            <Instagram className="h-5 w-5" />
                          </a>
                        )}
                        {facebookUrl && (
                          <a
                            href={facebookUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Facebook PG Custom Lab"
                            className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-[#141414] text-white transition-colors hover:border-[#E10600] hover:text-[#E10600]"
                          >
                            <Facebook className="h-5 w-5" />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Embedded Map shown strictly if an address is configured */}
            {address && (
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141414]">
                  <iframe
                    title="Mappa PG Custom Lab"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-80 w-full border-0 sm:h-96"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
