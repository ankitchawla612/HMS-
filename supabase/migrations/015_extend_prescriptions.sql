-- 015_extend_prescriptions.sql
ALTER TABLE IF EXISTS prescriptions ADD COLUMN IF NOT EXISTS dosage text;
ALTER TABLE IF EXISTS prescriptions ADD COLUMN IF NOT EXISTS frequency text;
ALTER TABLE IF EXISTS prescriptions ADD COLUMN IF NOT EXISTS route text;
ALTER TABLE IF EXISTS prescriptions ADD COLUMN IF NOT EXISTS indication text;
ALTER TABLE IF EXISTS prescriptions ADD COLUMN IF NOT EXISTS start_date date;
ALTER TABLE IF EXISTS prescriptions ADD COLUMN IF NOT EXISTS status text DEFAULT 'Active';
