import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryPhoto } from "@/lib/gallery";

type Props = {
  items: GalleryPhoto[];
  index: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
};

const SWIPE = 50; // px of horizontal travel that counts as a swipe

/** Full-size photo viewer: arrows or swipe to move, Escape or the backdrop to close. */
export function Lightbox({ items, index, onClose, onIndexChange }: Props) {
  const count = items.length;
  const current = items[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipeStart = useRef<number | null>(null);
  const swiped = useRef(false);

  useEffect(() => {
    const step = (d: number) => onIndexChange((index + d + count) % count);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, count, onClose, onIndexChange]);

  // While open: lock page scroll, focus the close button, and hand focus back on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
      opener?.focus();
    };
  }, []);

  // Warm the cache for the neighbouring photos so next/previous is instant.
  useEffect(() => {
    if (count < 2) return;
    for (const d of [1, -1]) new Image().src = items[(index + d + count) % count].image_url;
  }, [index, count, items]);

  if (!current) return null;

  const go = (d: number) => (e: React.MouseEvent) => {
    e.stopPropagation();
    onIndexChange((index + d + count) % count);
  };

  const roundBtn =
    "grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/15 backdrop-blur-md transition-colors hover:bg-white/20";

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[60] flex flex-col bg-ink/95 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${current.title}, photo ${index + 1} of ${count}`}
    >
      <div className="flex items-center justify-between gap-4 p-4 text-white md:p-6">
        <p className="text-sm text-white/70 tabular-nums">
          {index + 1} of {count}
        </p>
        <button
          ref={closeRef}
          type="button"
          className={roundBtn}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <figure
        className="relative flex min-h-0 flex-1 touch-pan-y flex-col items-center justify-center gap-4 px-4 pb-6 md:px-24"
        onPointerDown={(e) => {
          swipeStart.current = e.clientX;
          swiped.current = false;
        }}
        onPointerUp={(e) => {
          if (swipeStart.current === null || count < 2) return;
          const dx = e.clientX - swipeStart.current;
          swipeStart.current = null;
          if (Math.abs(dx) > SWIPE) {
            swiped.current = true;
            onIndexChange((index + (dx < 0 ? 1 : -1) + count) % count);
          }
        }}
        onClickCapture={(e) => {
          // the click that ends a swipe shouldn't also close the viewer
          if (swiped.current) {
            e.stopPropagation();
            swiped.current = false;
          }
        }}
      >
        <img
          key={current.id}
          src={current.image_url}
          alt={current.title}
          draggable={false}
          onClick={(e) => e.stopPropagation()}
          className="animate-fade-in min-h-0 max-w-full flex-1 rounded-xl object-contain select-none"
        />
        <figcaption
          className="max-w-2xl text-center text-white"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="font-medium">{current.title}</span>
          {current.description && <p className="mt-1 text-white/65">{current.description}</p>}
        </figcaption>

        {count > 1 && (
          <>
            <button
              type="button"
              className={`${roundBtn} absolute top-1/2 left-3 hidden -translate-y-1/2 md:grid`}
              onClick={go(-1)}
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              className={`${roundBtn} absolute top-1/2 right-3 hidden -translate-y-1/2 md:grid`}
              onClick={go(1)}
              aria-label="Next photo"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}
      </figure>

      {count > 1 && (
        <p className="pb-5 text-center text-sm text-white/50 md:hidden">Swipe for more</p>
      )}
    </div>
  );
}
