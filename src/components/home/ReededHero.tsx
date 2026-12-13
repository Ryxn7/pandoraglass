import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import heroImg from "@/assets/hero-shower.jpg";

const FLUTES = 26;
const PANE_W = 0.24; // clear pane width, as a fraction of the hero
const REST_X = 0.6; // where the clear pane settles after the opening glide

/*
 * The photo seen through reeded (fluted) glass, with one clear pane you can slide
 * across it. Each reed is a strip showing a horizontally compressed slice of the
 * same image, so the picture repeats and bends the way it does through real reeded
 * glass. Pointer position (or scroll, on touch screens) drives the clear pane by
 * writing CSS variables directly; nothing re-renders while it moves.
 */
export function ReededHero() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let x = 1.02; // start just off the right edge, then glide in
    let target = REST_X;
    let raf = 0;
    let last = 0;
    // how quickly the pane closes the gap, per second: a gentle glide in, then a quick follow
    let rate = 4.5;
    const set = () => root.style.setProperty("--pane-x", `${(x * 100).toFixed(3)}%`);

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const dx = target - x;
      x += dx * (reduced ? 1 : 1 - Math.exp(-rate * dt));
      set();
      raf = Math.abs(dx) > 0.0005 ? requestAnimationFrame(tick) : 0;
      if (!raf) last = 0;
    };
    const go = (t: number) => {
      target = Math.min(1 - PANE_W, Math.max(0, t));
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onPointer = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      rate = 13;
      go((e.clientX - r.left) / r.width - PANE_W / 2);
      setMoved(true);
    };
    const onScroll = () => {
      const r = root.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -r.top / r.height));
      go(REST_X - progress * 0.55);
    };

    const start = window.setTimeout(() => go(REST_X), reduced ? 0 : 500);
    if (finePointer) window.addEventListener("pointermove", onPointer, { passive: true });
    else window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.clearTimeout(start);
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section className="px-2 pt-2 sm:px-3 sm:pt-3">
      <div
        ref={rootRef}
        className="reeded relative isolate overflow-hidden rounded-[1.75rem] bg-mist"
        style={
          {
            height: "min(88svh, 860px)",
            minHeight: "34rem",
            "--pane-x": `${REST_X * 100}%`,
            "--pane-w": `${PANE_W * 100}%`,
          } as React.CSSProperties
        }
      >
        {/* reeded glass */}
        <div aria-hidden="true" className="absolute inset-0" style={{ filter: "blur(0.4px)" }}>
          {Array.from({ length: FLUTES }, (_, i) => {
            const left = `calc(${i} * 100cqw / ${FLUTES})`;
            const centre = `calc(${i + 0.5} * 100cqw / ${FLUTES})`;
            return (
              <div
                key={i}
                className="flute"
                style={{ left, width: `calc(100cqw / ${FLUTES} + 1px)` }}
              >
                <img
                  src={heroImg}
                  alt=""
                  decoding="async"
                  fetchPriority={i === 0 ? "high" : "auto"}
                  style={{
                    left: `calc(-1 * ${left})`,
                    transformOrigin: `${centre} 50%`,
                    transform: "scaleX(0.42) scaleY(1.04)",
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* the clear pane */}
        <div aria-hidden="true" className="clear-pane absolute inset-0">
          <img src={heroImg} alt="" decoding="async" className="h-full w-full object-cover" />
        </div>
        <div aria-hidden="true" className="pane-edge" style={{ left: "var(--pane-x)" }} />
        <div
          aria-hidden="true"
          className="pane-edge"
          style={{ left: "calc(var(--pane-x) + var(--pane-w) - 3px)" }}
        />

        {/* legibility wash behind the words */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-white/90 via-white/55 via-40% to-white/0 to-75% md:bg-gradient-to-r md:from-white/85 md:via-white/25 md:via-50% md:to-transparent md:to-100%"
        />

        <div className="relative flex h-full flex-col justify-end p-6 pb-10 sm:p-10 md:p-14 lg:p-16">
          <h1 className="display display-hero max-w-[18ch] text-ink">
            <span className="rise block" style={{ "--i": 0 } as React.CSSProperties}>
              Where precision
            </span>
            <span className="rise block" style={{ "--i": 1 } as React.CSSProperties}>
              meets professional
            </span>
            <span className="rise block" style={{ "--i": 2 } as React.CSSProperties}>
              excellence.
            </span>
          </h1>
          <p
            className="rise mt-6 max-w-[34rem] text-lg leading-relaxed text-ink/80 md:text-xl"
            style={{ "--i": 3 } as React.CSSProperties}
          >
            Custom shower enclosures, railings, mirrors and storefronts. Cut, finished and tempered
            in our North York shop, then installed by our own crew.
          </p>
          <div
            className="rise mt-8 flex flex-wrap gap-3"
            style={{ "--i": 4 } as React.CSSProperties}
          >
            <Link to="/quote" className="btn btn-primary">
              Get a quote
            </Link>
            <Link to="/gallery" className="btn btn-secondary">
              See our work
            </Link>
          </div>
        </div>

        <p
          aria-hidden="true"
          className={`pointer-events-none absolute right-6 bottom-6 hidden rounded-full bg-white/70 px-3 py-1.5 text-sm text-ink/70 backdrop-blur transition-opacity duration-700 md:block ${
            moved ? "opacity-0" : "opacity-100"
          }`}
        >
          Move your cursor to look through the glass
        </p>
      </div>
    </section>
  );
}
