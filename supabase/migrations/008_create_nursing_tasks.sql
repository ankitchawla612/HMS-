-- 008_create_nursing_tasks.sql
CREATE TABLE IF NOT EXISTS nursing_tasks (
  id text PRIMARY KEY,
  patient_id uuid REFERENCES patients(id),
  patient_name text,
  room_number text,
  type text NOT NULL CHECK (type IN ('Medication', 'Vitals', 'Wound Care', 'Assessment', 'IV Care')),
  status text DEFAULT 'Pending' CHECK (status IN ('Pending', 'In-Progress', 'Completed')),
  priority text DEFAULT 'Medium' CHECK (priority IN ('High', 'Medium', 'Low')),
  due_time text,
  assigned_to text REFERENCES nurses(id),
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_tasks_nurse ON nursing_tasks(assigned_to);
