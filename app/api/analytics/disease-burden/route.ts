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

    const [{ data: encounters }, { data: patients }] = await Promise.all([
        supabase.from("encounters")
            .select("icd_code")
            .gte("created_at", since)
            .not("icd_code", "is", null),
        supabase.from("patients")
            .select("primary_diagnosis")
            .gte("created_at", since)
            .not("primary_diagnosis", "is", null),
    ])

    // Merge ICD codes + primary diagnoses into unified burden map
    const map = new Map<string, number>()
    for (const e of (encounters ?? [])) {
        if (e.icd_code?.trim()) map.set(e.icd_code.trim(), (map.get(e.icd_code.trim()) ?? 0) + 1)
    }
    for (const p of (patients ?? [])) {
        const dx = p.primary_diagnosis?.trim()
        if (dx) map.set(dx, (map.get(dx) ?? 0) + 1)
    }

    const result = [...map.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15)
        .map(([diagnosis, count]) => ({ diagnosis, count }))

    return NextResponse.json(result)
}
