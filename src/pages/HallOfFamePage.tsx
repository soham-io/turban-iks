import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, X } from 'lucide-react';

type HallOfFameResponse = {
  images: string[];
};

function getImageTitle(imagePath: string): string {
  const filename = imagePath.split('/').pop() ?? '';
  const title = filename
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return /^\d+$/.test(title) ? `Portrait ${title}` : title;
}

export function HallOfFamePage() {
  const [images, setImages] = useState<string[]>([]);
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetch('/api/hall-of-fame')
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Request failed (${response.status})`);
        }
        return (await response.json()) as HallOfFameResponse;
      })
      .then((result) => {
        if (!active) return;
        setImages(result.images);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error('Failed to load Hall of Fame images:', error);
        setLoadError('The Hall of Fame archive could not be loaded. Please try again.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const availableImages = useMemo(
    () => images.filter((image) => !failedImages.has(image)),
    [failedImages, images]
  );
  const activeIndex = activeImage ? availableImages.indexOf(activeImage) : -1;

  useEffect(() => {
    if (activeIndex < 0) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveImage(null);
      if (event.key === 'ArrowRight') {
        setActiveImage(availableImages[(activeIndex + 1) % availableImages.length]);
      }
      if (event.key === 'ArrowLeft') {
        setActiveImage(
          availableImages[(activeIndex - 1 + availableImages.length) % availableImages.length]
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, availableImages]);

  const markImageAsFailed = (image: string) => {
    setFailedImages((current) => new Set(current).add(image));
    setActiveImage((current) => (current === image ? null : current));
  };

  return (
    <div className="museum-weave bg-[#F6F1E7] text-[#1B1B1B] pt-24 pb-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
        <header className="pt-6 pb-8 border-b border-[#1B1B1B]/12 max-w-3xl space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-[#641F2B] font-semibold">
            The Living Archive
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#1B1B1B]">
            Hall of Fame
          </h1>
          <p className="text-base text-[#1B1B1B]/75 leading-relaxed">
            A celebration of the people, makers, and moments that keep India’s turban traditions
            alive.
          </p>
        </header>

        {loadError ? (
          <section
            role="alert"
            className="border border-[#641F2B]/20 bg-[#EBE3D3]/45 px-6 py-8 text-center"
          >
            <p className="font-editorial text-xl text-[#641F2B]">{loadError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 border border-[#641F2B]/35 px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#641F2B] transition-colors hover:bg-[#641F2B] hover:text-[#F6F1E7]"
            >
              Try again
            </button>
          </section>
        ) : isLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            aria-label="Loading Hall of Fame portraits"
          >
            {[1, 2, 3].map((item) => (
              <div key={item} className="aspect-[4/5] bg-[#EBE3D3]/70 animate-pulse" />
            ))}
          </div>
        ) : availableImages.length === 0 ? (
          <section className="border border-[#1B1B1B]/12 bg-[#EBE3D3]/35 px-6 py-16 sm:py-20 text-center">
            <ImageIcon
              aria-hidden="true"
              className="mx-auto h-8 w-8 text-[#641F2B]/70"
              strokeWidth={1.25}
            />
            <h2 className="mt-5 font-editorial text-2xl sm:text-3xl">
              The archive is gathering its first portraits.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#1B1B1B]/70">
              The Hall of Fame will appear here as photographs are added. Until then, this gallery
              remains open for the stories still to come.
            </p>
            <p className="mt-5 text-xs uppercase tracking-[0.12em] text-[#641F2B]">
              Supported formats: JPG, PNG, WebP, AVIF, GIF
            </p>
          </section>
        ) : (
          <section aria-label="Hall of Fame portraits">
            <p className="mb-5 text-xs uppercase tracking-[0.16em] text-[#1B1B1B]/55">
              {availableImages.length} {availableImages.length === 1 ? 'portrait' : 'portraits'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {availableImages.map((image, index) => {
                const title = getImageTitle(image);
                return (
                  <figure
                    key={image}
                    className="group border border-[#1B1B1B]/12 bg-[#F6F1E7]"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveImage(image)}
                      aria-label={`View ${title || `Hall of Fame portrait ${index + 1}`} fullscreen`}
                      className="block aspect-[4/5] w-full overflow-hidden bg-[#EBE3D3] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#641F2B]"
                    >
                      <img
                        src={image}
                        alt={title || `Hall of Fame portrait ${index + 1}`}
                        loading="lazy"
                        onError={() => markImageAsFailed(image)}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                      />
                    </button>
                    <figcaption className="px-4 py-3 sm:px-5 sm:py-4">
                      <h2 className="font-editorial text-lg">
                        {title || `Portrait ${index + 1}`}
                      </h2>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {activeIndex >= 0 && activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={getImageTitle(activeImage) || 'Hall of Fame portrait'}
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveImage(null);
          }}
          className="fixed inset-0 z-[60] flex flex-col justify-between bg-[#111111]/95 p-4 text-[#F6F1E7] sm:p-8"
        >
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-mono tabular-nums text-[#DCC9A6]">
              PORTRAIT {activeIndex + 1} OF {availableImages.length}
            </p>
            <button
              type="button"
              onClick={() => setActiveImage(null)}
              aria-label="Close image preview"
              className="border border-white/20 p-2 transition-colors hover:border-[#DCC9A6]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="my-4 flex min-h-0 flex-1 items-center justify-center gap-3 sm:gap-6">
            <button
              type="button"
              onClick={() =>
                setActiveImage(
                  availableImages[(activeIndex - 1 + availableImages.length) % availableImages.length]
                )
              }
              aria-label="Previous portrait"
              className="shrink-0 border border-white/20 p-2 transition-colors hover:border-[#DCC9A6] sm:p-3"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <img
              src={activeImage}
              alt={getImageTitle(activeImage) || 'Hall of Fame portrait'}
              onError={() => markImageAsFailed(activeImage)}
              className="max-h-[70vh] max-w-[calc(100%-5rem)] object-contain"
            />
            <button
              type="button"
              onClick={() => setActiveImage(availableImages[(activeIndex + 1) % availableImages.length])}
              aria-label="Next portrait"
              className="shrink-0 border border-white/20 p-2 transition-colors hover:border-[#DCC9A6] sm:p-3"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <p className="text-center font-editorial text-xl sm:text-2xl">
            {getImageTitle(activeImage)}
          </p>
        </div>
      )}
    </div>
  );
}
