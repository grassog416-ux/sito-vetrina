import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ImageOff } from 'lucide-react';
import { CATEGORY_LABELS, getGalleryImageAlt } from '@/src/config/contact';
import type { GalleryItem } from '@/src/types';

interface LightboxModalProps {
  items: GalleryItem[];
  currentIndex: number;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function LightboxModal({
  items,
  currentIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const touchStartX = useRef<number | null>(null);
  const [imageError, setImageError] = useState(false);

  const item = items[currentIndex];
  const total = items.length;

  const goPrev = () => {
    if (total <= 1) return;
    onChangeIndex((currentIndex - 1 + total) % total);
  };

  const goNext = () => {
    if (total <= 1) return;
    onChangeIndex((currentIndex + 1) % total);
  };

  useEffect(() => {
    setImageError(false);
  }, [item?.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  });

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title || CATEGORY_LABELS[item.category]}
      className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-md"
      onClick={onClose}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 45) {
          if (delta > 0) goPrev();
          else goNext();
        }
      }}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between px-4 py-4 sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 text-xs tracking-wider text-[#B3B3B3] uppercase">
          <span className="font-semibold text-[#E10600]">
            {CATEGORY_LABELS[item.category]}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {currentIndex + 1} / {total}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi anteprima"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#141414] text-white transition-colors hover:border-[#E10600] hover:text-[#E10600] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Media Frame */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 pb-4 sm:px-16">
        {total > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Foto precedente"
            className="absolute left-3 z-10 hidden h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#141414]/90 text-white transition-colors hover:border-[#E10600] hover:bg-[#E10600] sm:flex"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <div
          className="flex max-h-[75vh] max-w-5xl items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          {imageError ? (
            <div className="flex h-72 w-96 max-w-full flex-col items-center justify-center gap-3 rounded-lg border border-white/10 bg-[#141414] p-6 text-center text-[#B3B3B3]">
              <ImageOff className="h-10 w-10 text-white/30" />
              <p className="text-sm">Immagine non disponibile</p>
            </div>
          ) : (
            <img
              src={item.image_url}
              alt={getGalleryImageAlt(item)}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="max-h-[75vh] w-auto max-w-full rounded-lg object-contain shadow-2xl"
            />
          )}
        </div>

        {total > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Foto successiva"
            className="absolute right-3 z-10 hidden h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#141414]/90 text-white transition-colors hover:border-[#E10600] hover:bg-[#E10600] sm:flex"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Caption & Mobile Controls */}
      <div
        className="border-t border-white/10 bg-[#0A0A0A]/90 px-4 py-4 sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
              {item.title?.trim() || CATEGORY_LABELS[item.category]}
            </h3>
            {item.description?.trim() && (
              <p className="mt-1 text-sm text-[#B3B3B3]">{item.description}</p>
            )}
          </div>

          {total > 1 && (
            <div className="flex items-center gap-2 sm:hidden">
              <button
                type="button"
                onClick={goPrev}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-md border border-white/15 bg-[#141414] px-4 text-xs font-semibold text-white uppercase"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Precedente</span>
              </button>
              <button
                type="button"
                onClick={goNext}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-md border border-white/15 bg-[#141414] px-4 text-xs font-semibold text-white uppercase"
              >
                <span>Successiva</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
