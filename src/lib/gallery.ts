// Public gallery data, used by route loaders so pages render with real photos on the
// server (no placeholder flash, and search engines see the actual content).
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type GalleryPhoto = Pick<
  Tables<"gallery_items">,
  "id" | "title" | "description" | "image_url"
>;

export type CollectionSummary = Pick<
  Tables<"gallery_collections">,
  "slug" | "title" | "description"
> & {
  /** The collection's cover image, or its first photo if it has no cover. */
  cover: string | null;
};

/** All collections in display order. */
export async function getCollections(): Promise<CollectionSummary[]> {
  const { data, error } = await supabase
    .from("gallery_collections")
    .select("slug, title, description, cover_image_url, gallery_items(image_url)")
    .order("sort_order")
    .order("sort_order", { referencedTable: "gallery_items" })
    .limit(1, { referencedTable: "gallery_items" });
  if (error) throw error;
  return data.map(({ cover_image_url, gallery_items, ...c }) => ({
    ...c,
    cover: cover_image_url ?? gallery_items[0]?.image_url ?? null,
  }));
}

/** One collection and its photos in display order, or null if the slug doesn't exist. */
export async function getCollection(slug: string) {
  const [collection, photos] = await Promise.all([
    supabase
      .from("gallery_collections")
      .select("slug, title, description")
      .eq("slug", slug)
      .maybeSingle(),
    supabase
      .from("gallery_items")
      .select("id, title, description, image_url")
      .eq("collection_slug", slug)
      .order("sort_order"),
  ]);
  if (collection.error) throw collection.error;
  if (photos.error) throw photos.error;
  return collection.data ? { collection: collection.data, photos: photos.data } : null;
}

/** How long loaded gallery data is reused when navigating around the site. */
export const GALLERY_STALE_TIME = 60_000;
