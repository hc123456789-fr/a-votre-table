ALTER TABLE public.chef_profiles
  ADD COLUMN IF NOT EXISTS service_types text[] NOT NULL DEFAULT '{}';

COMMENT ON COLUMN public.chef_profiles.service_types IS 'Slugs of offered services (chef-a-domicile, traiteur, batch-cooking, ...)';

GRANT SELECT (service_types) ON public.chef_profiles TO anon;
GRANT SELECT (service_types) ON public.chef_profiles TO authenticated;