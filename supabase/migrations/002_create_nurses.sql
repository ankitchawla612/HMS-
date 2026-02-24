-- 002_create_nurses.sql
CREATE TABLE IF NOT EXISTS nurses (
  id text PRIMARY KEY,
  name text NOT NULL,
  role text NOT NULL,
  department text NOT NULL,
  shift text CHECK (shift IN ('Morning', 'Afternoon', 'Night')),
  status text DEFAULT 'Active' CHECK (status IN ('Active', 'On Leave', 'Off Duty')),
  phone text,
  email text,
  experience integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
