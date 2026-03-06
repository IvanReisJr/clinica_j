
-- Add new role values
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'enfermagem';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'farmacia';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'financeiro';

-- Add columns to patients
ALTER TABLE public.patients 
  ADD COLUMN IF NOT EXISTS sex text,
  ADD COLUMN IF NOT EXISTS emergency_contact text,
  ADD COLUMN IF NOT EXISTS medical_record_number bigint;

-- Create sequence for medical record numbers
CREATE SEQUENCE IF NOT EXISTS public.medical_record_seq START WITH 1;
ALTER TABLE public.patients ALTER COLUMN medical_record_number SET DEFAULT nextval('public.medical_record_seq');
UPDATE public.patients SET medical_record_number = nextval('public.medical_record_seq') WHERE medical_record_number IS NULL;

-- Add columns to appointments
ALTER TABLE public.appointments 
  ADD COLUMN IF NOT EXISTS attendance_number bigint,
  ADD COLUMN IF NOT EXISTS room text;

CREATE SEQUENCE IF NOT EXISTS public.attendance_number_seq START WITH 1000;
ALTER TABLE public.appointments ALTER COLUMN attendance_number SET DEFAULT nextval('public.attendance_number_seq');
UPDATE public.appointments SET attendance_number = nextval('public.attendance_number_seq') WHERE attendance_number IS NULL;

-- System settings table
CREATE TABLE IF NOT EXISTS public.system_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read settings" ON public.system_settings 
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage settings" ON public.system_settings 
  FOR ALL TO authenticated 
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.system_settings (key, value) VALUES 
  ('call_panel_enabled', 'true'),
  ('qr_code_enabled', 'true')
ON CONFLICT (key) DO NOTHING;

-- Role permissions table
CREATE TABLE IF NOT EXISTS public.role_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role public.app_role NOT NULL,
  permission text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(role, permission)
);

ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read permissions" ON public.role_permissions 
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage permissions" ON public.role_permissions 
  FOR ALL TO authenticated 
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Insert default permissions
INSERT INTO public.role_permissions (role, permission) VALUES 
  ('admin', 'agenda.view'), ('admin', 'agenda.manage'),
  ('admin', 'pacientes.view'), ('admin', 'pacientes.manage'),
  ('admin', 'prontuario.view'), ('admin', 'prontuario.manage'),
  ('admin', 'prescricao.view'), ('admin', 'prescricao.manage'),
  ('admin', 'medicamentos.view'), ('admin', 'medicamentos.manage'),
  ('admin', 'kardex.view'), ('admin', 'kardex.manage'),
  ('admin', 'relatorios.view'),
  ('admin', 'usuarios.view'), ('admin', 'usuarios.manage'),
  ('admin', 'profissionais.view'), ('admin', 'profissionais.manage'),
  ('admin', 'configuracoes.manage'),
  ('admin', 'atendimento.iniciar'), ('admin', 'atendimento.encerrar'),
  ('admin', 'recepcao.confirmar'),
  ('recepcao', 'agenda.view'), ('recepcao', 'agenda.manage'),
  ('recepcao', 'pacientes.view'), ('recepcao', 'pacientes.manage'),
  ('recepcao', 'recepcao.confirmar'),
  ('recepcao', 'medicamentos.view'),
  ('profissional', 'agenda.view'),
  ('profissional', 'pacientes.view'),
  ('profissional', 'prontuario.view'), ('profissional', 'prontuario.manage'),
  ('profissional', 'prescricao.view'), ('profissional', 'prescricao.manage'),
  ('profissional', 'atendimento.iniciar'), ('profissional', 'atendimento.encerrar')
ON CONFLICT (role, permission) DO NOTHING;
