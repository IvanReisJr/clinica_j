
-- Drop the existing check constraint that's blocking status updates
ALTER TABLE public.appointments DROP CONSTRAINT IF EXISTS appointments_status_check;

-- Add new check constraint with all valid statuses
ALTER TABLE public.appointments ADD CONSTRAINT appointments_status_check 
  CHECK (status IN ('agendado', 'confirmado', 'aguardando', 'triagem', 'em_atendimento', 'atendido', 'faltou', 'cancelado'));

-- Add columns for atestado tracking on medical_records
ALTER TABLE public.medical_records 
  ADD COLUMN IF NOT EXISTS appointment_id uuid REFERENCES public.appointments(id),
  ADD COLUMN IF NOT EXISTS atestado_dias integer,
  ADD COLUMN IF NOT EXISTS atestado_inicio date,
  ADD COLUMN IF NOT EXISTS atestado_retorno date,
  ADD COLUMN IF NOT EXISTS atestado_observacoes text;

-- Allow update and delete on medical_records
CREATE POLICY "Authenticated can update medical_records" ON public.medical_records FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated can delete medical_records" ON public.medical_records FOR DELETE TO authenticated USING (true);

-- Allow update and delete on prescriptions
CREATE POLICY "Authenticated can update prescriptions" ON public.prescriptions FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated can delete prescriptions" ON public.prescriptions FOR DELETE TO authenticated USING (true);
