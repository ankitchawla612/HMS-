-- 009_create_invoices.sql
CREATE TABLE IF NOT EXISTS invoices (
  id text PRIMARY KEY,
  patient_id uuid REFERENCES patients(id),
  patient_name text,
  date timestamptz DEFAULT now(),
  amount numeric(10,2) NOT NULL,
  paid numeric(10,2) DEFAULT 0,
  status text DEFAULT 'Pending' CHECK (status IN ('Paid', 'Partial', 'Pending', 'Overdue')),
  department text,
  items jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_invoices_patient ON invoices(patient_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
