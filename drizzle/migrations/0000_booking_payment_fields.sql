ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS stripe_payment_intent_id text,
  ADD COLUMN IF NOT EXISTS stripe_session_id text,
  ADD COLUMN IF NOT EXISTS payment_authorized_at timestamptz,
  ADD COLUMN IF NOT EXISTS payment_captured_at timestamptz,
  ADD COLUMN IF NOT EXISTS payment_refunded_at timestamptz;

GRANT ALL ON public.bookings TO service_role;
GRANT ALL ON public.transactions TO service_role;

CREATE OR REPLACE FUNCTION public.prevent_booking_financial_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.role() = 'service_role' OR public.has_role(auth.uid(), 'admin'::app_role) THEN
    RETURN NEW;
  END IF;
  IF NEW.amount IS DISTINCT FROM OLD.amount
     OR NEW.commission IS DISTINCT FROM OLD.commission
     OR NEW.chef_payout IS DISTINCT FROM OLD.chef_payout
     OR NEW.admin_notes IS DISTINCT FROM OLD.admin_notes THEN
    RAISE EXCEPTION 'Only administrators can modify booking financial fields or admin notes';
  END IF;
  IF NEW.stripe_payment_intent_id IS DISTINCT FROM OLD.stripe_payment_intent_id
     OR NEW.stripe_session_id IS DISTINCT FROM OLD.stripe_session_id
     OR NEW.payment_authorized_at IS DISTINCT FROM OLD.payment_authorized_at
     OR NEW.payment_captured_at IS DISTINCT FROM OLD.payment_captured_at
     OR NEW.payment_refunded_at IS DISTINCT FROM OLD.payment_refunded_at THEN
    RAISE EXCEPTION 'Payment fields can only be modified by the payment service';
  END IF;
  RETURN NEW;
END;
$function$;