
-- 1. Restrict sensitive columns at column level
REVOKE SELECT (phone) ON public.profiles FROM anon, authenticated;
REVOKE SELECT (stripe_account_id) ON public.chef_profiles FROM anon, authenticated;
REVOKE SELECT (admin_notes) ON public.bookings FROM anon, authenticated;
GRANT SELECT (admin_notes) ON public.bookings TO service_role;

-- 2. Lock down SECURITY DEFINER functions: only authenticated can call helpers
REVOKE EXECUTE ON FUNCTION public.get_my_phone() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_phone() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.get_my_stripe_account_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_stripe_account_id() TO authenticated;

-- Trigger functions should never be called directly
REVOKE EXECUTE ON FUNCTION public.prevent_booking_financial_changes() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at() FROM PUBLIC, anon, authenticated;

-- 3. Reviews: enforce reviewer is a real participant of the referenced booking/job
DROP POLICY IF EXISTS "Users can create reviews" ON public.reviews;
CREATE POLICY "Users can create reviews"
ON public.reviews
FOR INSERT
TO authenticated
WITH CHECK (
  reviewer_id = auth.uid()
  AND (
    (booking_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = reviews.booking_id
        AND (b.client_id = auth.uid() OR b.chef_id = auth.uid())
    ))
    OR
    (job_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.job_postings j
      LEFT JOIN public.applications a
        ON a.job_id = j.id AND a.extra_id = auth.uid() AND a.status = 'accepted'
      WHERE j.id = reviews.job_id
        AND (j.chef_id = auth.uid() OR a.extra_id = auth.uid())
    ))
  )
);
