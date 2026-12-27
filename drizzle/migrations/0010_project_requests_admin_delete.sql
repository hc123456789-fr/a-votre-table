GRANT DELETE ON public.project_requests TO authenticated;
CREATE POLICY "Admins can delete project requests" ON public.project_requests
  FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));