
-- Table menus (complete menus published by chefs)
CREATE TABLE public.menus (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  chef_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  price_per_person numeric,
  cover_photo_url text,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Table menu_items (dishes composing each menu)
CREATE TABLE public.menu_items (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  menu_id uuid NOT NULL REFERENCES public.menus(id) ON DELETE CASCADE,
  category menu_category NOT NULL DEFAULT 'plat',
  name text NOT NULL,
  description text,
  photo_url text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_menus_chef_id ON public.menus(chef_id);
CREATE INDEX idx_menu_items_menu_id ON public.menu_items(menu_id);

-- Updated_at trigger for menus
CREATE TRIGGER update_menus_updated_at BEFORE UPDATE ON public.menus
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- RLS on menus
ALTER TABLE public.menus ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published menus" ON public.menus
  FOR SELECT USING (is_published = true);

CREATE POLICY "Chefs can view own menus" ON public.menus
  FOR SELECT TO authenticated USING (chef_id = auth.uid());

CREATE POLICY "Chefs can insert own menus" ON public.menus
  FOR INSERT TO authenticated WITH CHECK (chef_id = auth.uid());

CREATE POLICY "Chefs can update own menus" ON public.menus
  FOR UPDATE TO authenticated USING (chef_id = auth.uid()) WITH CHECK (chef_id = auth.uid());

CREATE POLICY "Chefs can delete own menus" ON public.menus
  FOR DELETE TO authenticated USING (chef_id = auth.uid());

-- RLS on menu_items
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view items of published menus" ON public.menu_items
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.menus WHERE menus.id = menu_items.menu_id AND menus.is_published = true
  ));

CREATE POLICY "Chefs can view own menu items" ON public.menu_items
  FOR SELECT TO authenticated USING (EXISTS (
    SELECT 1 FROM public.menus WHERE menus.id = menu_items.menu_id AND menus.chef_id = auth.uid()
  ));

CREATE POLICY "Chefs can insert own menu items" ON public.menu_items
  FOR INSERT TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM public.menus WHERE menus.id = menu_items.menu_id AND menus.chef_id = auth.uid()
  ));

CREATE POLICY "Chefs can update own menu items" ON public.menu_items
  FOR UPDATE TO authenticated USING (EXISTS (
    SELECT 1 FROM public.menus WHERE menus.id = menu_items.menu_id AND menus.chef_id = auth.uid()
  ));

CREATE POLICY "Chefs can delete own menu items" ON public.menu_items
  FOR DELETE TO authenticated USING (EXISTS (
    SELECT 1 FROM public.menus WHERE menus.id = menu_items.menu_id AND menus.chef_id = auth.uid()
  ));

-- Storage bucket for menu photos
INSERT INTO storage.buckets (id, name, public) VALUES ('menu-photos', 'menu-photos', true);

-- Storage RLS policies
CREATE POLICY "Anyone can view menu photos" ON storage.objects
  FOR SELECT USING (bucket_id = 'menu-photos');

CREATE POLICY "Authenticated users can upload menu photos" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'menu-photos');

CREATE POLICY "Users can update own menu photos" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'menu-photos' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete own menu photos" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'menu-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
