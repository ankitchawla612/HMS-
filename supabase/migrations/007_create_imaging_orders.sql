-- 007_create_imaging_orders.sql
CREATE TABLE IF NOT EXISTS imaging_orders (
  id text PRIMARY KEY,
  patient_id uuid REFERENCES patients(id),
  patient_name text,
  modality text NOT NULL CHECK (modality IN ('X-Ray', 'CT', 'MRI', 'Ultrasound', 'Mammography')),
  body_part text NOT NULL,
  indication text,
  priority text DEFAULT 'Routine' CHECK (priority IN ('Routine', 'Urgent', 'STAT')),
  status text DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'In-Progress', 'Completed', 'Reported')),
  ordered_by text REFERENCES doctors(id),
  ordered_date timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_imaging_patient ON imaging_orders(patient_id);
