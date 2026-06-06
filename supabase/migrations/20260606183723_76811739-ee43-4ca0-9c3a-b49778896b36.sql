
-- 1. Add cv_url to extra_profiles
ALTER TABLE public.extra_profiles ADD COLUMN IF NOT EXISTS cv_url text;

-- 2. Extra gallery photos
CREATE TABLE IF NOT EXISTS public.extra_gallery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  photo_url text NOT NULL,
  storage_path text,
  caption text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_extra_gallery_user ON public.extra_gallery(user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.extra_gallery TO authenticated;
GRANT ALL ON public.extra_gallery TO service_role;

ALTER TABLE public.extra_gallery ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can view extra gallery"
  ON public.extra_gallery FOR SELECT TO authenticated USING (true);
CREATE POLICY "Extras manage own gallery"
  ON public.extra_gallery FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- 3. Multiple photos per menu item
CREATE TABLE IF NOT EXISTS public.menu_item_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES public.menu_items(id) ON DELETE CASCADE,
  photo_url text NOT NULL,
  storage_path text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_menu_item_photos_item ON public.menu_item_photos(item_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.menu_item_photos TO authenticated;
GRANT SELECT ON public.menu_item_photos TO anon;
GRANT ALL ON public.menu_item_photos TO service_role;

ALTER TABLE public.menu_item_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view photos of published menus"
  ON public.menu_item_photos FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.menu_items mi
    JOIN public.menus m ON m.id = mi.menu_id
    WHERE mi.id = menu_item_photos.item_id AND m.is_published = true
  ));
CREATE POLICY "Chefs view own item photos"
  ON public.menu_item_photos FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.menu_items mi
    JOIN public.menus m ON m.id = mi.menu_id
    WHERE mi.id = menu_item_photos.item_id AND m.chef_id = auth.uid()
  ));
CREATE POLICY "Chefs manage own item photos"
  ON public.menu_item_photos FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.menu_items mi
    JOIN public.menus m ON m.id = mi.menu_id
    WHERE mi.id = menu_item_photos.item_id AND m.chef_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.menu_items mi
    JOIN public.menus m ON m.id = mi.menu_id
    WHERE mi.id = menu_item_photos.item_id AND m.chef_id = auth.uid()
  ));

-- 4. Storage policies for avatars (private bucket, owner write, authenticated read)
CREATE POLICY "avatars_read_auth"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'avatars');
CREATE POLICY "avatars_owner_insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "avatars_owner_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "avatars_owner_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 5. Storage policies for extra-gallery (private bucket, owner write, authenticated read)
CREATE POLICY "gallery_read_auth"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'extra-gallery');
CREATE POLICY "gallery_owner_insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'extra-gallery' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "gallery_owner_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'extra-gallery' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "gallery_owner_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'extra-gallery' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 6. Storage policies for extra-cvs (private bucket, owner + chefs read, owner write)
CREATE POLICY "cvs_owner_read"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'extra-cvs' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "cvs_chef_read"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'extra-cvs' AND public.has_role(auth.uid(), 'chef'::app_role));
CREATE POLICY "cvs_owner_insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'extra-cvs' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "cvs_owner_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'extra-cvs' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "cvs_owner_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'extra-cvs' AND (storage.foldername(name))[1] = auth.uid()::text);
