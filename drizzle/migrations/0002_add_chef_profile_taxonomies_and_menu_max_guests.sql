ALTER TABLE public.chef_profiles
  ADD COLUMN IF NOT EXISTS event_types text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS dietary_options text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS extra_services text[] NOT NULL DEFAULT '{}';

GRANT SELECT (event_types, dietary_options, extra_services) ON public.chef_profiles TO anon, authenticated;
GRANT UPDATE (event_types, dietary_options, extra_services) ON public.chef_profiles TO authenticated;

ALTER TABLE public.menus
  ADD COLUMN IF NOT EXISTS max_guests integer;

COMMENT ON COLUMN public.chef_profiles.event_types IS 'Slugs des types d''événement proposés (source: src/lib/services.ts)';
COMMENT ON COLUMN public.chef_profiles.dietary_options IS 'Slugs des régimes alimentaires pris en charge';
COMMENT ON COLUMN public.chef_profiles.extra_services IS 'Slugs des services complémentaires proposés';
COMMENT ON COLUMN public.menus.max_guests IS 'Nombre maximum de convives pour ce menu (optionnel)';