import { createRouteClient } from "@/lib/supabase/route-client"
import { NextResponse } from "next/server"

const TEMPLATES = [
    {
        name: "Standard OPD Visit",
        description: "Standard outpatient department visit — Registration through Discharge",
        workflow_type: "clinical",
        entity_type: "patient",
        trigger_roles: ["NURSE", "RECEPTIONIST", "DOCTOR"],
        steps: [
            { name: "Registration", step_order: 1, assigned_roles: ["RECEPTIONIST"], sla_minutes: 15, node_type: "task_human" },
            { name: "Triage", step_order: 2, assigned_roles: ["NURSE"], sla_minutes: 30, node_type: "task_human" },
            { name: "OPD Consult", step_order: 3, assigned_roles: ["DOCTOR"], sla_minutes: 60, node_type: "task_human" },
            { name: "Lab / Imaging", step_order: 4, assigned_roles: ["LAB_TECHNICIAN"], sla_minutes: 120, node_type: "task_human" },
            { name: "Pharmacy", step_order: 5, assigned_roles: ["PHARMACIST"], sla_minutes: 30, node_type: "task_human" },
            { name: "Discharge", step_order: 6, assigned_roles: ["NURSE"], sla_minutes: 30, node_type: "end" },
        ],
    },
    {
        name: "Emergency Admission",
        description: "Emergency department — Triage to ward stabilization",
        workflow_type: "clinical",
        entity_type: "patient",
        trigger_roles: ["NURSE", "DOCTOR"],
        steps: [
            { name: "Triage Assessment", step_order: 1, assigned_roles: ["NURSE"], sla_minutes: 5, node_type: "task_human" },
            { name: "Emergency Assessment", step_order: 2, assigned_roles: ["DOCTOR"], sla_minutes: 20, node_type: "task_human" },
            { name: "Admit Patient", step_order: 3, assigned_roles: ["NURSE", "RECEPTIONIST"], sla_minutes: 30, node_type: "task_human" },
            { name: "Stabilization", step_order: 4, assigned_roles: ["NURSE", "DOCTOR"], sla_minutes: 120, node_type: "task_human" },
            { name: "Ward Transfer", step_order: 5, assigned_roles: ["NURSE"], sla_minutes: 60, node_type: "end" },
        ],
    },
    {
        name: "Standard Discharge",
        description: "Patient discharge — Summary, billing clearance, and exit",
        workflow_type: "clinical",
        entity_type: "patient",
        trigger_roles: ["DOCTOR", "NURSE"],
        steps: [
            { name: "Discharge Summary", step_order: 1, assigned_roles: ["DOCTOR"], sla_minutes: 60, node_type: "task_human" },
            { name: "Final Review", step_order: 2, assigned_roles: ["DOCTOR"], sla_minutes: 30, node_type: "task_human" },
            { name: "Billing Clearance", step_order: 3, assigned_roles: ["HOSPITAL_ADMIN"], sla_minutes: 60, node_type: "task_human" },
            { name: "Patient Education", step_order: 4, assigned_roles: ["NURSE"], sla_minutes: 30, node_type: "task_human" },
            { name: "Discharge Patient", step_order: 5, assigned_roles: ["NURSE"], sla_minutes: 15, node_type: "end" },
        ],
    },
    {
        name: "Leave Request Approval",
        description: "Employee leave request — Department head and HR multi-level approval",
        workflow_type: "admin",
        entity_type: "staff",
        trigger_roles: ["DOCTOR", "NURSE", "PHARMACIST", "LAB_TECHNICIAN", "RECEPTIONIST", "HOSPITAL_ADMIN"],
        steps: [
            { name: "Submit Request", step_order: 1, assigned_roles: ["HOSPITAL_ADMIN"], sla_minutes: 60, node_type: "task_human" },
            { name: "Department Head Approval", step_order: 2, assigned_roles: ["HOSPITAL_ADMIN"], sla_minutes: 1440, node_type: "task_human" },
            { name: "HR Review", step_order: 3, assigned_roles: ["HOSPITAL_ADMIN"], sla_minutes: 1440, node_type: "task_human" },
            { name: "Final Approval", step_order: 4, assigned_roles: ["HOSPITAL_ADMIN", "SUPER_ADMIN"], sla_minutes: 720, node_type: "end" },
        ],
    },
    {
        name: "Purchase Order Approval",
        description: "Hospital purchase order — Department, finance and procurement approval",
        workflow_type: "admin",
        entity_type: "purchase_order",
        trigger_roles: ["HOSPITAL_ADMIN", "PHARMACIST", "LAB_TECHNICIAN"],
        steps: [
            { name: "Submit PO", step_order: 1, assigned_roles: ["HOSPITAL_ADMIN"], sla_minutes: 60, node_type: "task_human" },
            { name: "Department Head Review", step_order: 2, assigned_roles: ["HOSPITAL_ADMIN"], sla_minutes: 2880, node_type: "task_human" },
            { name: "Finance Review", step_order: 3, assigned_roles: ["HOSPITAL_ADMIN"], sla_minutes: 2880, node_type: "task_human" },
            { name: "Procurement Approval", step_order: 4, assigned_roles: ["HOSPITAL_ADMIN", "SUPER_ADMIN"], sla_minutes: 1440, node_type: "end" },
        ],
    },
    {
        name: "Staff Credential Renewal",
        description: "Staff license and credential renewal — Document submission and compliance verification",
        workflow_type: "admin",
        entity_type: "staff",
        trigger_roles: ["DOCTOR", "NURSE", "PHARMACIST", "LAB_TECHNICIAN"],
        steps: [
            { name: "Submit Documents", step_order: 1, assigned_roles: ["HOSPITAL_ADMIN"], sla_minutes: 60, node_type: "task_human" },
            { name: "HR Verification", step_order: 2, assigned_roles: ["HOSPITAL_ADMIN"], sla_minutes: 4320, node_type: "task_human" },
            { name: "Compliance Review", step_order: 3, assigned_roles: ["HOSPITAL_ADMIN", "SUPER_ADMIN"], sla_minutes: 4320, node_type: "task_human" },
            { name: "Credential Approved", step_order: 4, assigned_roles: ["HOSPITAL_ADMIN", "SUPER_ADMIN"], sla_minutes: 1440, node_type: "end" },
        ],
    },
]

