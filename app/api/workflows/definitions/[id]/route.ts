import { createRouteClient } from "@/lib/supabase/route-client"

import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data, error } = await supabase
        .from("workflow_definitions")
        .select("*, workflow_step_templates(*)")
        .eq("id", id)
        .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 404 })
    return NextResponse.json(data)
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single()

    if (!profile || !["SUPER_ADMIN", "HOSPITAL_ADMIN"].includes(profile.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const { step_templates, ...defBody } = body

    const { data, error } = await supabase
        .from("workflow_definitions")
        .update({ ...defBody, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select()
        .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    if (step_templates && Array.isArray(step_templates)) {
        await supabase.from("workflow_step_templates").delete().eq("definition_id", id)
        if (step_templates.length > 0) {
            await supabase.from("workflow_step_templates").insert(
                step_templates.map((s: Record<string, unknown>) => ({ ...s, definition_id: id }))
            )
        }
    }

    return NextResponse.json(data)
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single()

    if (!profile || !["SUPER_ADMIN", "HOSPITAL_ADMIN"].includes(profile.role)) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { error } = await supabase.from("workflow_definitions").delete().eq("id", id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
}
