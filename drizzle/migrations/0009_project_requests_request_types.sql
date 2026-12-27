ALTER TABLE public.project_requests
  ADD COLUMN type_demande text NOT NULL DEFAULT 'particulier',
  ADD COLUMN entreprise text,
  ADD COLUMN details jsonb NOT NULL DEFAULT '{}'::jsonb,
  ALTER COLUMN ville_ou_code_postal DROP NOT NULL,
  ALTER COLUMN nombre_convives DROP NOT NULL,
  ALTER COLUMN telephone DROP NOT NULL,
  ADD CONSTRAINT project_requests_type CHECK (type_demande IN ('particulier', 'entreprise', 'extra', 'contact')),
  ADD CONSTRAINT project_requests_entreprise_len CHECK (entreprise IS NULL OR char_length(entreprise) <= 160),
  ADD CONSTRAINT project_requests_details_size CHECK (jsonb_typeof(details) = 'object' AND char_length(details::text) <= 2000),
  ADD CONSTRAINT project_requests_required_by_type CHECK (
    type_demande = 'contact'
    OR (ville_ou_code_postal IS NOT NULL AND telephone IS NOT NULL
        AND (type_demande = 'extra' OR nombre_convives IS NOT NULL)));

CREATE OR REPLACE FUNCTION public.notify_admins_new_project_request()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, content, link, metadata)
  SELECT ur.user_id, 'admin_alert'::public.notification_type, 'Nouvelle demande',
         left(concat_ws(' · ', NEW.occasion, NEW.nombre_convives || ' convives', NEW.ville_ou_code_postal), 200),
         '/admin', jsonb_build_object('project_request_id', NEW.id)
  FROM public.user_roles ur WHERE ur.role = 'admin'::public.app_role;
  RETURN NEW;
END;
$$;