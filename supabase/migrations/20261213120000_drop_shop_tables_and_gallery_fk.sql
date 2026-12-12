-- Contact form inserts go through the submit-contact edge function (service role),
-- so the public INSERT policy is no longer needed. Matches what was done for quotes.
DROP POLICY IF EXISTS "Anyone create message" ON public.contact_messages;

-- Remove tables left over from the removed shop. No code reads or writes them.
-- Order matters: products references categories.
DROP TABLE IF EXISTS public.orders;
DROP TABLE IF EXISTS public.products;
DROP TABLE IF EXISTS public.categories;

-- Link photos to their collection so renaming a collection's slug carries its photos
-- along, and deleting a collection leaves its photos unassigned (NULL) instead of
-- pointing at a slug that no longer exists.
ALTER TABLE public.gallery_items
  ADD CONSTRAINT gallery_items_collection_slug_fkey
  FOREIGN KEY (collection_slug)
  REFERENCES public.gallery_collections (slug)
  ON UPDATE CASCADE
  ON DELETE SET NULL;
