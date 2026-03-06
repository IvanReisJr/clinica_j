
-- Triage table for pre-consultation vitals
CREATE TABLE public.triage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL,
  blood_pressure text,
  temperature numeric(4,1),
  weight numeric(5,1),
  height numeric(4,1),
  saturation integer,
  observations text,
  performed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.triage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read triage" ON public.triage FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated can insert triage" ON public.triage FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can update triage" ON public.triage FOR UPDATE TO authenticated USING (true);

-- Add time tracking columns to appointments
ALTER TABLE public.appointments
  ADD COLUMN IF NOT EXISTS confirmed_at timestamptz,
  ADD COLUMN IF NOT EXISTS attendance_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS attendance_finished_at timestamptz,
  ADD COLUMN IF NOT EXISTS is_encaixe boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS triage_completed boolean DEFAULT false;

-- Add triage setting
INSERT INTO public.system_settings (key, value) VALUES ('triage_enabled', 'false') ON CONFLICT DO NOTHING;

-- Realtime for appointments
ALTER PUBLICATION supabase_realtime ADD TABLE public.appointments;
