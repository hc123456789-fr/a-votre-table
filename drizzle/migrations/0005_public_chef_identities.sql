CREATE OR REPLACE FUNCTION public.get_public_chef_identities(_user_ids uuid[] DEFAULT NULL)
RETURNS TABLE(user_id uuid, full_name text, avatar_url text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.user_id, btrim(p.full_name) AS full_name, p.avatar_url
  FROM public.profiles p
  JOIN public.chef_profiles c ON c.user_id = p.user_id
  WHERE EXISTS (
      SELECT 1 FROM public.user_roles r
      WHERE r.user_id = p.user_id AND r.role = 'chef'::public.app_role
    )
    AND (_user_ids IS NULL OR p.user_id = ANY(_user_ids))
    AND nullif(btrim(p.full_name), '') IS NOT NULL
    AND lower(btrim(p.full_name)) <> 'chef'
    AND nullif(btrim(p.avatar_url), '') IS NOT NULL
    AND nullif(btrim(c.location), '') IS NOT NULL
    AND (nullif(btrim(c.tagline), '') IS NOT NULL OR nullif(btrim(c.specialty), '') IS NOT NULL)
$$;

COMMENT ON FUNCTION public.get_public_chef_identities(uuid[]) IS
  'Public chef identity (user_id, full_name, avatar_url) for presentable chefs only; mirrors isPresentableChef. Never add private columns.';

REVOKE ALL ON FUNCTION public.get_public_chef_identities(uuid[]) FROM public;
GRANT EXECUTE ON FUNCTION public.get_public_chef_identities(uuid[]) TO anon, authenticated, service_role;