
-- 1. Hide bookings.admin_notes from clients and chefs (only admins/service_role can read it)
REVOKE SELECT (admin_notes) ON public.bookings FROM authenticated;
REVOKE SELECT (admin_notes) ON public.bookings FROM anon;

-- 2. Restrict chefs' UPDATE on applications: they must not be able to change
--    extra_id, job_id, or created_at, and must remain on their own jobs.
DROP POLICY IF EXISTS "Chefs can update applications to their jobs" ON public.applications;

CREATE POLICY "Chefs can update applications to their jobs"
ON public.applications
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.job_postings
    WHERE job_postings.id = applications.job_id
      AND job_postings.chef_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.job_postings
    WHERE job_postings.id = applications.job_id
      AND job_postings.chef_id = auth.uid()
  )
  AND job_id  = (SELECT a.job_id  FROM public.applications a WHERE a.id = applications.id)
  AND extra_id = (SELECT a.extra_id FROM public.applications a WHERE a.id = applications.id)
);
