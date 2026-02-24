-- 012_extend_encounters.sql
ALTER TABLE IF EXISTS encounters ADD COLUMN IF NOT EXISTS type text 
  CHECK (type IN ('Outpatient Visit', 'Inpatient Admission', 'Emergency', 'Telehealth'));
ALTER TABLE IF EXISTS encounters ADD COLUMN IF NOT EXISTS chief_complaint text;
ALTER TABLE IF EXISTS encounters ADD COLUMN IF NOT EXISTS disposition text 
  CHECK (disposition IN ('Admitted', 'Discharged', 'Transferred', 'Observation'));
ALTER TABLE IF EXISTS encounters ADD COLUMN IF NOT EXISTS icd_code text;
ALTER TABLE IF EXISTS encounters ADD COLUMN IF NOT EXISTS attending_provider_id text REFERENCES doctors(id);