export async function POST() {
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data: profile } = await supabase
        .from("profiles")
        .select("hospital_id, role")
        .eq("id", session.user.id)
        .single()

    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 400 })
    if (!["SUPER_ADMIN", "HOSPITAL_ADMIN"].includes(profile.role)) {
        return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const results: { name: string; id?: string; skipped?: boolean; error?: string }[] = []

    for (const template of TEMPLATES) {
        const { steps, ...defData } = template

        // Skip if already exists for this hospital
        const { data: existing } = await supabase
            .from("workflow_definitions")
            .select("id")
            .eq("hospital_id", profile.hospital_id)
            .eq("name", defData.name)
            .maybeSingle()

        if (existing) {
            results.push({ name: defData.name, id: existing.id, skipped: true })
            continue
        }

        // Create definition
        const { data: def, error: defError } = await supabase
            .from("workflow_definitions")
            .insert({
                hospital_id: profile.hospital_id,
                name: defData.name,
                description: defData.description,
                workflow_type: defData.workflow_type,
                entity_type: defData.entity_type,
                trigger_roles: defData.trigger_roles,
                is_active: true,
                version: 1,
                created_by: session.user.id,
                canvas_data: { nodes: [], edges: [] },
                steps: [],
            })
            .select()
            .single()

        if (defError || !def) {
            results.push({ name: defData.name, error: defError?.message })
            continue
        }

        // Create step templates
        const stepInserts = steps.map(step => ({
            definition_id: def.id,
            hospital_id: profile.hospital_id,
            step_order: step.step_order,
            name: step.name,
            node_type: step.node_type,
            assigned_roles: step.assigned_roles,
            sla_minutes: step.sla_minutes,
            conditions: {},
            required_fields: [],
            position: { x: step.step_order * 220, y: 200 },
        }))

        const { error: stepsError } = await supabase
            .from("workflow_step_templates")
            .insert(stepInserts)

        if (stepsError) {
            results.push({ name: defData.name, id: def.id, error: stepsError.message })
        } else {
            results.push({ name: defData.name, id: def.id })
        }
    }

    const created = results.filter(r => r.id && !r.skipped && !r.error).length
    const skipped = results.filter(r => r.skipped).length
    const errors = results.filter(r => r.error).length

    return NextResponse.json({ created, skipped, errors, results })
}
