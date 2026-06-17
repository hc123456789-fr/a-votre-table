
-- 1) Hide cv_url column from public reads; only owner can read via RPC
REVOKE SELECT (cv_url) ON public.extra_profiles FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_my_extra_cv_url()
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT cv_url FROM public.extra_profiles WHERE user_id = auth.uid();
$$;
REVOKE EXECUTE ON FUNCTION public.get_my_extra_cv_url() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_extra_cv_url() TO authenticated;

-- Allow a chef to read an extra's CV only if they have accepted that extra's application
CREATE OR REPLACE FUNCTION public.get_extra_cv_url(_extra_user_id uuid)
RETURNS text
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_url text;
BEGIN
  IF auth.uid() = _extra_user_id THEN
    SELECT cv_url INTO v_url FROM public.extra_profiles WHERE user_id = _extra_user_id;
    RETURN v_url;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.applications a
    JOIN public.job_postings j ON j.id = a.job_id
    WHERE a.extra_id = _extra_user_id
      AND a.status = 'accepted'
      AND j.chef_id = auth.uid()
  ) OR public.has_role(auth.uid(), 'admin'::app_role) THEN
    SELECT cv_url INTO v_url FROM public.extra_profiles WHERE user_id = _extra_user_id;
    RETURN v_url;
  END IF;

  RETURN NULL;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.get_extra_cv_url(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_extra_cv_url(uuid) TO authenticated;

-- 2) Restrict messages INSERT to users with an existing relationship
CREATE OR REPLACE FUNCTION public.users_have_relationship(_a uuid, _b uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE (b.client_id = _a AND b.chef_id = _b)
         OR (b.client_id = _b AND b.chef_id = _a)
    )
    OR EXISTS (
      SELECT 1 FROM public.applications a
      JOIN public.job_postings j ON j.id = a.job_id
      WHERE (j.chef_id = _a AND a.extra_id = _b)
         OR (j.chef_id = _b AND a.extra_id = _a)
    )
    OR EXISTS (
      SELECT 1 FROM public.messages m
      WHERE (m.sender_id = _a AND m.receiver_id = _b)
         OR (m.sender_id = _b AND m.receiver_id = _a)
    );
$$;
REVOKE EXECUTE ON FUNCTION public.users_have_relationship(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.users_have_relationship(uuid, uuid) TO authenticated;

DROP POLICY IF EXISTS "Users can send messages" ON public.messages;
CREATE POLICY "Users can send messages"
ON public.messages
FOR INSERT
TO authenticated
WITH CHECK (
  sender_id = auth.uid()
  AND (
    public.users_have_relationship(auth.uid(), receiver_id)
    OR public.has_role(auth.uid(), 'admin'::app_role)
  )
);
