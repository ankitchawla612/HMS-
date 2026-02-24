import { createRouteClient } from "@/lib/supabase/route-client"

import { NextResponse } from "next/server"

export async function GET() {
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data: profile } = await supabase
        .from("profiles")
        .select("role, hospital_id")
        .eq("id", session.user.id)
        .single()

    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 400 })

    // Get steps assigned directly to user OR to their role, that are in_progress
    const { data, error } = await supabase
        .from("workflow_step_states")
        .select(`
            *,
            workflow_instances!inner(
                id, entity_label, entity_type, entity_id, status,
                workflow_definitions(name, workflow_type)
            )
        `)
        .eq("status", "in_progress")
        .or(`assigned_to.eq.${session.user.id},assigned_role.eq.${profile.role}`)
        .order("created_at", { ascending: true })
        .limit(50)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    // Filter to only tasks from non-rejected/non-cancelled instances
    const activeTasks = (data || []).filter(
        (task: Record<string, unknown>) => {
            const instance = task.workflow_instances as Record<string, unknown> | null
            return instance && !["rejected", "cancelled"].includes(instance.status as string)
        }
    )

    return NextResponse.json(activeTasks)
}
