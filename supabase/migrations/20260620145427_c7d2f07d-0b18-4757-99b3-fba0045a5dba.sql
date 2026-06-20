
-- 1. Fix users_have_relationship: remove self-referencing messages branch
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
      WHERE ((j.chef_id = _a AND a.extra_id = _b)
          OR (j.chef_id = _b AND a.extra_id = _a))
        AND a.status = 'accepted'
    );
$$;

-- 2. Fix cvs_chef_read storage policy: require accepted application
DROP POLICY IF EXISTS "cvs_chef_read" ON storage.objects;
CREATE POLICY "cvs_chef_read"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'extra-cvs'
  AND EXISTS (
    SELECT 1
    FROM public.applications a
    JOIN public.job_postings j ON j.id = a.job_id
    WHERE j.chef_id = auth.uid()
      AND a.status = 'accepted'
      AND (storage.foldername(name))[1] = a.extra_id::text
  )
);

-- 3. Restrict documents.admin_notes from owner reads
REVOKE SELECT (admin_notes) ON public.documents FROM anon, authenticated;
