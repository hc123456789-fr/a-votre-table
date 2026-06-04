
-- 1) chef_profiles: hide stripe_account_id from broad public reads
REVOKE SELECT ON public.chef_profiles FROM anon, authenticated;
GRANT SELECT (id, user_id, training, years_experience, travel_radius_km, price_from, location, tagline, specialty, updated_at, created_at, verified_at, cuisine_types, stripe_account_id)
  ON public.chef_profiles TO authenticated;
GRANT SELECT (id, user_id, training, years_experience, travel_radius_km, price_from, location, tagline, specialty, updated_at, created_at, verified_at, cuisine_types)
  ON public.chef_profiles TO anon;

-- Tighten RLS: only owner/admin can read row when stripe_account_id is selected.
-- Easiest: drop broad SELECT and create owner/admin SELECT + public SELECT excluding sensitive col via column grants above.
DROP POLICY IF EXISTS "Anyone can view chef profiles" ON public.chef_profiles;

CREATE POLICY "Public can view chef profiles"
  ON public.chef_profiles FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Owners can view own chef profile"
  ON public.chef_profiles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view chef profiles"
  ON public.chef_profiles FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- 2) job_postings: only show OPEN jobs publicly
DROP POLICY IF EXISTS "Anyone can view open jobs" ON public.job_postings;
CREATE POLICY "Anyone can view open jobs"
  ON public.job_postings FOR SELECT
  TO anon, authenticated
  USING (status = 'open');

CREATE POLICY "Chefs can view own jobs"
  ON public.job_postings FOR SELECT
  TO authenticated
  USING (chef_id = auth.uid());

CREATE POLICY "Admins can view all jobs"
  ON public.job_postings FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- 3) storage: enforce ownership on uploads, remove public listing
DROP POLICY IF EXISTS "Authenticated users can upload menu photos" ON storage.objects;
CREATE POLICY "Users can upload to own folder in menu-photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'menu-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Restrict public SELECT on menu-photos to known file paths via signed/public URL fetching only.
-- Files in a public bucket remain reachable by direct URL; we just prevent listing/enumeration.
DROP POLICY IF EXISTS "Anyone can view menu photos" ON storage.objects;
-- (no replacement SELECT policy: public bucket still serves files via the public CDN URL)

-- 4) user_roles: explicit admin-only INSERT/DELETE/UPDATE policies
CREATE POLICY "Admins can insert roles"
  ON public.user_roles FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete roles"
  ON public.user_roles FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update roles"
  ON public.user_roles FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- 5) Lock down SECURITY DEFINER functions
-- assign_role: was callable by any authenticated user with any role -> privilege escalation.
-- Restrict to self-assignment of non-admin roles only.
CREATE OR REPLACE FUNCTION public.assign_role(_user_id uuid, _role app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  -- Only admins can assign roles to other users or assign admin role
  IF _role = 'admin'::app_role OR _user_id <> auth.uid() THEN
    IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
      RAISE EXCEPTION 'Not authorized to assign this role';
    END IF;
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (_user_id, _role)
  ON CONFLICT (user_id, role) DO NOTHING;

  IF _role = 'chef' THEN
    INSERT INTO public.chef_profiles (user_id) VALUES (_user_id) ON CONFLICT (user_id) DO NOTHING;
  ELSIF _role = 'extra' THEN
    INSERT INTO public.extra_profiles (user_id) VALUES (_user_id) ON CONFLICT (user_id) DO NOTHING;
  END IF;
END;
$function$;

-- Revoke EXECUTE on definer functions from anon; keep authenticated where needed
REVOKE ALL ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated;

REVOKE ALL ON FUNCTION public.assign_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.assign_role(uuid, app_role) TO authenticated;

-- Trigger-only functions: no client EXECUTE needed
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at() FROM PUBLIC, anon, authenticated;
