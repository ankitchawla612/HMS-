-- 014_extend_shifts.sql
ALTER TABLE IF EXISTS shifts ADD COLUMN IF NOT EXISTS location text; -- Ward A, ICU, etc.
ALTER TABLE IF EXISTS shifts ADD COLUMN IF NOT EXISTS role text; -- Nurse, Doctor, etc.
