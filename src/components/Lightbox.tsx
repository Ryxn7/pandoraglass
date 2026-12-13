import { useEffect } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { GalleryPhoto } from "@/lib/gallery";

type Props = {
  items: GalleryPhoto[];
  index: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
};

export function Lightbox({ items, index, onClose, onIndexChange }: Props) {
  const count = items.length;
  const current = items[index];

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

  // Lock page scroll only while the lightbox is open.
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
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

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
    >
      <button
        className="absolute top-4 right-4 text-white/80 hover:text-white p-2"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Close"
      >
        <X className="h-6 w-6" />
      </button>

      {count > 1 && (
        <>
          <button
            className="absolute left-2 md:left-6 text-white/70 hover:text-white p-2"
            onClick={go(-1)}
            aria-label="Previous photo"
          >
            <ChevronLeft className="h-8 w-8" />
          </button>
          <button
            className="absolute right-2 md:right-6 text-white/70 hover:text-white p-2"
            onClick={go(1)}
            aria-label="Next photo"
          >
            <ChevronRight className="h-8 w-8" />
          </button>
        </>
      )}

      <figure
        className="max-w-[92vw] max-h-[88vh] flex flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={current.image_url}
          alt={current.title}
          className="max-w-[92vw] max-h-[78vh] object-contain"
        />
        <figcaption className="text-center text-white/85 text-sm max-w-2xl px-6">
          <div className="font-medium">{current.title}</div>
          {current.description && <p className="mt-1 text-white/60">{current.description}</p>}
          <div className="mt-2 text-[11px] text-white/40 tracking-widest uppercase">
            {index + 1} / {count}
          </div>
        </figcaption>
      </figure>
    </div>
  );
}
