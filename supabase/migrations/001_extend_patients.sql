-- 001_extend_patients.sql
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS age integer;
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS blood_group text;
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS allergies text[] DEFAULT '{}';
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS insurance text;
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS member_id text;
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS address text;
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS status text DEFAULT 'Active'
  CHECK (status IN ('Active', 'Discharged', 'Follow-up'));
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS type text DEFAULT 'Outpatient'
  CHECK (type IN ('Outpatient', 'Inpatient', 'Emergency'));
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS emergency_contact text;
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS emergency_phone text;
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS primary_diagnosis text;
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS admission_date timestamptz;
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS room_number text;
ALTER TABLE IF EXISTS patients ADD COLUMN IF NOT EXISTS last_visit_date timestamptz;
