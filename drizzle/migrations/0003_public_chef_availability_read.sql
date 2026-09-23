GRANT SELECT ON public.chef_availability TO anon;
CREATE POLICY "Public can view availability" ON public.chef_availability FOR SELECT TO anon USING (true);