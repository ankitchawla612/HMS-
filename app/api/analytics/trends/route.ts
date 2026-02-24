import { createRouteClient } from "@/lib/supabase/route-client"
import { NextResponse } from "next/server"

type Gran = "day" | "week" | "month"

function periodStart(period: string): Date {
    const d = new Date()
    if (period === "7d")  d.setDate(d.getDate() - 7)
    else if (period === "90d") d.setDate(d.getDate() - 90)
    else if (period === "1y")  d.setFullYear(d.getFullYear() - 1)
    else d.setDate(d.getDate() - 30)
    return d
}

function granularity(period: string): Gran {
    if (period === "7d" || period === "30d") return "day"
    if (period === "90d") return "week"
    return "month"
}

function dateKey(d: Date, gran: Gran): string {
    if (gran === "day") return d.toISOString().split("T")[0]
    if (gran === "week") {
        const copy = new Date(d)
        copy.setDate(d.getDate() - d.getDay())
        return copy.toISOString().split("T")[0]
    }
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
}

function fillSeries(start: Date, end: Date, gran: Gran): string[] {
    const keys: string[] = []
    const cur = new Date(start)
    while (cur <= end) {
        const k = dateKey(cur, gran)
        if (!keys.includes(k)) keys.push(k)
        if (gran === "day") cur.setDate(cur.getDate() + 1)
        else if (gran === "week") cur.setDate(cur.getDate() + 7)
        else cur.setMonth(cur.getMonth() + 1)
    }
    return keys
}

export async function GET(req: Request) {
    const period = new URL(req.url).searchParams.get("period") ?? "30d"
    const pStart = periodStart(period)
    const gran = granularity(period)

    const supabase = await createRouteClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const [{ data: patients }, { data: encounters }] = await Promise.all([
        supabase.from("patients").select("created_at").gte("created_at", pStart.toISOString()),
        supabase.from("encounters").select("created_at").gte("created_at", pStart.toISOString()),
    ])

    const pMap = new Map<string, number>()
    const eMap = new Map<string, number>()
    for (const p of (patients ?? [])) {
        const k = dateKey(new Date(p.created_at), gran)
        pMap.set(k, (pMap.get(k) ?? 0) + 1)
    }
    for (const e of (encounters ?? [])) {
        const k = dateKey(new Date(e.created_at), gran)
        eMap.set(k, (eMap.get(k) ?? 0) + 1)
    }

    const dates = fillSeries(pStart, new Date(), gran)
    const series = dates.map(date => ({
        date,
        patients: pMap.get(date) ?? 0,
        encounters: eMap.get(date) ?? 0,
    }))

    return NextResponse.json(series)
}
