-- 013_create_audit_logs.sql
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id),
  user_name text, -- Cache for display
  role text,
  action text NOT NULL, -- 'VIEW', 'CREATE', 'UPDATE', 'DELETE', etc.
  resource_type text, -- 'patient', 'appointment', etc.
  resource_id text,
  details jsonb,
  ip_address text,
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_time ON audit_logs(created_at DESC);
