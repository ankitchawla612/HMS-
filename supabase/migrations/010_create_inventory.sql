-- 010_create_inventory.sql
CREATE TABLE IF NOT EXISTS inventory (
  id text PRIMARY KEY,
  name text NOT NULL,
  generic_name text,
  category text NOT NULL,
  stock integer DEFAULT 0,
  total_stock integer DEFAULT 0,
  batch text,
  expiry_date date,
  reorder_level integer DEFAULT 10,
  status text DEFAULT 'Normal' CHECK (status IN ('Normal', 'Low', 'Expiring', 'Out')),
  unit_price numeric(10,2) DEFAULT 0
);
