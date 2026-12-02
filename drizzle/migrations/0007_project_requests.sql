CREATE TYPE public.project_request_status AS ENUM ('nouveau', 'contacte', 'converti', 'clos');

CREATE TABLE public.project_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  occasion text NOT NULL,
  ville_ou_code_postal text NOT NULL,
  date_souhaitee date,
  nombre_convives integer NOT NULL,
  budget_indicatif numeric,
  allergies text,
  message text,
  nom text NOT NULL,
  email text NOT NULL,
  telephone text NOT NULL,
  consentement boolean NOT NULL DEFAULT false,
  statut public.project_request_status NOT NULL DEFAULT 'nouveau',
  notes_admin text,
  CONSTRAINT project_requests_occasion_len CHECK (char_length(btrim(occasion)) BETWEEN 1 AND 100),
  CONSTRAINT project_requests_ville_len CHECK (char_length(btrim(ville_ou_code_postal)) BETWEEN 2 AND 100),
  CONSTRAINT project_requests_convives_range CHECK (nombre_convives BETWEEN 1 AND 500),
  CONSTRAINT project_requests_budget_range CHECK (budget_indicatif IS NULL OR budget_indicatif BETWEEN 0 AND 100000),
  CONSTRAINT project_requests_allergies_len CHECK (allergies IS NULL OR char_length(allergies) <= 1000),
  CONSTRAINT project_requests_message_len CHECK (message IS NULL OR char_length(message) <= 2000),
  CONSTRAINT project_requests_nom_len CHECK (char_length(btrim(nom)) BETWEEN 2 AND 120),
  CONSTRAINT project_requests_email_format CHECK (char_length(email) <= 255 AND email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  CONSTRAINT project_requests_telephone_len CHECK (char_length(btrim(telephone)) BETWEEN 6 AND 30),
  CONSTRAINT project_requests_notes_len CHECK (notes_admin IS NULL OR char_length(notes_admin) <= 5000)
);

CREATE INDEX project_requests_statut_created_idx ON public.project_requests (statut, created_at DESC);

GRANT INSERT (occasion, ville_ou_code_postal, date_souhaitee, nombre_convives, budget_indicatif, allergies, message, nom, email, telephone, consentement)
  ON public.project_requests TO anon, authenticated;
GRANT SELECT ON public.project_requests TO authenticated;
GRANT UPDATE (statut, notes_admin) ON public.project_requests TO authenticated;
GRANT ALL ON public.project_requests TO service_role;

ALTER TABLE public.project_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a project request"
  ON public.project_requests FOR INSERT TO anon, authenticated
  WITH CHECK (consentement = true AND statut = 'nouveau' AND notes_admin IS NULL);

CREATE POLICY "Admins can read project requests"
  ON public.project_requests FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Admins can update project requests"
  ON public.project_requests FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE OR REPLACE FUNCTION public.notify_admins_new_project_request()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, content, link, metadata)
  SELECT ur.user_id,
         'admin_alert'::public.notification_type,
         'Nouveau projet sur mesure',
         left(NEW.occasion || ' · ' || NEW.nombre_convives || ' convives · ' || NEW.ville_ou_code_postal, 200),
         '/admin',
         jsonb_build_object('project_request_id', NEW.id)
  FROM public.user_roles ur
  WHERE ur.role = 'admin'::public.app_role;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.notify_admins_new_project_request() FROM public, anon, authenticated;

CREATE TRIGGER project_requests_notify_admins
  AFTER INSERT ON public.project_requests
  FOR EACH ROW EXECUTE FUNCTION public.notify_admins_new_project_request();