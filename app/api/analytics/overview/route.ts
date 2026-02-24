import { createRouteClient } from "@/lib/supabase/route-client"
import { NextResponse } from "next/server"

function periodStart(period: string): string {
    const d = new Date()
    if (period === "7d")  d.setDate(d.getDate() - 7)
    else if (period === "90d") d.setDate(d.getDate() - 90)
    else if (period === "1y")  d.setFullYear(d.getFullYear() - 1)
    else d.setDate(d.getDate() - 30)
    return d.toISOString()
}

export async function GET(req: Request) {
    const period = new URL(req.url).searchParams.get("period") ?? "30d"
    const since = periodStart(period)

    const supabase = await createRouteClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const [
        { count: pTotal },
        { count: pPeriod },
        { count: pActive },
        { data: encounters },
        { data: steps },
        { data: hospital },
    ] = await Promise.all([
        supabase.from("patients").select("id", { count: "exact", head: true }),
        supabase.from("patients").select("id", { count: "exact", head: true }).gte("created_at", since),
        supabase.from("patients").select("id", { count: "exact", head: true }).in("status", ["Active", "Inpatient"]),
        supabase.from("encounters").select("type").gte("created_at", since),
        supabase.from("workflow_step_states")
            .select("due_at, completed_at")
            .eq("status", "completed")
            .not("due_at", "is", null)
            .limit(1000),
        supabase.from("hospitals")
            .select("city, district, state, country, bed_count, is_public, type")
            .single(),
    ])

    // Tally encounter types
    const encTypes: Record<string, number> = {}
    for (const e of (encounters ?? [])) {
        encTypes[e.type] = (encTypes[e.type] ?? 0) + 1
    }

    // SLA compliance (steps completed before due_at)
    const s = steps ?? []
    const onTime = s.filter(x =>
        x.completed_at && x.due_at &&
        new Date(x.completed_at) <= new Date(x.due_at)
    ).length
    const slaCompliance = s.length > 0 ? Math.round((onTime / s.length) * 100) : null

    return NextResponse.json({
        patients_total: pTotal ?? 0,
        patients_period: pPeriod ?? 0,
        patients_active: pActive ?? 0,
        opd_visits: encTypes["Outpatient Visit"] ?? 0,
        ipd_admissions: encTypes["Inpatient Admission"] ?? 0,
        emergency_cases: encTypes["Emergency"] ?? 0,
        telehealth: encTypes["Telehealth"] ?? 0,
        encounter_types: encTypes,
        sla_compliance: slaCompliance,
        location: hospital,
    })
}
