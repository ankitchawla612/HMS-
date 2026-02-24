-- ============================================================
-- ABDM Integration Schema Extensions
-- Adds tables for HFR facilities, care contexts, consents,
-- and audit logging. Extends patients with ABHA fields.
-- ============================================================

-- 1. Extend patients table with ABHA fields
ALTER TABLE patients ADD COLUMN IF NOT EXISTS abha_number TEXT;
ALTER TABLE patients ADD COLUMN IF NOT EXISTS abha_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE patients ADD COLUMN IF NOT EXISTS abha_profile JSONB;
ALTER TABLE patients ADD COLUMN IF NOT EXISTS abdm_linked_at TIMESTAMPTZ;

-- 2. Facilities table (one per hospital deployment)
CREATE TABLE IF NOT EXISTS facilities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hfr_id TEXT UNIQUE,
    name TEXT NOT NULL,
    type TEXT DEFAULT 'hospital',
    address TEXT,
    district TEXT,
    state TEXT,
    pincode TEXT,
    abdm_registered BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Care contexts (ABDM grouping of clinical records)
CREATE TABLE IF NOT EXISTS care_contexts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    encounter_id UUID REFERENCES encounters(id) ON DELETE SET NULL,
    reference TEXT UNIQUE NOT NULL,
    display TEXT NOT NULL,
    type TEXT CHECK (type IN ('opd_visit', 'ipd_admission', 'lab_visit', 'emergency', 'other')),
    abdm_linked BOOLEAN DEFAULT FALSE,
    linked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_care_contexts_patient ON care_contexts(patient_id);
CREATE INDEX IF NOT EXISTS idx_care_contexts_encounter ON care_contexts(encounter_id);

-- 4. ABDM consent artefacts
CREATE TABLE IF NOT EXISTS abdm_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consent_id TEXT UNIQUE NOT NULL,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED', 'GRANTED', 'DENIED', 'REVOKED', 'EXPIRED')),
    purpose TEXT,
    date_range_from TIMESTAMPTZ,
    date_range_to TIMESTAMPTZ,
    hiu_id TEXT,
    artefact_json JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_abdm_consents_patient ON abdm_consents(patient_id);

-- 5. Consent ↔ Care Context link table
CREATE TABLE IF NOT EXISTS abdm_consent_care_contexts (
    consent_id UUID REFERENCES abdm_consents(id) ON DELETE CASCADE,
    care_context_id UUID REFERENCES care_contexts(id) ON DELETE CASCADE,
    PRIMARY KEY (consent_id, care_context_id)
);

-- 6. ABDM transaction audit log
CREATE TABLE IF NOT EXISTS abdm_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action TEXT NOT NULL,
    patient_id UUID REFERENCES patients(id) ON DELETE SET NULL,
    consent_id UUID REFERENCES abdm_consents(id) ON DELETE SET NULL,
    request_id TEXT,
    direction TEXT CHECK (direction IN ('inbound', 'outbound')),
    payload_hash TEXT,
    status TEXT CHECK (status IN ('success', 'failure', 'pending')),
    error_details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_abdm_audit_patient ON abdm_audit_log(patient_id);
CREATE INDEX IF NOT EXISTS idx_abdm_audit_action ON abdm_audit_log(action);

-- 7. Enable RLS on new tables
ALTER TABLE facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE care_contexts ENABLE ROW LEVEL SECURITY;
ALTER TABLE abdm_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE abdm_consent_care_contexts ENABLE ROW LEVEL SECURITY;
ALTER TABLE abdm_audit_log ENABLE ROW LEVEL SECURITY;

-- Basic policies (allow authenticated users full access for now)
CREATE POLICY "Allow authenticated access" ON facilities FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated access" ON care_contexts FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated access" ON abdm_consents FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated access" ON abdm_consent_care_contexts FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow authenticated access" ON abdm_audit_log FOR ALL TO authenticated USING (true) WITH CHECK (true);
