-- ============================================================
-- Phase 24: Workflow Engine — RLS Policies
-- ============================================================

ALTER TABLE public.workflow_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_step_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_step_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_notifications ENABLE ROW LEVEL SECURITY;

-- ---- workflow_definitions ----
DROP POLICY IF EXISTS "staff_read_workflow_definitions" ON public.workflow_definitions;
CREATE POLICY "staff_read_workflow_definitions"
ON public.workflow_definitions FOR SELECT TO authenticated
USING (hospital_id = public.get_auth_hospital_id());

DROP POLICY IF EXISTS "admin_manage_workflow_definitions" ON public.workflow_definitions;
CREATE POLICY "admin_manage_workflow_definitions"
ON public.workflow_definitions FOR ALL TO authenticated
USING (
    hospital_id = public.get_auth_hospital_id() AND
    (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN')
)
WITH CHECK (
    hospital_id = public.get_auth_hospital_id() AND
    (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN')
);

-- ---- workflow_step_templates ----
DROP POLICY IF EXISTS "staff_read_step_templates" ON public.workflow_step_templates;
CREATE POLICY "staff_read_step_templates"
ON public.workflow_step_templates FOR SELECT TO authenticated
USING (hospital_id = public.get_auth_hospital_id());

DROP POLICY IF EXISTS "admin_manage_step_templates" ON public.workflow_step_templates;
CREATE POLICY "admin_manage_step_templates"
ON public.workflow_step_templates FOR ALL TO authenticated
USING (
    hospital_id = public.get_auth_hospital_id() AND
    (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN')
)
WITH CHECK (
    hospital_id = public.get_auth_hospital_id() AND
    (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN')
);

-- ---- workflow_instances ----
DROP POLICY IF EXISTS "staff_read_workflow_instances" ON public.workflow_instances;
CREATE POLICY "staff_read_workflow_instances"
ON public.workflow_instances FOR SELECT TO authenticated
USING (hospital_id = public.get_auth_hospital_id());

DROP POLICY IF EXISTS "staff_trigger_workflow_instances" ON public.workflow_instances;
CREATE POLICY "staff_trigger_workflow_instances"
ON public.workflow_instances FOR INSERT TO authenticated
WITH CHECK (hospital_id = public.get_auth_hospital_id());

DROP POLICY IF EXISTS "admin_update_workflow_instances" ON public.workflow_instances;
CREATE POLICY "admin_update_workflow_instances"
ON public.workflow_instances FOR UPDATE TO authenticated
USING (
    hospital_id = public.get_auth_hospital_id() AND
    (
        (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN')
        OR triggered_by = auth.uid()
    )
);

-- ---- workflow_step_states ----
DROP POLICY IF EXISTS "staff_read_step_states" ON public.workflow_step_states;
CREATE POLICY "staff_read_step_states"
ON public.workflow_step_states FOR SELECT TO authenticated
USING (hospital_id = public.get_auth_hospital_id());

DROP POLICY IF EXISTS "staff_insert_step_states" ON public.workflow_step_states;
CREATE POLICY "staff_insert_step_states"
ON public.workflow_step_states FOR INSERT TO authenticated
WITH CHECK (hospital_id = public.get_auth_hospital_id());

DROP POLICY IF EXISTS "assignee_update_step_states" ON public.workflow_step_states;
CREATE POLICY "assignee_update_step_states"
ON public.workflow_step_states FOR UPDATE TO authenticated
USING (
    hospital_id = public.get_auth_hospital_id() AND
    (
        assigned_to = auth.uid()
        OR assigned_role = (SELECT role FROM public.profiles WHERE id = auth.uid())
        OR (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN')
    )
);

-- ---- workflow_notifications ----
DROP POLICY IF EXISTS "users_read_own_notifications" ON public.workflow_notifications;
CREATE POLICY "users_read_own_notifications"
ON public.workflow_notifications FOR SELECT TO authenticated
USING (
    hospital_id = public.get_auth_hospital_id() AND
    (
        recipient_user_id = auth.uid()
        OR recipient_role = (SELECT role FROM public.profiles WHERE id = auth.uid())
    )
);

DROP POLICY IF EXISTS "system_insert_notifications" ON public.workflow_notifications;
CREATE POLICY "system_insert_notifications"
ON public.workflow_notifications FOR INSERT TO authenticated
WITH CHECK (hospital_id = public.get_auth_hospital_id());

DROP POLICY IF EXISTS "users_mark_notifications_read" ON public.workflow_notifications;
CREATE POLICY "users_mark_notifications_read"
ON public.workflow_notifications FOR UPDATE TO authenticated
USING (
    hospital_id = public.get_auth_hospital_id() AND
    recipient_user_id = auth.uid()
);
