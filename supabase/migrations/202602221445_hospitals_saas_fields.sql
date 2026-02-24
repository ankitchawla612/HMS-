-- Phase 21: B2B SaaS Provisioning Fields

-- 1. Add fields to track hospital types and subscription tiers
ALTER TABLE public.hospitals 
ADD COLUMN IF NOT EXISTS type TEXT NOT NULL DEFAULT 'Clinic' CHECK (type IN ('Clinic', 'General Hospital', 'Specialty Center')),
ADD COLUMN IF NOT EXISTS subscription_tier TEXT NOT NULL DEFAULT 'Clinic Starter';

-- 2. Update comments on the table
COMMENT ON COLUMN public.hospitals.type IS 'The categorization of the healthcare facility.';
COMMENT ON COLUMN public.hospitals.subscription_tier IS 'The current active billing tier for the tenant.';
