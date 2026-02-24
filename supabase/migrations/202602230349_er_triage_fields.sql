-- Add triage_level to encounters for ER tracking
ALTER TABLE "public"."encounters" 
ADD COLUMN "triage_level" text DEFAULT 'Non-Urgent'::text;

COMMENT ON COLUMN "public"."encounters"."triage_level" IS 'ER Acuity tracking: Resuscitation, Emergent, Urgent, Non-Urgent';
