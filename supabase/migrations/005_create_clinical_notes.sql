-- 005_create_clinical_notes.sql
CREATE TABLE IF NOT EXISTS clinical_notes (
  id text PRIMARY KEY,
  patient_id uuid REFERENCES patients(id),
  author_id text REFERENCES doctors(id),
  type text NOT NULL CHECK (type IN ('SOAP', 'Progress', 'Discharge', 'Admission', 'Consult')),
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notes_patient ON clinical_notes(patient_id);
