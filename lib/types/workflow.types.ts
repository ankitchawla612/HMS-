export type WorkflowType = 'clinical' | 'admin' | 'custom'
export type WorkflowInstanceStatus = 'pending' | 'in_progress' | 'completed' | 'rejected' | 'cancelled'
export type WorkflowStepStatus = 'pending' | 'in_progress' | 'completed' | 'rejected' | 'skipped'
export type WorkflowNodeType = 'start' | 'task_human' | 'decision' | 'notification' | 'end'

export interface FieldSchema {
    key: string
    label: string
    type: 'text' | 'textarea' | 'select' | 'date' | 'checkbox'
    required: boolean
    options?: string[]
}

export interface ConditionRule {
    field: string
    operator: 'equals' | 'greater_than' | 'less_than' | 'contains'
    value: string
    outcome: string  // 'Yes' | 'No' | custom label
}

export interface CanvasNodeData {
    name: string
    description?: string
    assigned_roles?: string[]
    sla_minutes?: number
    required_fields?: FieldSchema[]
    notification_template?: string
    conditions?: ConditionRule[]
    [key: string]: unknown
}

export interface CanvasNode {
    id: string
    type: WorkflowNodeType
    position: { x: number; y: number }
    data: CanvasNodeData
}

export interface CanvasEdge {
    id: string
    source: string
    target: string
    label?: string   // 'Yes' | 'No' | 'Always'
    type?: string
}

export interface CanvasData {
    nodes: CanvasNode[]
    edges: CanvasEdge[]
}

export interface WorkflowStepTemplate {
    id: string
    definition_id: string
    hospital_id: string
    step_order: number
    name: string
    description?: string
    node_type: WorkflowNodeType
    assigned_roles: string[]
    conditions: Record<string, unknown>
    notification_template?: string
    sla_minutes: number
    position: { x: number; y: number }
    required_fields: FieldSchema[]
    created_at: string
}

export interface WorkflowDefinition {
    id: string
    hospital_id: string
    name: string
    description?: string
    workflow_type: WorkflowType
    canvas_data: CanvasData
    steps: WorkflowStepTemplate[]
    trigger_roles: string[]
    entity_type?: string
    is_active: boolean
    version: number
    created_by?: string
    created_at: string
    updated_at: string
}

export interface WorkflowStepState {
    id: string
    instance_id: string
    step_template_id?: string
    hospital_id: string
    step_order: number
    step_name: string
    status: WorkflowStepStatus
    assigned_to?: string
    assigned_role?: string
    started_at?: string
    completed_at?: string
    notes?: string
    form_data: Record<string, unknown>
    decision_outcome?: string
    created_at: string
    updated_at: string
}

export interface WorkflowInstance {
    id: string
    hospital_id: string
    definition_id: string
    definition?: WorkflowDefinition
    entity_type: string
    entity_id: string
    entity_label?: string
    status: WorkflowInstanceStatus
    current_step_order: number
    trigger_data: Record<string, unknown>
    triggered_by?: string
    triggered_at: string
    completed_at?: string
    created_at: string
    updated_at: string
    step_states?: WorkflowStepState[]
    // Joined from Supabase select (table name key)
    workflow_definitions?: { name: string; workflow_type: string; description?: string }
}

export interface WorkflowNotification {
    id: string
    hospital_id: string
    instance_id?: string
    step_state_id?: string
    recipient_user_id?: string
    recipient_role?: string
    message: string
    is_read: boolean
    notification_type: 'action_required' | 'info' | 'completed' | 'rejected'
    created_at: string
}

export interface StepOutcome {
    notes?: string
    form_data?: Record<string, unknown>
    decision_outcome?: string
}

export interface InstanceFilters {
    status?: WorkflowInstanceStatus
    workflow_type?: WorkflowType
    definition_id?: string
    entity_type?: string
    entity_id?: string
}
