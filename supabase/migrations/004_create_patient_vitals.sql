-- 004_create_patient_vitals.sql
CREATE TABLE IF NOT EXISTS patient_vitals (
  id text PRIMARY KEY,
  patient_id uuid REFERENCES patients(id),
  bp_systolic integer,
  bp_diastolic integer,
  pulse integer,
  temp numeric(4,1),
  spo2 integer,
  respiratory_rate integer,
  weight numeric(5,1),
  recorded_by text,
  recorded_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_vitals_patient ON patient_vitals(patient_id);
CREATE INDEX IF NOT EXISTS idx_vitals_time ON patient_vitals(recorded_at DESC);
