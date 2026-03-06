-- Add photo_url column to patients
ALTER TABLE public.patients ADD COLUMN IF NOT EXISTS photo_url text;

-- Create storage bucket for patient photos
INSERT INTO storage.buckets (id, name, public) VALUES ('patient-photos', 'patient-photos', true) ON CONFLICT (id) DO NOTHING;

-- Create storage bucket for institution logo
INSERT INTO storage.buckets (id, name, public) VALUES ('institution', 'institution', true) ON CONFLICT (id) DO NOTHING;

-- RLS policies for patient-photos bucket
CREATE POLICY "Authenticated can upload patient photos"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'patient-photos');

CREATE POLICY "Anyone can view patient photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'patient-photos');

CREATE POLICY "Authenticated can update patient photos"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'patient-photos');

CREATE POLICY "Authenticated can delete patient photos"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'patient-photos');

-- RLS policies for institution bucket
CREATE POLICY "Authenticated can upload institution files"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'institution');

CREATE POLICY "Anyone can view institution files"
ON storage.objects FOR SELECT
USING (bucket_id = 'institution');

CREATE POLICY "Authenticated can update institution files"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'institution');

CREATE POLICY "Authenticated can delete institution files"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'institution');