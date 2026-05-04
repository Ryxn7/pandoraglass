import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import railingImg from "@/assets/gallery-railing.jpg";
import mirrorImg from "@/assets/gallery-mirror.jpg";
import storefrontImg from "@/assets/gallery-storefront.jpg";
import heroImg from "@/assets/hero-shower.jpg";

type GalleryItem = { id: string; title: string; description: string | null; image_url: string; category: string | null };

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Pandora Glass Inc." },
      { name: "description", content: "Selected projects: glass shower enclosures, custom mirrors, railings and architectural glass installations." },
    ],
  }),
  component: GalleryPage,
});

const fallback: GalleryItem[] = [
  { id: "1", title: "Frameless Shower Enclosure", description: "Marble bathroom, chrome hinges and support bar.", image_url: heroImg, category: "Shower" },
  { id: "2", title: "Rooftop Glass Railing", description: "Stainless spigots, polished handrail.", image_url: railingImg, category: "Railing" },
  { id: "3", title: "Vanity Mirror", description: "Polished-edge mirror with thin frame.", image_url: mirrorImg, category: "Mirror" },
  { id: "4", title: "Glass Storefront", description: "Black mullion entry system.", image_url: storefrontImg, category: "Architectural" },
];

function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>(fallback);
  useEffect(() => {
    supabase.from("gallery_items").select("*").order("sort_order").then(({ data }) => {
      if (data && data.length) setItems(data as GalleryItem[]);
    });
  }, []);

  return (
    <div className="container-page py-20 md:py-28">
      <div className="eyebrow mb-4">Gallery</div>
      <h1 className="display text-4xl md:text-6xl max-w-3xl leading-[1.05]">Selected projects.</h1>
      <p className="mt-6 text-muted-foreground max-w-2xl">A look at recent custom glass, mirror and railing work.</p>

      <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((g) => (
          <figure key={g.id} className="group">
            <div className="overflow-hidden bg-muted">
              <img
                src={g.image_url}
                alt={g.title}
                loading="lazy"
                className="w-full aspect-[4/5] object-cover group-hover:scale-[1.02] transition-transform duration-700"
              />
            </div>
            <figcaption className="mt-3">
              <div className="text-sm font-medium">{g.title}</div>
              {g.category && <div className="eyebrow mt-1">{g.category}</div>}
              {g.description && <p className="text-sm text-muted-foreground mt-2">{g.description}</p>}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
