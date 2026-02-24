-- 011_create_triage_entries.sql
CREATE TABLE IF NOT EXISTS triage_entries (
  id text PRIMARY KEY,
  patient_id uuid REFERENCES patients(id),
  patient_name text,
  age integer,
  symptoms text[] DEFAULT '{}',
  priority text NOT NULL CHECK (priority IN ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'admitted', 'discharged')),
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_triage_priority ON triage_entries(priority);
