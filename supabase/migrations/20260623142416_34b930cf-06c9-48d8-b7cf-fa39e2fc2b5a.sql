
-- 1) SUPA_anon_security_definer_function_executable: revoke anon/PUBLIC EXECUTE on compute_booking_financials
REVOKE EXECUTE ON FUNCTION public.compute_booking_financials() FROM PUBLIC, anon;

-- 2) bookings_client_update_missing: tighten chefs UPDATE policy with WITH CHECK
DROP POLICY IF EXISTS "Chefs can update own bookings" ON public.bookings;
CREATE POLICY "Chefs can update own bookings" ON public.bookings
  FOR UPDATE TO authenticated
  USING (chef_id = auth.uid())
  WITH CHECK (
    chef_id = auth.uid()
    AND chef_id = (SELECT b.chef_id FROM public.bookings b WHERE b.id = bookings.id)
    AND client_id = (SELECT b.client_id FROM public.bookings b WHERE b.id = bookings.id)
  );

-- Add a missing client UPDATE policy? Finding mentions clients have no UPDATE. We intentionally leave clients unable to update (admin handles changes). No-op.

-- 3) chef_profiles_stripe_account_public: hide stripe_account_id via column grants
REVOKE SELECT ON public.chef_profiles FROM anon, authenticated;
GRANT SELECT (id, user_id, specialty, tagline, location, price_from, travel_radius_km, years_experience, training, cuisine_types, verified_at, created_at, updated_at) ON public.chef_profiles TO anon, authenticated;
-- Owner & admin read stripe_account_id via get_my_stripe_account_id() / service_role.

-- 4) documents_admin_notes_user_readable: revoke admin_notes column from anon/authenticated
REVOKE SELECT ON public.documents FROM anon, authenticated;
GRANT SELECT (id, user_id, type, file_url, status, created_at, updated_at) ON public.documents TO authenticated;
-- Admins read admin_notes via a SECURITY DEFINER function:
CREATE OR REPLACE FUNCTION public.get_document_admin_notes(_document_id uuid)
RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public
AS $$
DECLARE v_notes text;
BEGIN
  IF public.has_role(auth.uid(), 'admin'::app_role) THEN
    SELECT admin_notes INTO v_notes FROM public.documents WHERE id = _document_id;
    RETURN v_notes;
  END IF;
  RETURN NULL;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.get_document_admin_notes(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_document_admin_notes(uuid) TO authenticated;

-- 5) extra_profiles_cv_url_public: hide cv_url via column grants
REVOKE SELECT ON public.extra_profiles FROM anon, authenticated;
GRANT SELECT (id, user_id, skills, experience_level, hourly_rate, verified_at, created_at, updated_at) ON public.extra_profiles TO authenticated;
-- cv_url retrievable only via get_my_extra_cv_url() / get_extra_cv_url() SECURITY DEFINER funcs (already exist).

-- 6) profiles_phone_chef_extra_readable: hide phone via column grants
REVOKE SELECT ON public.profiles FROM anon, authenticated;
GRANT SELECT (id, user_id, full_name, avatar_url, bio, location, verified, created_at, updated_at) ON public.profiles TO authenticated;
-- Owner reads phone via get_my_phone(); related users via new function:
CREATE OR REPLACE FUNCTION public.get_user_phone(_user_id uuid)
RETURNS text
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public
AS $$
DECLARE v_phone text;
BEGIN
  IF auth.uid() = _user_id
     OR public.has_role(auth.uid(), 'admin'::app_role)
     OR public.users_have_relationship(auth.uid(), _user_id) THEN
    SELECT phone INTO v_phone FROM public.profiles WHERE user_id = _user_id;
    RETURN v_phone;
  END IF;
  RETURN NULL;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.get_user_phone(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_user_phone(uuid) TO authenticated;

-- Ensure service_role keeps full access
GRANT ALL ON public.chef_profiles, public.documents, public.extra_profiles, public.profiles TO service_role;
