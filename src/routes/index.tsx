import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { ReededHero } from "@/components/home/ReededHero";
import { WhatWeMake } from "@/components/home/WhatWeMake";
import { Process } from "@/components/home/Process";
import { GlassSwatch } from "@/components/GlassSwatch";
import { GALLERY_STALE_TIME, getCollections, type CollectionSummary } from "@/lib/gallery";
import { products } from "@/content/products";
import { PROJECT_TYPES, site } from "@/content/site";

export const Route = createFileRoute("/")({
  loader: () => getCollections(),
  staleTime: GALLERY_STALE_TIME,
  head: () => ({
    meta: [
      { title: `${site.name} | Custom glass and mirrors in Toronto` },
      {
        name: "description",
        content:
          "Shower enclosures, glass railings, mirrors and storefront glass, cut, finished and tempered in our North York shop and installed by our own crew.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const collections = Route.useLoaderData();
  return (
    <>
      <ReededHero />
      <WhatWeMake collections={collections} />
      <Process />
      <RecentWork collections={collections} />
      <KnowYourGlass />
      <QuoteStarter />
    </>
  );
}

// One large project beside two smaller ones, so the set reads as a portfolio, not a row of cards.
const TILE = [
  "aspect-[4/5] md:aspect-auto md:col-span-7 md:row-span-2",
  "aspect-[4/3] md:aspect-auto md:col-span-5",
  "aspect-[4/3] md:aspect-auto md:col-span-5",
];

function RecentWork({ collections }: { collections: CollectionSummary[] }) {
  const shown = collections.filter((c) => c.photoCount > 0 && c.cover).slice(0, 3);
  if (shown.length === 0) return null;
  return (
    <section aria-labelledby="work-title" className="container-page mt-28 md:mt-40">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 id="work-title" className="display display-lg max-w-[14ch]">
          Recent work around Toronto
        </h2>
        <Link to="/gallery" className="btn btn-secondary">
          All projects
        </Link>
      </div>
      <div
        className={`mt-10 grid gap-5 md:mt-14 md:grid-cols-12 md:gap-6 ${
          shown.length === 3 ? "md:h-[min(52rem,92svh)] md:grid-rows-2" : "md:h-[32rem]"
        }`}
      >
        {shown.map((c, i) => (
          <Link
            key={c.slug}
            to="/gallery/$slug"
            params={{ slug: c.slug }}
            className={`group relative block overflow-hidden rounded-[1.75rem] bg-mist ${
              shown.length === 3 ? TILE[i] : "aspect-[4/3] md:col-span-6 md:aspect-auto"
            }`}
          >
            <img
              src={c.cover!}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-[1200ms] ease-[var(--ease-glass)] group-hover:scale-[1.04]"
            />
            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl bg-white/80 px-4 py-3 backdrop-blur-md">
              <span>
                <span className="display block text-2xl">{c.title}</span>
                <span className="text-sm text-steel">
                  {c.photoCount} {c.photoCount === 1 ? "photo" : "photos"}
                </span>
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-steel transition-colors group-hover:text-edge"
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function KnowYourGlass() {
  return (
    <section aria-labelledby="glass-title" className="container-page mt-28 md:mt-40">
      <div className="grid gap-6 md:grid-cols-12">
        <h2 id="glass-title" className="display display-lg md:col-span-5">
          Know your glass
        </h2>
        <p className="lede md:col-span-6 md:col-start-7 md:self-end">
          Clear, low-iron, tinted, patterned, laminated or tempered: each looks and behaves
          differently. Hover a sample to catch the light.
        </p>
      </div>
      <ul className="-mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:mt-14 md:grid md:grid-cols-6 md:overflow-visible md:px-0">
        {products.map((p) => (
          <li key={p.slug} className="w-[62vw] shrink-0 snap-start sm:w-64 md:w-auto">
            <Link to="/products/$slug" params={{ slug: p.slug }} className="group block">
              <GlassSwatch slug={p.slug} className="aspect-square" />
              <span className="mt-3 block font-medium group-hover:text-edge">{p.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function QuoteStarter() {
  return (
    <section aria-labelledby="start-title" className="container-page mt-28 md:mt-40">
      <div className="pane grid gap-8 px-6 py-10 md:grid-cols-12 md:gap-10 md:px-12 md:py-14">
        <div className="md:col-span-5">
          <h2 id="start-title" className="display display-md">
            What are you working on?
          </h2>
          <p className="mt-3 text-steel">Pick one and the quote form opens with it filled in.</p>
        </div>
        <ul className="flex flex-wrap content-start gap-2.5 md:col-span-7">
          {PROJECT_TYPES.map((type) => (
            <li key={type}>
              <Link
                to="/quote"
                search={{ type }}
                className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-5 font-medium transition-[background-color,border-color] duration-200 hover:border-edge hover:bg-mist"
              >
                {type}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
