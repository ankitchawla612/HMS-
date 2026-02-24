import { createRouteClient } from "@/lib/supabase/route-client"
import { createAdminClient } from "@/lib/supabase/admin-client"
import { NextResponse } from "next/server"
import { Role } from "@/lib/rbac"

function periodStart(period: string): string {
    const d = new Date()
    if (period === "7d")  d.setDate(d.getDate() - 7)
    else if (period === "90d") d.setDate(d.getDate() - 90)
    else if (period === "1y")  d.setFullYear(d.getFullYear() - 1)
    else d.setDate(d.getDate() - 30)
    return d.toISOString()
}

type GeoLevel = "national" | "state" | "district" | "city"

interface Hospital {
    id: string
    name: string
    city: string | null
    district: string | null
    state: string | null
    country: string | null
    type: string | null
    bed_count: number | null
    is_public: boolean | null
    subscription_tier: string | null
}

function getLocationKey(h: Hospital, level: GeoLevel): string {
    if (level === "national") return h.country ?? "India"
    if (level === "state")    return h.state    ?? "Unknown"
    if (level === "district") return h.district ?? "Unknown"
    return h.city ?? "Unknown"
}

export async function GET(req: Request) {
    const url      = new URL(req.url)
    const level    = (url.searchParams.get("level") ?? "state") as GeoLevel
    const period   = url.searchParams.get("period") ?? "30d"
    const filter   = url.searchParams.get("filter") ?? ""   // e.g. filter by state when level=district
    const since    = periodStart(period)

    // Auth + SUPER_ADMIN gate
    const userClient = await createRouteClient()
    const { data: { user } } = await userClient.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data: profile } = await userClient
        .from("profiles").select("role").eq("id", user.id).single()
    if (profile?.role !== Role.SUPER_ADMIN)
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })

    // Privileged queries via service-role client
    const admin = createAdminClient()

    // Fetch hospitals, optionally filtered by parent geo region
    let hQuery = admin
        .from("hospitals")
        .select("id, name, city, district, state, country, type, bed_count, is_public, subscription_tier")
    if (level === "district" && filter) hQuery = hQuery.eq("state", filter)
    if (level === "city"     && filter) hQuery = hQuery.eq("district", filter)
    const { data: hospitals } = await hQuery
    const hList = (hospitals ?? []) as Hospital[]

    if (hList.length === 0) {
        return NextResponse.json({ hospitals: [], aggregates: [], totals: { hospital_count: 0, patient_count: 0, encounter_count: 0, emergency_count: 0 } })
    }

    const hIds = hList.map(h => h.id)

    // Fetch patient + encounter counts (lightweight: only hospital_id + type)
    const [{ data: patients }, { data: encounters }] = await Promise.all([
        admin.from("patients").select("hospital_id").in("hospital_id", hIds).gte("created_at", since),
        admin.from("encounters").select("hospital_id, type").in("hospital_id", hIds).gte("created_at", since),
    ])

    // Build per-hospital count maps
    const pByH  = new Map<string, number>()
    const eByH  = new Map<string, number>()
    const emByH = new Map<string, number>()
    for (const p of (patients ?? [])) {
        pByH.set(p.hospital_id, (pByH.get(p.hospital_id) ?? 0) + 1)
    }
    for (const e of (encounters ?? [])) {
        eByH.set(e.hospital_id, (eByH.get(e.hospital_id) ?? 0) + 1)
        if (e.type === "Emergency")
            emByH.set(e.hospital_id, (emByH.get(e.hospital_id) ?? 0) + 1)
    }

    // Enrich hospitals
    const enriched = hList.map(h => ({
        ...h,
        patient_count:   pByH.get(h.id)  ?? 0,
        encounter_count: eByH.get(h.id)  ?? 0,
        emergency_count: emByH.get(h.id) ?? 0,
    }))

    // Aggregate by geo level
    interface AggRow { name: string; hospital_count: number; patient_count: number; encounter_count: number; emergency_count: number }
    const aggMap = new Map<string, AggRow>()
    for (const h of enriched) {
        const key = getLocationKey(h, level)
        const cur = aggMap.get(key) ?? { name: key, hospital_count: 0, patient_count: 0, encounter_count: 0, emergency_count: 0 }
        aggMap.set(key, {
            name:            key,
            hospital_count:  cur.hospital_count  + 1,
            patient_count:   cur.patient_count   + h.patient_count,
            encounter_count: cur.encounter_count + h.encounter_count,
            emergency_count: cur.emergency_count + h.emergency_count,
        })
    }

    const aggregates = [...aggMap.values()].sort((a, b) => b.patient_count - a.patient_count)
    const totals = aggregates.reduce(
        (acc, r) => ({
            hospital_count:  acc.hospital_count  + r.hospital_count,
            patient_count:   acc.patient_count   + r.patient_count,
            encounter_count: acc.encounter_count + r.encounter_count,
            emergency_count: acc.emergency_count + r.emergency_count,
        }),
        { hospital_count: 0, patient_count: 0, encounter_count: 0, emergency_count: 0 }
    )

    return NextResponse.json({ hospitals: enriched, aggregates, totals })
}
