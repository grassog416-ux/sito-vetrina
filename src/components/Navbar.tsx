import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND_LOGO_SRC, buildWhatsAppUrl } from '@/src/config/contact';
import { WhatsAppIcon } from '@/src/components/WhatsAppIcon';

interface NavbarProps {
  whatsappMessage?: string;
}

const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#servizi', label: 'Servizi' },
  { href: '#galleria', label: 'Galleria' },
  { href: '#contatti', label: 'Contatti' },
];

export function Navbar({ whatsappMessage }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0A]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Zone 1: Logo */}
        <a
          href="#home"
          className="flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E10600]"
          aria-label="PG Custom Lab – Torna all'inizio"
        >
          <img
            src={BRAND_LOGO_SRC}
            alt="PG Custom Lab – Auto Services"
            referrerPolicy="no-referrer"
            className="h-11 w-auto object-contain sm:h-12"
          />
        </a>

        {/* Zone 2: Navigation Links (Desktop) */}
        <nav
          aria-label="Navigazione principale"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative whitespace-nowrap shrink-0 py-1 text-sm font-medium tracking-wide text-[#B3B3B3] transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E10600]"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 h-[2px] w-0 bg-[#E10600] transition-all duration-200 group-hover:w-full"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary Action (WhatsApp) + Mobile Hamburger */}
        <div className="flex shrink-0 items-center gap-3">
          <a
            href={buildWhatsAppUrl(whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-[#0A0A0A] transition-transform duration-200 hover:scale-[1.02] hover:bg-[#2be06f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] sm:inline-flex"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>Scrivici su WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Chiudi menu' : 'Apri menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/15 bg-[#141414] text-white transition-colors hover:border-[#E10600] md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-white/10 bg-[#0A0A0A] px-4 pb-5 pt-3 md:hidden"
        >
          <nav aria-label="Menu mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium text-white transition-colors hover:bg-[#141414] hover:text-[#E10600]"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 border-t border-white/10 pt-4">
            <a
              href={buildWhatsAppUrl(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleLinkClick}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#25D366] px-4 py-3 text-sm font-semibold text-[#0A0A0A] transition-colors hover:bg-[#2be06f]"
            >
              <WhatsAppIcon className="h-5 w-5 shrink-0" />
              <span>Scrivici su WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
