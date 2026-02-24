-- 006_create_lab_results.sql
CREATE TABLE IF NOT EXISTS lab_results (
  id text PRIMARY KEY,
  patient_id uuid REFERENCES patients(id),
  doctor_id text REFERENCES doctors(id),
  test_name text NOT NULL,
  category text NOT NULL,
  value numeric,
  unit text,
  ref_range text,
  trend text CHECK (trend IN ('up', 'down', 'stable')),
  is_abnormal text CHECK (is_abnormal IN ('High', 'Low', 'Normal')),
  is_critical boolean DEFAULT false,
  status text DEFAULT 'Pending' CHECK (status IN ('Pending', 'Processing', 'Ready', 'Delivered')),
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_labs_patient ON lab_results(patient_id);
