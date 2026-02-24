-- Phase 24: Geographic Intelligence — Hospital Location Fields
-- Enables city / district / state / national level analytics aggregation

ALTER TABLE public.hospitals
    ADD COLUMN IF NOT EXISTS city       TEXT,
    ADD COLUMN IF NOT EXISTS district   TEXT,
    ADD COLUMN IF NOT EXISTS state      TEXT,
    ADD COLUMN IF NOT EXISTS country    TEXT DEFAULT 'India',
    ADD COLUMN IF NOT EXISTS lat        DECIMAL(10, 7),
    ADD COLUMN IF NOT EXISTS lng        DECIMAL(10, 7),
    ADD COLUMN IF NOT EXISTS bed_count  INTEGER DEFAULT 0,
    ADD COLUMN IF NOT EXISTS is_public  BOOLEAN DEFAULT false;

COMMENT ON COLUMN public.hospitals.city      IS 'City / town where the facility is located';
COMMENT ON COLUMN public.hospitals.district  IS 'Administrative district (e.g. Mumbai Suburban)';
COMMENT ON COLUMN public.hospitals.state     IS 'State or province (e.g. Maharashtra)';
COMMENT ON COLUMN public.hospitals.country   IS 'Country — defaults to India';
COMMENT ON COLUMN public.hospitals.lat       IS 'Latitude for map visualisation';
COMMENT ON COLUMN public.hospitals.lng       IS 'Longitude for map visualisation';
COMMENT ON COLUMN public.hospitals.bed_count IS 'Total licensed bed capacity';
COMMENT ON COLUMN public.hospitals.is_public IS 'true = government / public; false = private';
