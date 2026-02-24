import { createRouteClient } from "@/lib/supabase/route-client"

import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await request.json()
    const { step_state_id, notes, form_data, decision_outcome } = body

    const { data: profile } = await supabase
        .from("profiles")
        .select("hospital_id, role")
        .eq("id", session.user.id)
        .single()

    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 400 })

    // Load instance
    const { data: instance, error: instErr } = await supabase
        .from("workflow_instances")
        .select("*, workflow_definitions(canvas_data, steps)")
        .eq("id", id)
        .single()

    if (instErr || !instance) return NextResponse.json({ error: "Instance not found" }, { status: 404 })

    // Mark current step complete
    await supabase
        .from("workflow_step_states")
        .update({
            status: "completed",
            completed_at: new Date().toISOString(),
            notes: notes || null,
            form_data: form_data || {},
            decision_outcome: decision_outcome || null,
            updated_at: new Date().toISOString(),
        })
        .eq("id", step_state_id)

    // Find next step template
    const { data: nextStep } = await supabase
        .from("workflow_step_templates")
        .select("*")
        .eq("definition_id", instance.definition_id)
        .gt("step_order", instance.current_step_order)
        .order("step_order", { ascending: true })
        .limit(1)
        .single()

    if (!nextStep) {
        // No next step — mark instance completed
        const { data: completed } = await supabase
            .from("workflow_instances")
            .update({ status: "completed", completed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
            .eq("id", id)
            .select()
            .single()
        return NextResponse.json({ instance: completed, completed: true })
    }

    // Create next step state
    const { data: newStepState } = await supabase
        .from("workflow_step_states")
        .insert({
            instance_id: id,
            step_template_id: nextStep.id,
            hospital_id: profile.hospital_id,
            step_order: nextStep.step_order,
            step_name: nextStep.name,
            status: "in_progress",
            assigned_role: nextStep.assigned_roles?.[0] ?? null,
            started_at: new Date().toISOString(),
        })
        .select()
        .single()

    // Advance instance current_step_order
    const { data: updatedInstance } = await supabase
        .from("workflow_instances")
        .update({ current_step_order: nextStep.step_order, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select()
        .single()

    // Notify next assignee
    if (nextStep.assigned_roles?.length > 0) {
        await supabase.from("workflow_notifications").insert({
            hospital_id: profile.hospital_id,
            instance_id: id,
            step_state_id: newStepState?.id,
            recipient_role: nextStep.assigned_roles[0],
            message: `Action required: ${nextStep.name} for ${instance.entity_label || instance.entity_id}`,
            notification_type: "action_required",
        })
    }

    return NextResponse.json({ instance: updatedInstance, next_step: newStepState, completed: false })
}
