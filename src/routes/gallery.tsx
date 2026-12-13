import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { GALLERY_STALE_TIME, getCollections } from "@/lib/gallery";
import { pageTitle } from "@/content/site";

const description =
  "Project collections: frameless showers, glass railings, custom mirrors and architectural glass.";

export const Route = createFileRoute("/gallery")({
  loader: () => getCollections(),
  staleTime: GALLERY_STALE_TIME,
  head: () => ({
    meta: [
      { title: pageTitle("Gallery") },
      { name: "description", content: description },
      { property: "og:title", content: pageTitle("Gallery") },
      { property: "og:description", content: description },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const collections = Route.useLoaderData();

  return (
    <div className="container-page py-20 md:py-28">
      <Reveal className="max-w-3xl">
        <div className="eyebrow mb-4">Gallery</div>
        <h1 className="display text-4xl md:text-6xl leading-[1.05]">Project collections.</h1>
        <p className="mt-6 text-muted-foreground max-w-2xl">
          Browse past work by category. Click a collection to see the full set of project photos.
        </p>
      </Reveal>

      <div className="mt-14 grid sm:grid-cols-2 gap-6 md:gap-10">
        {collections.map((c, i) => (
          <Reveal key={c.slug} as="article" delay={i * 90}>
            <Link to="/gallery/$slug" params={{ slug: c.slug }} className="group block">
              <div className="overflow-hidden bg-muted aspect-[16/10]">
                {c.cover && (
                  <img
                    src={c.cover}
                    alt={c.title}
                    loading={i < 2 ? "eager" : "lazy"}
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-[900ms]"
                  />
                )}
              </div>
              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <h2 className="display text-2xl md:text-3xl leading-tight">{c.title}</h2>
                  {c.description && (
                    <p className="text-sm text-muted-foreground mt-2 max-w-md">{c.description}</p>
                  )}
                </div>
                <ArrowUpRight className="h-5 w-5 mt-1 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
