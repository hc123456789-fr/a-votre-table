CREATE FUNCTION public.get_public_chef_bio(_user_id uuid)
RETURNS TABLE(bio text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.bio
  FROM public.profiles p
  JOIN public.get_public_chef_identities(ARRAY[_user_id]) c ON c.user_id = p.user_id
$$;
COMMENT ON FUNCTION public.get_public_chef_bio(uuid) IS 'Public presentation text only for chefs eligible through get_public_chef_identities; no other profile fields are exposed.';
REVOKE ALL ON FUNCTION public.get_public_chef_bio(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.get_public_chef_bio(uuid) TO anon, authenticated, service_role;