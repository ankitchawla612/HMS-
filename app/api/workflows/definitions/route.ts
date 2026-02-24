import { createRouteClient } from "@/lib/supabase/route-client"

import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
    const supabase = await createRouteClient()
    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type")

    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    let query = supabase
        .from("workflow_definitions")
        .select("*, workflow_step_templates(*)")
        .order("created_at", { ascending: false })

    if (type) query = query.eq("workflow_type", type)

    const { data, error } = await query
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await request.json()
    const { data: profile } = await supabase
        .from("profiles")
        .select("hospital_id, role")
        .eq("id", session.user.id)
        .single()

    if (!profile || !["SUPER_ADMIN", "HOSPITAL_ADMIN"].includes(profile.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { data, error } = await supabase
        .from("workflow_definitions")
        .insert({
            ...body,
            hospital_id: profile.hospital_id,
            created_by: session.user.id,
        })
        .select()
        .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data, { status: 201 })
}
