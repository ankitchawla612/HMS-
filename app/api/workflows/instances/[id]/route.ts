import { createRouteClient } from "@/lib/supabase/route-client"

import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data, error } = await supabase
        .from("workflow_instances")
        .select(`
            *,
            workflow_definitions(name, workflow_type, description, canvas_data, steps),
            workflow_step_states(*)
        `)
        .eq("id", id)
        .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 404 })
    return NextResponse.json(data)
}
