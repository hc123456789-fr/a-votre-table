
-- Fix 1: assign_role escalation — only allow self-assignment if user has no role yet (or admin)
CREATE OR REPLACE FUNCTION public.assign_role(_user_id uuid, _role app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Admins can assign anything
  IF public.has_role(auth.uid(), 'admin'::app_role) THEN
    NULL;
  ELSE
    -- Non-admin path: must be self, never admin, and only if no existing role
    IF _role = 'admin'::app_role THEN
      RAISE EXCEPTION 'Not authorized to assign admin role';
    END IF;
    IF _user_id <> auth.uid() THEN
      RAISE EXCEPTION 'Not authorized to assign roles to other users';
    END IF;
    IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id) THEN
      RAISE EXCEPTION 'Role already assigned';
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
$$;

-- Fix 2: compute booking financial fields server-side on INSERT
CREATE OR REPLACE FUNCTION public.compute_booking_financials()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_price numeric;
  v_amount numeric;
  v_commission numeric;
BEGIN
  -- Admins may set values explicitly
  IF public.has_role(auth.uid(), 'admin'::app_role) THEN
    RETURN NEW;
  END IF;

  IF NEW.menu_id IS NULL THEN
    RAISE EXCEPTION 'menu_id is required to compute booking financials';
  END IF;

  SELECT price_per_person INTO v_price
  FROM public.menus
  WHERE id = NEW.menu_id AND chef_id = NEW.chef_id AND is_published = true;

  IF v_price IS NULL THEN
    RAISE EXCEPTION 'Invalid menu for this chef';
  END IF;

  IF NEW.guests IS NULL OR NEW.guests <= 0 THEN
    RAISE EXCEPTION 'guests must be greater than zero';
  END IF;

  v_amount := round((v_price * NEW.guests)::numeric, 2);
  v_commission := round((v_amount * 0.15)::numeric, 2);

  NEW.amount := v_amount;
  NEW.commission := v_commission;
  NEW.chef_payout := v_amount - v_commission;
  NEW.admin_notes := NULL;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS compute_booking_financials_trg ON public.bookings;
CREATE TRIGGER compute_booking_financials_trg
BEFORE INSERT ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.compute_booking_financials();
