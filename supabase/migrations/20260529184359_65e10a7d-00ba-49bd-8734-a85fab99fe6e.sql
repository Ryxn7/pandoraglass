
-- Create gallery_collections table
CREATE TABLE public.gallery_collections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.gallery_collections TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gallery_collections TO authenticated;
GRANT ALL ON public.gallery_collections TO service_role;

ALTER TABLE public.gallery_collections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Collections public read"
ON public.gallery_collections FOR SELECT
USING (true);

CREATE POLICY "Admins manage collections"
ON public.gallery_collections FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_gallery_collections_updated_at
BEFORE UPDATE ON public.gallery_collections
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Add collection_slug column to gallery_items so each photo can belong to a collection
ALTER TABLE public.gallery_items
ADD COLUMN collection_slug TEXT;

CREATE INDEX idx_gallery_items_collection_slug ON public.gallery_items(collection_slug);

-- Seed the four starter collections
INSERT INTO public.gallery_collections (slug, title, description, sort_order) VALUES
  ('frameless-showers', 'Frameless Showers', 'Custom frameless shower enclosures with premium hardware.', 1),
  ('glass-railings', 'Glass Railings', 'Interior and exterior glass railings with stainless or aluminum hardware.', 2),
  ('mirrors', 'Custom Mirrors', 'Wall mirrors, vanity mirrors and custom-shape mirrors with polished edges.', 3),
  ('storefronts', 'Storefronts & Architectural', 'Commercial glass storefronts and architectural glass installations.', 4);
