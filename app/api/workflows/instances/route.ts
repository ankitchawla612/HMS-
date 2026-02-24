import { createRouteClient } from "@/lib/supabase/route-client"

import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const entity_type = searchParams.get("entity_type")
    const definition_id = searchParams.get("definition_id")

    let query = supabase
        .from("workflow_instances")
        .select("*, workflow_definitions(name, workflow_type, description)")
        .order("triggered_at", { ascending: false })
        .limit(100)

    if (status) query = query.eq("status", status)
    if (entity_type) query = query.eq("entity_type", entity_type)
    if (definition_id) query = query.eq("definition_id", definition_id)

    const { data, error } = await query
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data: profile } = await supabase
        .from("profiles")
        .select("hospital_id")
        .eq("id", session.user.id)
        .single()

    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 400 })

    const body = await request.json()
    const { definition_id, entity_type, entity_id, entity_label, trigger_data } = body

    // Load first step template
    const { data: firstStep } = await supabase
        .from("workflow_step_templates")
        .select("*")
        .eq("definition_id", definition_id)
        .order("step_order", { ascending: true })
        .limit(1)
        .single()

    // Create instance
    const { data: instance, error: instanceErr } = await supabase
        .from("workflow_instances")
        .insert({
            hospital_id: profile.hospital_id,
            definition_id,
            entity_type,
            entity_id,
            entity_label,
            trigger_data: trigger_data || {},
            triggered_by: session.user.id,
            status: "in_progress",
            current_step_order: firstStep?.step_order ?? 0,
        })
        .select()
        .single()

    if (instanceErr) return NextResponse.json({ error: instanceErr.message }, { status: 500 })

    // Create first step state
    if (firstStep && instance) {
        await supabase.from("workflow_step_states").insert({
            instance_id: instance.id,
            step_template_id: firstStep.id,
            hospital_id: profile.hospital_id,
            step_order: firstStep.step_order,
            step_name: firstStep.name,
            status: "in_progress",
            assigned_role: firstStep.assigned_roles?.[0] ?? null,
            started_at: new Date().toISOString(),
        })

        // Notify assigned role
        if (firstStep.assigned_roles?.length > 0) {
            await supabase.from("workflow_notifications").insert({
                hospital_id: profile.hospital_id,
                instance_id: instance.id,
                recipient_role: firstStep.assigned_roles[0],
                message: `New workflow task: ${firstStep.name} for ${entity_label || entity_id}`,
                notification_type: "action_required",
            })
        }
    }

    return NextResponse.json(instance, { status: 201 })
}
