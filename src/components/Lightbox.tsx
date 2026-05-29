import { useEffect } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

type Item = { id: string; image_url: string; title: string; description?: string | null };

type Props = {
  items: Item[];
  index: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
};

export function Lightbox({ items, index, onClose, onPrev, onNext }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, onPrev, onNext]);

  const current = items[index];
  if (!current) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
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

      {items.length > 1 && (
        <>
          <button
            className="absolute left-2 md:left-6 text-white/70 hover:text-white p-2"
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            aria-label="Previous"
          >
            <ChevronLeft className="h-8 w-8" />
          </button>
          <button
            className="absolute right-2 md:right-6 text-white/70 hover:text-white p-2"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            aria-label="Next"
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
          {current.description && (
            <p className="mt-1 text-white/60">{current.description}</p>
          )}
          <div className="mt-2 text-[11px] text-white/40 tracking-widest uppercase">
            {index + 1} / {items.length}
          </div>
        </figcaption>
      </figure>
    </div>
  );
}
