import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Reveal } from "@/components/Reveal";
import { Lightbox } from "@/components/Lightbox";
import { ArrowLeft } from "lucide-react";
import railingImg from "@/assets/gallery-railing.jpg";
import mirrorImg from "@/assets/gallery-mirror.jpg";
import storefrontImg from "@/assets/gallery-storefront.jpg";
import heroImg from "@/assets/hero-shower.jpg";

type Collection = {
  slug: string;
  title: string;
  description: string | null;
  cover_image_url: string | null;
};
type Item = {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
};

const FALLBACK_COLLECTIONS: Record<string, Collection> = {
  "frameless-showers": {
    slug: "frameless-showers",
    title: "Frameless Showers",
    description: "Custom frameless shower enclosures with premium hardware.",
    cover_image_url: heroImg,
  },
  "glass-railings": {
    slug: "glass-railings",
    title: "Glass Railings",
    description: "Interior and exterior glass railings with stainless or aluminum hardware.",
    cover_image_url: railingImg,
  },
  mirrors: {
    slug: "mirrors",
    title: "Custom Mirrors",
    description: "Wall mirrors, vanity mirrors and custom-shape mirrors with polished edges.",
    cover_image_url: mirrorImg,
  },
  storefronts: {
    slug: "storefronts",
    title: "Storefronts & Architectural",
    description: "Commercial glass storefronts and architectural glass installations.",
    cover_image_url: storefrontImg,
  },
};

const FALLBACK_ITEMS: Record<string, Item[]> = {
  "frameless-showers": [
    { id: "fs-1", title: "Marble Bath Enclosure", description: "Chrome hinges and support bar.", image_url: heroImg },
  ],
  "glass-railings": [
    { id: "gr-1", title: "Stainless Spigot Railing", description: "Polished handrail.", image_url: railingImg },
  ],
  mirrors: [
    { id: "mr-1", title: "Polished-edge Mirror", description: "Thin frame, custom dimensions.", image_url: mirrorImg },
  ],
  storefronts: [
    { id: "st-1", title: "Black Mullion Storefront", description: "Commercial entry system.", image_url: storefrontImg },
  ],
};

export const Route = createFileRoute("/gallery_/$slug")({
  head: ({ params }) => {
    const c = FALLBACK_COLLECTIONS[params.slug];
    const title = c ? `${c.title} — Pandora Glass Inc.` : "Project Collection — Pandora Glass Inc.";
    const description = c?.description ?? "A collection of recent custom glass projects.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: CollectionPage,
});

function CollectionPage() {
  const { slug } = Route.useParams();
  const [collection, setCollection] = useState<Collection | null>(FALLBACK_COLLECTIONS[slug] ?? null);
  const [items, setItems] = useState<Item[]>(FALLBACK_ITEMS[slug] ?? []);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [colRes, itemsRes] = await Promise.all([
        supabase.from("gallery_collections").select("slug, title, description, cover_image_url").eq("slug", slug).maybeSingle(),
        supabase.from("gallery_items").select("id, title, description, image_url").eq("collection_slug", slug).order("sort_order"),
      ]);
      if (cancelled) return;
      if (colRes.data) setCollection(colRes.data as Collection);
      if (itemsRes.data && itemsRes.data.length) setItems(itemsRes.data as Item[]);
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (!collection) {
    return (
      <div className="container-page py-32 text-center">
        <div className="eyebrow mb-3">404</div>
        <h1 className="display text-4xl">Collection not found</h1>
        <Link to="/gallery" className="inline-block mt-6 text-sm border-b border-foreground pb-0.5">
          Back to gallery
        </Link>
      </div>
    );
  }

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

        {items.length === 0 ? (
          <Reveal className="mt-16 border border-hairline p-10 text-center text-sm text-muted-foreground">
            More project photos coming soon.
          </Reveal>
        ) : (
          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, i) => (
              <Reveal key={item.id} as="figure" delay={i * 70} className="group cursor-pointer">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(i)}
                  className="block w-full text-left"
                >
                  <div className="overflow-hidden bg-muted">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      loading="lazy"
                      className="w-full aspect-[4/5] object-cover group-hover:scale-[1.03] transition-transform duration-700"
                    />
                  </div>
                  <figcaption className="mt-3">
                    <div className="text-sm font-medium">{item.title}</div>
                    {item.description && (
                      <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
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
          items={items}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onPrev={() => setLightboxIndex((i) => (i === null ? null : (i - 1 + items.length) % items.length))}
          onNext={() => setLightboxIndex((i) => (i === null ? null : (i + 1) % items.length))}
        />
      )}
    </>
  );
}
