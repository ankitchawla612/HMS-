-- ============================================================
-- Phase 24: Workflow Engine — Core Tables
-- ============================================================

-- ENUMS
DO $$ BEGIN
    CREATE TYPE workflow_type AS ENUM ('clinical', 'admin', 'custom');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE workflow_instance_status AS ENUM ('pending', 'in_progress', 'completed', 'rejected', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE workflow_step_status AS ENUM ('pending', 'in_progress', 'completed', 'rejected', 'skipped');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE workflow_node_type AS ENUM ('start', 'task_human', 'decision', 'notification', 'end');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1. WORKFLOW DEFINITIONS (templates)
CREATE TABLE IF NOT EXISTS public.workflow_definitions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    workflow_type workflow_type NOT NULL DEFAULT 'custom',
    -- ReactFlow canvas data (nodes + edges)
    canvas_data JSONB DEFAULT '{"nodes": [], "edges": []}',
    -- Ordered steps array for linear rendering (mirrors step_templates)
    steps JSONB DEFAULT '[]',
    -- Roles that can trigger this workflow
    trigger_roles TEXT[] DEFAULT '{}',
    -- Entity type this workflow applies to: 'patient', 'staff', 'purchase_order', 'credential'
    entity_type TEXT,
    is_active BOOLEAN DEFAULT true,
    version INTEGER DEFAULT 1,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. WORKFLOW STEP TEMPLATES (child rows of a definition)
CREATE TABLE IF NOT EXISTS public.workflow_step_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    definition_id UUID NOT NULL REFERENCES public.workflow_definitions(id) ON DELETE CASCADE,
    hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
    step_order INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    node_type workflow_node_type DEFAULT 'task_human',
    -- Roles assigned to complete this step
    assigned_roles TEXT[] DEFAULT '{}',
    -- For decision nodes: branch conditions as JSONB
    conditions JSONB DEFAULT '{}',
    -- For notification nodes: message template
    notification_template TEXT,
    -- SLA in minutes (0 = no SLA)
    sla_minutes INTEGER DEFAULT 0,
    -- Canvas position for the visual builder
    position JSONB DEFAULT '{"x": 0, "y": 0}',
    -- Dynamic form fields required at step completion
    required_fields JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. WORKFLOW INSTANCES (one per triggered workflow run)
CREATE TABLE IF NOT EXISTS public.workflow_instances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
    definition_id UUID NOT NULL REFERENCES public.workflow_definitions(id),
    -- Polymorphic entity reference
    entity_type TEXT NOT NULL,  -- 'patient', 'staff', 'purchase_order'
    entity_id TEXT NOT NULL,    -- the actual UUID/ID of the entity
    entity_label TEXT,          -- display label e.g. "John Doe (P-12345)"
    status workflow_instance_status DEFAULT 'pending',
    current_step_order INTEGER DEFAULT 0,
    trigger_data JSONB DEFAULT '{}',
    triggered_by UUID REFERENCES auth.users(id),
    triggered_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. WORKFLOW STEP STATES (live state per step per instance)
CREATE TABLE IF NOT EXISTS public.workflow_step_states (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    instance_id UUID NOT NULL REFERENCES public.workflow_instances(id) ON DELETE CASCADE,
    step_template_id UUID REFERENCES public.workflow_step_templates(id),
    hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
    step_order INTEGER NOT NULL,
    step_name TEXT NOT NULL,
    status workflow_step_status DEFAULT 'pending',
    assigned_to UUID REFERENCES auth.users(id),
    assigned_role TEXT,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    notes TEXT,
    form_data JSONB DEFAULT '{}',
    decision_outcome TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. WORKFLOW NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.workflow_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
    instance_id UUID REFERENCES public.workflow_instances(id) ON DELETE CASCADE,
    step_state_id UUID REFERENCES public.workflow_step_states(id) ON DELETE CASCADE,
    recipient_user_id UUID REFERENCES auth.users(id),
    recipient_role TEXT,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    notification_type TEXT DEFAULT 'action_required',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_wf_definitions_hospital ON public.workflow_definitions(hospital_id);
CREATE INDEX IF NOT EXISTS idx_wf_definitions_type ON public.workflow_definitions(workflow_type);
CREATE INDEX IF NOT EXISTS idx_wf_step_templates_definition ON public.workflow_step_templates(definition_id, step_order);
CREATE INDEX IF NOT EXISTS idx_wf_instances_hospital ON public.workflow_instances(hospital_id);
CREATE INDEX IF NOT EXISTS idx_wf_instances_entity ON public.workflow_instances(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_wf_instances_status ON public.workflow_instances(status);
CREATE INDEX IF NOT EXISTS idx_wf_step_states_instance ON public.workflow_step_states(instance_id);
CREATE INDEX IF NOT EXISTS idx_wf_step_states_assigned_user ON public.workflow_step_states(assigned_to);
CREATE INDEX IF NOT EXISTS idx_wf_step_states_assigned_role ON public.workflow_step_states(assigned_role);
CREATE INDEX IF NOT EXISTS idx_wf_notifications_recipient ON public.workflow_notifications(recipient_user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_wf_notifications_role ON public.workflow_notifications(recipient_role, is_read);

-- UPDATED_AT TRIGGERS
CREATE OR REPLACE TRIGGER set_timestamp_workflow_definitions
BEFORE UPDATE ON public.workflow_definitions
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER set_timestamp_workflow_instances
BEFORE UPDATE ON public.workflow_instances
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER set_timestamp_workflow_step_states
BEFORE UPDATE ON public.workflow_step_states
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
