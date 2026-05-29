import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";

type Variant = "fade-up" | "fade-in" | "scale-in";

type Props = {
  children: ReactNode;
  variant?: Variant;
  delay?: number; // ms
  className?: string;
  as?: "div" | "section" | "figure" | "article" | "li";
  threshold?: number;
};

export function Reveal({
  children,
  variant = "fade-up",
  delay = 0,
  className = "",
  as: Tag = "div",
  threshold = 0.12,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShown(true);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  const style: CSSProperties = { transitionDelay: `${delay}ms` };

  return (
    <Tag
      // @ts-expect-error polymorphic ref
      ref={ref}
      data-shown={shown ? "true" : "false"}
      data-variant={variant}
      style={style}
      className={`reveal ${className}`}
    >
      {children}
    </Tag>
  );
}
