import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { GALLERY_STALE_TIME, getCollections, type CollectionSummary } from "@/lib/gallery";
import { COLLECTION_PROJECT_TYPE, pageTitle } from "@/content/site";

const description =
  "Photos of frameless showers, glass railings, mirrors and storefront glass we've made and installed around Toronto.";

export const Route = createFileRoute("/gallery")({
  loader: () => getCollections(),
  staleTime: GALLERY_STALE_TIME,
  head: () => ({
    meta: [
      { title: pageTitle("Our work") },
      { name: "description", content: description },
      { property: "og:title", content: pageTitle("Our work") },
      { property: "og:description", content: description },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const collections = Route.useLoaderData();
  const total = collections.reduce((n, c) => n + c.photoCount, 0);

  return (
    <div className="container-page pt-14 md:pt-20">
      <header className="grid gap-6 md:grid-cols-12">
        <h1 className="display display-xl md:col-span-7">Our work</h1>
        <p className="lede md:col-span-5 md:self-end">
          {total} photos from jobs around Toronto, sorted by what we built. Open a set to see every
          photo full size.
        </p>
      </header>

      <ul className="mt-14 border-t border-line md:mt-20">
        {collections.map((c, i) => (
          <li key={c.slug} className="border-b border-line">
            <CollectionRow collection={c} eager={i < 2} />
          </li>
        ))}
      </ul>
    </div>
  );
}

// Resting and fanned-out positions for up to four prints, back to front.
const REST = [
  "rotate-[-5deg] translate-x-[-6%]",
  "rotate-[4deg] translate-x-[5%]",
  "rotate-[-2deg]",
  "rotate-[1.5deg]",
];
const FANNED = [
  "group-hover:rotate-[-14deg] group-hover:translate-x-[-58%] group-focus-visible:rotate-[-14deg] group-focus-visible:translate-x-[-58%]",
  "group-hover:rotate-[11deg] group-hover:translate-x-[58%] group-focus-visible:rotate-[11deg] group-focus-visible:translate-x-[58%]",
  "group-hover:rotate-[-5deg] group-hover:translate-x-[-19%] group-focus-visible:rotate-[-5deg] group-focus-visible:translate-x-[-19%]",
  "group-hover:rotate-[3deg] group-hover:translate-x-[19%] group-hover:-translate-y-2 group-focus-visible:rotate-[3deg] group-focus-visible:translate-x-[19%]",
];

function CollectionRow({
  collection: c,
  eager,
}: {
  collection: CollectionSummary;
  eager: boolean;
}) {
  const empty = c.photoCount === 0;
  const type = COLLECTION_PROJECT_TYPE[c.slug];
  // Stack from the back, so the cover ends up on top.
  const prints = c.previews.slice(0, 4).reverse();
  const offset = 4 - prints.length;

  const body = (
    <>
      <div className="md:col-span-6 md:py-6">
        <h2 className="display display-lg">{c.title}</h2>
        {c.description && <p className="mt-4 max-w-md text-steel">{c.description}</p>}
        <p className="mt-6 inline-flex items-center gap-2 font-medium text-edge">
          {empty ? "Photos coming soon. Ask us about yours" : `See all ${c.photoCount} photos`}
          <ArrowUpRight
            aria-hidden="true"
            className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </p>
      </div>

      {/* every print sits in the same grid cell, centred */}
      <div
        className="isolate grid h-64 place-items-center sm:h-80 md:col-span-6 md:h-[22rem]"
        aria-hidden="true"
      >
        {prints.length === 0 ? (
          // no photos yet: a plain mirror, catching the light
          <div className="relative aspect-[3/4] h-full overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-white via-[#e9eff6] to-[#c8d6e6] shadow-[0_24px_50px_-28px_rgb(13_34_54/0.55)] ring-4 ring-white transition-[rotate] duration-700 ease-[var(--ease-glass)] group-hover:rotate-[-3deg]">
            <div className="absolute inset-0 -translate-x-1/2 bg-[linear-gradient(115deg,transparent_40%,rgb(255_255_255/0.9)_50%,transparent_60%)] transition-transform duration-[1200ms] ease-[var(--ease-glass)] group-hover:translate-x-1/2" />
          </div>
        ) : (
          prints.map((src, i) => (
            <div
              key={src}
              className={`aspect-[3/4] h-full overflow-hidden rounded-2xl bg-mist shadow-[0_24px_50px_-28px_rgb(13_34_54/0.55)] ring-4 ring-white transition-[rotate,translate] duration-700 ease-[var(--ease-glass)] [grid-area:1/1] ${REST[i + offset]} ${FANNED[i + offset]}`}
            >
              <img
                src={src}
                alt=""
                loading={eager ? "eager" : "lazy"}
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          ))
        )}
      </div>
    </>
  );

  const rowClass =
    "group grid items-center gap-8 py-12 md:grid-cols-12 md:gap-10 md:py-16 [&>div:last-child]:order-first md:[&>div:last-child]:order-none";

  return empty && type ? (
    <Link to="/quote" search={{ type }} className={rowClass}>
      {body}
    </Link>
  ) : (
    <Link to="/gallery/$slug" params={{ slug: c.slug }} className={rowClass}>
      {body}
    </Link>
  );
}
