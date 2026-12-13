import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Expand } from "lucide-react";
import { Lightbox } from "@/components/Lightbox";
import { NotFoundPage } from "@/components/NotFoundPage";
import { GALLERY_STALE_TIME, getCollection, type GalleryPhoto } from "@/lib/gallery";
import { COLLECTION_PROJECT_TYPE, pageTitle } from "@/content/site";

export const Route = createFileRoute("/gallery_/$slug")({
  loader: async ({ params }) => {
    const data = await getCollection(params.slug);
    if (!data) throw notFound();
    return data;
  },
  staleTime: GALLERY_STALE_TIME,
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: pageTitle("Collection not found") },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const title = pageTitle(loaderData.collection.title);
    const description =
      loaderData.collection.description ?? "A collection of recent custom glass projects.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        ...(loaderData.photos[0]
          ? [{ property: "og:image", content: loaderData.photos[0].image_url }]
          : []),
      ],
    };
  },
  component: CollectionPage,
  notFoundComponent: () => (
    <NotFoundPage title="Collection not found" backTo="/gallery" backLabel="Back to our work" />
  ),
});

/** Photo titles that cover at least two photos, most common first: these become filters. */
function kindsOf(photos: GalleryPhoto[]) {
  const counts = new Map<string, number>();
  for (const p of photos) counts.set(p.title, (counts.get(p.title) ?? 0) + 1);
  return [...counts]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

function CollectionPage() {
  const { collection, photos } = Route.useLoaderData();
  const [kind, setKind] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  const kinds = useMemo(() => kindsOf(photos), [photos]);
  const shown = kind ? photos.filter((p) => p.title === kind) : photos;
  const type = COLLECTION_PROJECT_TYPE[collection.slug];

  return (
    <div className="container-page pt-10 md:pt-14">
      <Link
        to="/gallery"
        className="inline-flex items-center gap-2 text-steel transition-colors hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Our work
      </Link>

      <header className="mt-6 grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <h1 className="display display-xl">{collection.title}</h1>
          {collection.description && <p className="lede mt-5">{collection.description}</p>}
        </div>
        {type && (
          <div className="md:col-span-4 md:justify-self-end">
            <Link to="/quote" search={{ type }} className="btn btn-primary">
              Get a quote for one like these
            </Link>
          </div>
        )}
      </header>

      {photos.length === 0 ? (
        <div className="pane mt-14 px-6 py-14 text-center">
          <p className="display text-[1.75rem]">No photos here yet</p>
          <p className="mx-auto mt-3 max-w-md text-steel">
            We add photos as jobs finish. Ask us and we'll send examples of similar work.
          </p>
          <Link to="/contact" className="btn btn-secondary mt-6">
            Contact us
          </Link>
        </div>
      ) : (
        <>
          {kinds.length >= 2 && (
            <div
              role="group"
              aria-label="Filter photos"
              className="-mx-5 mt-12 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0"
            >
              <FilterChip active={kind === null} onClick={() => setKind(null)}>
                All <span className="text-steel tabular-nums">{photos.length}</span>
              </FilterChip>
              {kinds.map(([title, n]) => (
                <FilterChip key={title} active={kind === title} onClick={() => setKind(title)}>
                  {title} <span className="text-steel tabular-nums">{n}</span>
                </FilterChip>
              ))}
            </div>
          )}

          <ul
            className={`grid grid-flow-dense grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4 ${
              kinds.length >= 2 ? "mt-6" : "mt-12"
            }`}
          >
            {shown.map((photo, i) => (
              <li
                key={photo.id}
                className={`animate-fade-in ${i % 7 === 0 && shown.length > 4 ? "col-span-2 row-span-2" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  className="group relative block aspect-[3/4] h-full w-full overflow-hidden rounded-2xl bg-mist"
                >
                  <img
                    src={photo.image_url}
                    alt={photo.title}
                    loading={i < 4 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-[900ms] ease-[var(--ease-glass)] group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2 text-left text-sm font-medium opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    {photo.title}
                    <Expand aria-hidden="true" className="h-4 w-4 shrink-0 text-steel" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {open !== null && (
        <Lightbox
          items={shown}
          index={open}
          onClose={() => setOpen(null)}
          onIndexChange={setOpen}
        />
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 font-medium transition-[background-color,border-color,color] duration-200 ${
        active
          ? "border-edge bg-edge text-white [&>span]:text-white/75"
          : "border-line bg-white hover:border-edge"
      }`}
    >
      {children}
    </button>
  );
}
