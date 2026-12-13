import { Link, type LinkProps } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Fence,
  RectangleVertical,
  Ruler,
  ShowerHead,
  Store,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { CollectionSummary } from "@/lib/gallery";

type Row = {
  title: string;
  icon: LucideIcon;
  body: string;
  link: LinkProps;
  /** collection whose cover previews this row */
  preview?: string;
  /** where to go instead while that collection has no photos yet */
  fallback?: LinkProps;
};

const ROWS: Row[] = [
  {
    title: "Shower enclosures",
    icon: ShowerHead,
    body: "Frameless, semi-frameless, neo-angle and steam showers.",
    link: { to: "/gallery/$slug", params: { slug: "shower-enclosures" } },
    preview: "shower-enclosures",
  },
  {
    title: "Glass railings",
    icon: Fence,
    body: "Stairs, balconies and decks, on spigots, standoffs or a base channel.",
    link: { to: "/gallery/$slug", params: { slug: "glass-railings" } },
    preview: "glass-railings",
  },
  {
    title: "Mirrors",
    icon: RectangleVertical,
    body: "Wall, vanity and gym mirrors, cut to any shape with polished edges.",
    link: { to: "/gallery/$slug", params: { slug: "mirrors" } },
    preview: "mirrors",
    fallback: { to: "/quote", search: { type: "Mirror" } },
  },
  {
    title: "Storefronts and commercial",
    icon: Store,
    body: "Entrances, office partitions, wine rooms and display glass.",
    link: { to: "/gallery/$slug", params: { slug: "commercial-glass" } },
    preview: "commercial-glass",
  },
  {
    title: "Fabrication for the trade",
    icon: Ruler,
    body: "Cutting, drilling, bevelling, laminating and bending to your drawings.",
    link: { to: "/services" },
  },
  {
    title: "Repairs and replacements",
    icon: Wrench,
    body: "Broken panels, chipped edges and worn hardware, fixed quickly.",
    link: { to: "/quote", search: { type: "Repair / replacement" } },
  },
];

/**
 * The main things we make, as a list. On desktop a photo from the matching collection
 * floats beside the pointer; on phones each row shows a small thumbnail instead.
 */
export function WhatWeMake({ collections }: { collections: CollectionSummary[] }) {
  const covers = new Map(collections.map((c) => [c.slug, c.cover]));
  const counts = new Map(collections.map((c) => [c.slug, c.photoCount]));
  const listRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  // Smoothly follow the pointer by writing a transform directly.
  useEffect(() => {
    const list = listRef.current;
    const float = floatRef.current;
    if (!list || !float) return;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    const tick = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      float.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${(tx - x) * 0.02}deg)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      const r = list.getBoundingClientRect();
      tx = e.clientX - r.left + 28;
      ty = e.clientY - r.top - 110;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    list.addEventListener("pointermove", onMove);
    return () => {
      list.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const preview = hovered ? covers.get(hovered) : null;

  return (
    <section aria-labelledby="make-title" className="container-page mt-24 md:mt-36">
      <div className="grid gap-6 md:grid-cols-12">
        <h2 id="make-title" className="display display-lg md:col-span-5">
          What we make
        </h2>
        <p className="lede md:col-span-6 md:col-start-7 md:self-end">
          Homeowners, designers and contractors bring us everything from a single vanity mirror to a
          building's worth of storefront glass.
        </p>
      </div>

      <div
        ref={listRef}
        className="relative mt-10 md:mt-14"
        onPointerLeave={() => setHovered(null)}
      >
        <ul className="border-t border-line">
          {ROWS.map((row) => {
            const thumb = row.preview ? covers.get(row.preview) : null;
            const empty = row.preview !== undefined && !counts.get(row.preview);
            const link = empty && row.fallback ? row.fallback : row.link;
            return (
              <li key={row.title} className="border-b border-line">
                <Link
                  {...link}
                  onPointerEnter={() => setHovered(row.preview ?? null)}
                  className="group grid grid-cols-[4rem_1fr_auto] items-center gap-4 py-5 md:grid-cols-12 md:gap-6 md:py-7"
                >
                  <span className="grid h-16 w-16 place-items-center overflow-hidden rounded-xl bg-mist text-edge md:hidden">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <row.icon aria-hidden="true" className="h-6 w-6" strokeWidth={1.6} />
                    )}
                  </span>
                  <span className="display text-[1.75rem] transition-transform duration-500 ease-[var(--ease-glass)] group-hover:translate-x-2 md:col-span-6 md:text-[2.6rem]">
                    {row.title}
                  </span>
                  <span className="hidden text-steel md:col-span-5 md:block">{row.body}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-6 w-6 text-steel transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-edge md:col-span-1 md:justify-self-end"
                  />
                  <span className="col-span-2 col-start-2 -mt-3 text-[0.95rem] text-steel md:hidden">
                    {row.body}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* floating preview (pointer devices only) */}
        <div
          ref={floatRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 hidden h-56 w-44 md:block"
        >
          <div
            className={`h-full w-full overflow-hidden rounded-2xl bg-mist shadow-[0_30px_60px_-25px_rgb(13_34_54/0.5)] ring-1 ring-white/70 transition-[opacity,scale] duration-300 ease-[var(--ease-glass)] ${
              preview ? "scale-100 opacity-100" : "scale-90 opacity-0"
            }`}
          >
            {collections
              .filter((c) => c.cover)
              .map((c) => (
                <img
                  key={c.slug}
                  src={c.cover!}
                  alt=""
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full rounded-2xl object-cover transition-opacity duration-300 ${
                    hovered === c.slug ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}
