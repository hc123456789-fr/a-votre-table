REVOKE ALL ON public.project_requests FROM anon, authenticated;
GRANT INSERT (occasion, ville_ou_code_postal, date_souhaitee, nombre_convives, budget_indicatif, allergies, message, nom, email, telephone, consentement)
  ON public.project_requests TO anon, authenticated;
GRANT SELECT ON public.project_requests TO authenticated;
GRANT UPDATE (statut, notes_admin) ON public.project_requests TO authenticated;
GRANT ALL ON public.project_requests TO service_role;