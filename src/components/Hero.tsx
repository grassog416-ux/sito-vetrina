import { useEffect, useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { HERO_FALLBACK_SRC, buildWhatsAppUrl } from '@/src/config/contact';
import { WhatsAppIcon } from '@/src/components/WhatsAppIcon';
import type { GalleryItem } from '@/src/types';

interface HeroProps {
  featuredItems: GalleryItem[];
  whatsappMessage?: string;
}

export function Hero({ featuredItems, whatsappMessage }: HeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  const slides = featuredItems.length > 0 ? featuredItems : null;
  const currentFeatured = slides ? slides[activeIndex % slides.length] : null;
  const heroImageUrl =
    !imageFailed && currentFeatured?.image_url
      ? currentFeatured.image_url
      : HERO_FALLBACK_SRC;

  useEffect(() => {
    setImageFailed(false);
  }, [heroImageUrl]);

  useEffect(() => {
    if (!slides || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [slides]);

  return (
    <section
      id="home"
      className="relative flex min-h-[86svh] items-end overflow-hidden bg-[#0A0A0A] pb-16 pt-24 sm:items-center sm:pb-20 sm:pt-28"
    >
      {/* Background showcase image */}
      <div className="absolute inset-0">
        <img
          src={heroImageUrl}
          alt={
            currentFeatured?.title
              ? `${currentFeatured.title} – PG Custom Lab`
              : 'PG Custom Lab – Lavorazione auto personalizzata'
          }
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover object-center opacity-70 transition-opacity duration-700"
        />
        {/* Measured scrim for 4.5:1+ text legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-[#0A0A0A]/30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/60"
        />
        {/* Subtle crimson atmospheric accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-[#E10600]/15 blur-3xl"
        />
      </div>

      {/* Foreground Copy & CTAs */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="mb-5 flex items-center gap-3">
            <span aria-hidden="true" className="h-[2px] w-10 bg-[#E10600]" />
            <span className="text-xs font-semibold tracking-[0.28em] text-[#B3B3B3] uppercase">
              PG Custom Lab · Auto Services
            </span>
          </div>

          <h1
            className="font-display text-balance text-5xl font-extrabold uppercase leading-[0.98] tracking-tight text-white sm:text-6xl lg:text-7xl"
            style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.5rem)' }}
          >
            Dai alla tua auto un&apos;identità unica
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B3B3B3] sm:text-lg">
            Wrap, verniciatura, vetri e fari oscurati.
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:gap-4">
            <a
              href="#galleria"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#E10600] px-6 py-3.5 text-sm font-semibold tracking-wide text-white uppercase transition-all duration-200 hover:bg-[#FF1A12] hover:shadow-[0_0_24px_rgba(225,6,0,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600]"
            >
              <span>Guarda i nostri lavori</span>
              <ArrowDownRight className="h-4 w-4 shrink-0" />
            </a>

            <a
              href={buildWhatsAppUrl(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 whitespace-nowrap rounded-md border border-[#25D366]/60 bg-[#141414]/90 px-6 py-3.5 text-sm font-semibold tracking-wide text-white transition-all duration-200 hover:border-[#25D366] hover:bg-[#25D366] hover:text-[#0A0A0A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>Contattaci su WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Slide selector dots only if multiple featured photos exist */}
        {slides && slides.length > 1 && (
          <div className="mt-10 flex items-center gap-2" aria-label="Foto in evidenza">
            {slides.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Mostra foto in evidenza ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  idx === activeIndex % slides.length
                    ? 'w-8 bg-[#E10600]'
                    : 'w-3 bg-white/30 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
