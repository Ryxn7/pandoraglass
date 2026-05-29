import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Reveal } from "@/components/Reveal";
import { ArrowUpRight } from "lucide-react";
import railingImg from "@/assets/gallery-railing.jpg";
import mirrorImg from "@/assets/gallery-mirror.jpg";
import storefrontImg from "@/assets/gallery-storefront.jpg";
import heroImg from "@/assets/hero-shower.jpg";

type Collection = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_image_url: string | null;
};

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Pandora Glass Inc." },
      { name: "description", content: "Project collections: frameless showers, glass railings, custom mirrors and architectural glass." },
      { property: "og:title", content: "Gallery — Pandora Glass Inc." },
      { property: "og:description", content: "Project collections: frameless showers, glass railings, custom mirrors and architectural glass." },
    ],
  }),
  component: GalleryPage,
});

const COVER_FALLBACK: Record<string, string> = {
  "frameless-showers": heroImg,
  "glass-railings": railingImg,
  mirrors: mirrorImg,
  storefronts: storefrontImg,
};

const FALLBACK: Collection[] = [
  { id: "1", slug: "frameless-showers", title: "Frameless Showers", description: "Custom shower enclosures with premium hardware.", cover_image_url: heroImg },
  { id: "2", slug: "glass-railings", title: "Glass Railings", description: "Interior and exterior glass railings.", cover_image_url: railingImg },
  { id: "3", slug: "mirrors", title: "Custom Mirrors", description: "Wall, vanity and custom-shape mirrors.", cover_image_url: mirrorImg },
  { id: "4", slug: "storefronts", title: "Storefronts & Architectural", description: "Commercial storefronts and architectural glass.", cover_image_url: storefrontImg },
];

function GalleryPage() {
  const [items, setItems] = useState<Collection[]>(FALLBACK);

  useEffect(() => {
    supabase
      .from("gallery_collections")
      .select("id, slug, title, description, cover_image_url")
      .order("sort_order")
      .then(({ data }) => {
        if (data && data.length) {
          setItems(
            data.map((d) => ({
              ...(d as Collection),
              cover_image_url: (d as Collection).cover_image_url ?? COVER_FALLBACK[(d as Collection).slug] ?? null,
            })),
          );
        }
      });
  }, []);

  return (
    <div className="container-page py-20 md:py-28">
      <Reveal className="max-w-3xl">
        <div className="eyebrow mb-4">Gallery</div>
        <h1 className="display text-4xl md:text-6xl leading-[1.05]">Project collections.</h1>
        <p className="mt-6 text-muted-foreground max-w-2xl">
          Browse past work by category. Click a collection to see the full set of project photos.
        </p>
      </Reveal>

      <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-2 gap-6 md:gap-10">
        {items.map((c, i) => (
          <Reveal key={c.id} as="article" delay={i * 90}>
            <Link
              to="/gallery/$slug"
              params={{ slug: c.slug }}
              className="group block"
            >
              <div className="overflow-hidden bg-muted">
                <img
                  src={c.cover_image_url ?? COVER_FALLBACK[c.slug] ?? heroImg}
                  alt={c.title}
                  loading="lazy"
                  className="w-full aspect-[16/10] object-cover group-hover:scale-[1.03] transition-transform duration-[900ms]"
                />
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
