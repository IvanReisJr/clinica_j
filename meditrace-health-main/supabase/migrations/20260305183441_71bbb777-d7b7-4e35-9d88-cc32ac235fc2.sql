
-- Add DELETE policies for professionals, patients, and appointments
CREATE POLICY "Authenticated can delete professionals"
  ON public.professionals FOR DELETE TO authenticated
  USING (true);

CREATE POLICY "Authenticated can delete patients"
  ON public.patients FOR DELETE TO authenticated
  USING (true);

CREATE POLICY "Authenticated can delete appointments"
  ON public.appointments FOR DELETE TO authenticated
  USING (true);
