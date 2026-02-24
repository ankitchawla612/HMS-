import { createRouteClient } from "@/lib/supabase/route-client"

import { NextRequest, NextResponse } from "next/server"

export async function GET() {
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single()

    const { data, error } = await supabase
        .from("workflow_notifications")
        .select("*")
        .or(`recipient_user_id.eq.${session.user.id},recipient_role.eq.${profile?.role}`)
        .order("created_at", { ascending: false })
        .limit(30)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data || [])
}

export async function PATCH(request: NextRequest) {
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { id } = await request.json()
    const { error } = await supabase
        .from("workflow_notifications")
        .update({ is_read: true })
        .eq("id", id)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
}
