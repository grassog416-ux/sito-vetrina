import { Link } from 'react-router-dom';
import {
  BRAND_LOGO_SRC,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
  sanitizeExternalUrl,
} from '@/src/config/contact';
import type { SiteSettings } from '@/src/types';

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  const year = new Date().getFullYear();
  const instagramUrl = sanitizeExternalUrl(settings.instagram_url);
  const facebookUrl = sanitizeExternalUrl(settings.facebook_url);

  return (
    <footer className="border-t border-white/10 bg-[#0A0A0A] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:items-start">
          {/* Logo & Tagline */}
          <div>
            <img
              src={BRAND_LOGO_SRC}
              alt="PG Custom Lab – Auto Services"
              referrerPolicy="no-referrer"
              className="h-14 w-auto object-contain"
            />
            <p className="mt-3 max-w-xs text-sm text-[#B3B3B3]">
              Wrap, verniciatura, vetri e fari oscurati per dare alla tua auto un&apos;identità unica.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-sm font-bold tracking-[0.2em] text-white uppercase">
              Collegamenti rapidi
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B3B3B3]">
              <li>
                <a href="#home" className="transition-colors hover:text-white">
                  Home
                </a>
              </li>
              <li>
                <a href="#servizi" className="transition-colors hover:text-white">
                  Servizi
                </a>
              </li>
              <li>
                <a href="#galleria" className="transition-colors hover:text-white">
                  Galleria
                </a>
              </li>
              <li>
                <a href="#contatti" className="transition-colors hover:text-white">
                  Contatti
                </a>
              </li>
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <h3 className="font-display text-sm font-bold tracking-[0.2em] text-white uppercase">
              Contatti
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B3B3B3]">
              <li>
                <a
                  href={`tel:+${WHATSAPP_DISPLAY.replace(/\D/g, '')}`}
                  className="tabular-nums transition-colors hover:text-white"
                >
                  Tel: {WHATSAPP_DISPLAY}
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(settings.whatsapp_default_message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#25D366] transition-colors hover:underline"
                >
                  Scrivici su WhatsApp
                </a>
              </li>
              {settings.email.trim() && (
                <li>
                  <a
                    href={`mailto:${settings.email.trim()}`}
                    className="transition-colors hover:text-white"
                  >
                    {settings.email.trim()}
                  </a>
                </li>
              )}
              {settings.address.trim() && (
                <li className="text-[#B3B3B3]">{settings.address.trim()}</li>
              )}
              {(instagramUrl || facebookUrl) && (
                <li className="flex items-center gap-4 pt-1">
                  {instagramUrl && (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/80 hover:text-[#E10600]"
                    >
                      Instagram
                    </a>
                  )}
                  {facebookUrl && (
                    <a
                      href={facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/80 hover:text-[#E10600]"
                    >
                      Facebook
                    </a>
                  )}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#B3B3B3] sm:flex-row sm:items-center">
          <p>© {year} PG Custom Lab – Tutti i diritti riservati</p>
          <Link
            to="/admin"
            className="text-white/40 transition-colors hover:text-white/80"
          >
            Area riservata
          </Link>
        </div>
      </div>
    </footer>
  );
}
