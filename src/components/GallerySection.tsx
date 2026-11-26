import { useMemo, useState } from 'react';
import { Expand, ImageOff, AlertTriangle } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CATEGORY_OPTIONS,
  getGalleryImageAlt,
} from '@/src/config/contact';
import { LightboxModal } from '@/src/components/LightboxModal';
import type { GalleryFilter, GalleryItem } from '@/src/types';

interface GallerySectionProps {
  items: GalleryItem[];
  loading: boolean;
  error: string | null;
}

const FILTER_TABS: { value: GalleryFilter; label: string }[] = [
  { value: 'tutti', label: 'Tutti' },
  ...CATEGORY_OPTIONS,
];

function GalleryCard({
  item,
  onOpen,
}: {
  item: GalleryItem;
  onOpen: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="card-lab group relative mb-5 block w-full break-inside-avoid overflow-hidden rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600]"
    >
      <div className="relative overflow-hidden bg-[#141414]">
        {imgFailed ? (
          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#141414] to-[#0A0A0A] p-6 text-center">
            <ImageOff className="h-8 w-8 text-white/25" />
            <span className="text-xs font-medium text-[#B3B3B3]">
              {item.title || CATEGORY_LABELS[item.category]}
            </span>
          </div>
        ) : (
          <img
            src={item.image_url}
            alt={getGalleryImageAlt(item)}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-80 transition-opacity duration-200 group-hover:opacity-95"
        />

        <span
          aria-hidden="true"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-black/70 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        >
          <Expand className="h-4 w-4" />
        </span>

        <div className="absolute inset-x-0 bottom-0 p-4">
          <div className="flex items-center gap-2 text-xs tracking-wider uppercase">
            <span className="font-semibold text-[#E10600]">
              {CATEGORY_LABELS[item.category]}
            </span>
            {item.is_featured && (
              <>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span className="text-white/80">In evidenza</span>
              </>
            )}
          </div>
          {item.title?.trim() && (
            <h3 className="font-display mt-1 text-lg font-bold uppercase tracking-wide text-white">
              {item.title}
            </h3>
          )}
        </div>
      </div>
    </button>
  );
}

export function GallerySection({ items, loading, error }: GallerySectionProps) {
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('tutti');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'tutti') return items;
    return items.filter((item) => item.category === activeFilter);
  }, [items, activeFilter]);

  return (
    <section
      id="galleria"
      className="border-t border-white/10 bg-[#0A0A0A] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span aria-hidden="true" className="h-[2px] w-8 bg-[#E10600]" />
              <span className="text-xs font-semibold tracking-[0.26em] text-[#B3B3B3] uppercase">
                Portfolio Lavori
              </span>
            </div>
            <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
              Galleria realizzazioni
            </h2>
          </div>

          {/* Interactive Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filtra lavori per categoria"
            className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#141414] p-1.5"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => {
                    setActiveFilter(tab.value);
                    setLightboxIndex(null);
                  }}
                  className={`min-h-[38px] whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-semibold tracking-wider uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600] ${
                    isActive
                      ? 'bg-[#E10600] text-white'
                      : 'text-[#B3B3B3] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading Skeletons */}
        {loading && (
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="aspect-[4/3] animate-pulse rounded-xl border border-white/10 bg-[#141414]"
              />
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="mt-12 flex flex-col items-center justify-center rounded-xl border border-[#E10600]/30 bg-[#141414] p-10 text-center">
            <AlertTriangle className="h-8 w-8 text-[#E10600]" />
            <p className="mt-3 text-base font-medium text-white">{error}</p>
            <p className="mt-1 text-sm text-[#B3B3B3]">
              Riprova tra qualche istante o contattaci direttamente su WhatsApp.
            </p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredItems.length === 0 && (
          <div className="mt-12 rounded-xl border border-white/10 bg-[#141414] px-6 py-16 text-center">
            <p className="font-display text-2xl font-bold uppercase tracking-wide text-white">
              Nessun lavoro ancora presente in questa categoria
            </p>
            <p className="mt-2 text-sm text-[#B3B3B3]">
              Stiamo preparando nuove foto per questa sezione. Nel frattempo puoi scriverci su WhatsApp per vedere altri esempi.
            </p>
          </div>
        )}

        {/* Masonry Gallery Grid */}
        {!loading && !error && filteredItems.length > 0 && (
          <div className="mt-12 columns-1 gap-5 sm:columns-2 lg:columns-3">
            {filteredItems.map((item, idx) => (
              <GalleryCard
                key={item.id}
                item={item}
                onOpen={() => setLightboxIndex(idx)}
              />
            ))}
          </div>
        )}
      </div>

      {lightboxIndex !== null && (
        <LightboxModal
          items={filteredItems}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
        />
      )}
    </section>
  );
}
