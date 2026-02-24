-- Migration: Add onboarding_completed flag to profiles

ALTER TABLE public.profiles
ADD COLUMN onboarding_completed BOOLEAN NOT NULL DEFAULT false;

-- Add comment
COMMENT ON COLUMN public.profiles.onboarding_completed IS 'Tracks whether the clinical user has completed the Phase 7 onboarding journey.';
