
-- 1) Prevent chefs from modifying financial / admin fields on bookings
CREATE OR REPLACE FUNCTION public.prevent_booking_financial_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin'::app_role) THEN
    RETURN NEW;
  END IF;
  IF NEW.amount IS DISTINCT FROM OLD.amount
     OR NEW.commission IS DISTINCT FROM OLD.commission
     OR NEW.chef_payout IS DISTINCT FROM OLD.chef_payout
     OR NEW.admin_notes IS DISTINCT FROM OLD.admin_notes THEN
    RAISE EXCEPTION 'Only administrators can modify booking financial fields or admin notes';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS prevent_booking_financial_changes ON public.bookings;
CREATE TRIGGER prevent_booking_financial_changes
BEFORE UPDATE ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.prevent_booking_financial_changes();

-- 2) Hide stripe_account_id from clients/public
REVOKE SELECT (stripe_account_id) ON public.chef_profiles FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_my_stripe_account_id()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT stripe_account_id FROM public.chef_profiles WHERE user_id = auth.uid();
$$;
GRANT EXECUTE ON FUNCTION public.get_my_stripe_account_id() TO authenticated;

-- 3) Hide phone from other users
REVOKE SELECT (phone) ON public.profiles FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_my_phone()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT phone FROM public.profiles WHERE user_id = auth.uid();
$$;
GRANT EXECUTE ON FUNCTION public.get_my_phone() TO authenticated;

-- 4) Restrict extra CV storage reads to chefs who received an application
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
      AND a.extra_id::text = (storage.foldername(name))[1]
  )
);
