import { createRouteClient } from "@/lib/supabase/route-client"

import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { step_state_id, reason } = await request.json()

    const { data: profile } = await supabase
        .from("profiles")
        .select("hospital_id")
        .eq("id", session.user.id)
        .single()

    // Mark step rejected
    await supabase
        .from("workflow_step_states")
        .update({
            status: "rejected",
            completed_at: new Date().toISOString(),
            notes: reason || "Rejected",
            updated_at: new Date().toISOString(),
        })
        .eq("id", step_state_id)

    // Mark instance rejected
    const { data: instance } = await supabase
        .from("workflow_instances")
        .update({ status: "rejected", updated_at: new Date().toISOString() })
        .eq("id", id)
        .select()
        .single()

    // Notify triggerer
    if (instance?.triggered_by && profile) {
        await supabase.from("workflow_notifications").insert({
            hospital_id: profile.hospital_id,
            instance_id: id,
            recipient_user_id: instance.triggered_by,
            message: `Your workflow for ${instance.entity_label || instance.entity_id} was rejected: ${reason || "No reason given"}`,
            notification_type: "rejected",
        })
    }

    return NextResponse.json({ instance, rejected: true })
}
