import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { Lightbox } from "@/components/Lightbox";
import { NotFoundPage } from "@/components/NotFoundPage";
import { GALLERY_STALE_TIME, getCollection } from "@/lib/gallery";
import { pageTitle } from "@/content/site";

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
    <NotFoundPage title="Collection not found" backTo="/gallery" backLabel="Back to gallery" />
  ),
});

function CollectionPage() {
  const { collection, photos } = Route.useLoaderData();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <>
      <div className="container-page py-16 md:py-24">
        <Link
          to="/gallery"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> All collections
        </Link>

        <Reveal className="mt-8 max-w-3xl">
          <div className="eyebrow mb-4">Collection</div>
          <h1 className="display text-4xl md:text-6xl leading-[1.05]">{collection.title}</h1>
          {collection.description && (
            <p className="mt-6 text-muted-foreground max-w-2xl">{collection.description}</p>
          )}
        </Reveal>

        {photos.length === 0 ? (
          <Reveal className="mt-16 border border-hairline p-10 text-center text-sm text-muted-foreground">
            More project photos coming soon.
          </Reveal>
        ) : (
          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {photos.map((photo, i) => (
              <Reveal key={photo.id} as="figure" delay={(i % 3) * 70} className="group">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(i)}
                  className="block w-full text-left"
                >
                  <div className="overflow-hidden bg-muted aspect-[4/5]">
                    <img
                      src={photo.image_url}
                      alt={photo.title}
                      loading={i < 3 ? "eager" : "lazy"}
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                    />
                  </div>
                  <figcaption className="mt-3">
                    <div className="text-sm font-medium">{photo.title}</div>
                    {photo.description && (
                      <p className="text-sm text-muted-foreground mt-1">{photo.description}</p>
                    )}
                  </figcaption>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {lightboxIndex !== null && (
        <Lightbox
          items={photos}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
        />
      )}
    </>
  );
}
