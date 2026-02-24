-- Migration 025: Admin Setup Tables
-- Adds setup_completed to hospitals, creates wards, beds, and hospital_equipment tables.

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. setup_completed flag on hospitals
-- ─────────────────────────────────────────────────────────────────────────────
ALTER TABLE public.hospitals
    ADD COLUMN IF NOT EXISTS setup_completed BOOLEAN NOT NULL DEFAULT false;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. Wards table (create if not exists)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.wards (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID        NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
    name        TEXT        NOT NULL,
    type        TEXT        NOT NULL DEFAULT 'General',
    capacity    INTEGER     NOT NULL DEFAULT 0,
    occupancy   INTEGER     NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.wards ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'wards' AND policyname = 'wards_hospital_select'
    ) THEN
        CREATE POLICY "wards_hospital_select" ON public.wards
            FOR SELECT USING (hospital_id = public.get_auth_hospital_id());
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'wards' AND policyname = 'wards_hospital_insert'
    ) THEN
        CREATE POLICY "wards_hospital_insert" ON public.wards
            FOR INSERT WITH CHECK (hospital_id = public.get_auth_hospital_id());
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'wards' AND policyname = 'wards_hospital_update'
    ) THEN
        CREATE POLICY "wards_hospital_update" ON public.wards
            FOR UPDATE USING (hospital_id = public.get_auth_hospital_id());
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'wards' AND policyname = 'wards_hospital_delete'
    ) THEN
        CREATE POLICY "wards_hospital_delete" ON public.wards
            FOR DELETE USING (hospital_id = public.get_auth_hospital_id());
    END IF;
END $$;

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. Beds table (create if not exists)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.beds (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID        NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
    ward_id     UUID        NOT NULL REFERENCES public.wards(id) ON DELETE CASCADE,
    bed_number  TEXT        NOT NULL,
    status      TEXT        NOT NULL DEFAULT 'Available'
                CHECK (status IN ('Available', 'Occupied', 'Cleaning', 'Maintenance')),
    patient_id  TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.beds ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'beds' AND policyname = 'beds_hospital_select'
    ) THEN
        CREATE POLICY "beds_hospital_select" ON public.beds
            FOR SELECT USING (hospital_id = public.get_auth_hospital_id());
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'beds' AND policyname = 'beds_hospital_insert'
    ) THEN
        CREATE POLICY "beds_hospital_insert" ON public.beds
            FOR INSERT WITH CHECK (hospital_id = public.get_auth_hospital_id());
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'beds' AND policyname = 'beds_hospital_update'
    ) THEN
        CREATE POLICY "beds_hospital_update" ON public.beds
            FOR UPDATE USING (hospital_id = public.get_auth_hospital_id());
    END IF;
END $$;

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. Hospital Equipment table
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.hospital_equipment (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID        NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
    name        TEXT        NOT NULL,
    category    TEXT        NOT NULL DEFAULT 'other'
                CHECK (category IN ('lab', 'radiology', 'monitoring', 'surgical', 'other')),
    model       TEXT,
    quantity    INTEGER     NOT NULL DEFAULT 1,
    status      TEXT        NOT NULL DEFAULT 'active'
                CHECK (status IN ('active', 'maintenance', 'decommissioned')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.hospital_equipment ENABLE ROW LEVEL SECURITY;

CREATE POLICY "equipment_hospital_select" ON public.hospital_equipment
    FOR SELECT USING (hospital_id = public.get_auth_hospital_id());

CREATE POLICY "equipment_hospital_insert" ON public.hospital_equipment
    FOR INSERT WITH CHECK (hospital_id = public.get_auth_hospital_id());

CREATE POLICY "equipment_hospital_update" ON public.hospital_equipment
    FOR UPDATE USING (hospital_id = public.get_auth_hospital_id());

CREATE POLICY "equipment_hospital_delete" ON public.hospital_equipment
    FOR DELETE USING (hospital_id = public.get_auth_hospital_id());
