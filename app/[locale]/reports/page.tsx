"use client"

import { useState, useEffect, useCallback } from "react"
import {
    Building2, Users, Activity, AlertTriangle, CheckCircle,
    Download, Globe, MapPin, Map, LayoutGrid, Stethoscope,
    TrendingUp, ChevronDown, RefreshCw,
} from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { Role } from "@/lib/rbac"
import { cn } from "@/lib/utils"
import { PatientTrendChart } from "@/components/analytics/PatientTrendChart"
import { DiseaseBurdenChart } from "@/components/analytics/DiseaseBurdenChart"
import { EncounterTypeChart } from "@/components/analytics/EncounterTypeChart"
import { GeoComparisonChart, type GeoAggRow } from "@/components/analytics/GeoComparisonChart"
import { HospitalComparisonTable } from "@/components/analytics/HospitalComparisonTable"

// ─── Types ───────────────────────────────────────────────────────────────────

type Period = "7d" | "30d" | "90d" | "1y"
type GeoView = "hospital" | "city" | "district" | "state" | "national"
type GeoMetric = "patient_count" | "encounter_count" | "hospital_count" | "emergency_count"

interface Overview {
    patients_total: number
    patients_period: number
    patients_active: number
    opd_visits: number
    ipd_admissions: number
    emergency_cases: number
    telehealth: number
    encounter_types: Record<string, number>
    sla_compliance: number | null
    location: { city: string | null; district: string | null; state: string | null; country: string | null; bed_count: number | null } | null
}

interface TrendPoint { date: string; patients: number; encounters: number }
interface BurdenRow { diagnosis: string; count: number }

interface GeoData {
    hospitals: Record<string, unknown>[]
    aggregates: GeoAggRow[]
    totals: { hospital_count: number; patient_count: number; encounter_count: number; emergency_count: number }
}

// ─── Period selector ─────────────────────────────────────────────────────────

const PERIODS: { value: Period; label: string }[] = [
    { value: "7d",  label: "7 Days" },
    { value: "30d", label: "30 Days" },
    { value: "90d", label: "90 Days" },
    { value: "1y",  label: "1 Year" },
]

// ─── KPI card ────────────────────────────────────────────────────────────────

function KPICard({
    label, value, sub, icon: Icon, colorClass, accent,
}: {
    label: string
    value: string | number
    sub?: string
    icon: React.ElementType
    colorClass: string
    accent: string
}) {
    return (
        <div className={cn("bg-white rounded-2xl p-5 border relative overflow-hidden group", accent)}>
            <div className={cn("absolute top-0 right-0 h-20 w-20 translate-x-6 -translate-y-6 rounded-full opacity-10", colorClass)} />
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-3", colorClass, "bg-opacity-10")}>
                <Icon className={cn("w-5 h-5", colorClass.replace("bg-", "text-"))} />
            </div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
            <p className="text-2xl font-bold text-gray-900">{typeof value === "number" ? value.toLocaleString() : value}</p>
            {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
    )
}

// ─── Section card wrapper ─────────────────────────────────────────────────────

function Section({ title, sub, children, className }: {
    title: string; sub?: string; children: React.ReactNode; className?: string
}) {
    return (
        <div className={cn("bg-white rounded-2xl border p-6", className)}>
            <div className="mb-4">
                <h3 className="font-semibold text-gray-900">{title}</h3>
                {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
            </div>
            {children}
        </div>
    )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function AnalyticsPage() {
    const { role } = useAuth()
    const isSuperAdmin = role === Role.SUPER_ADMIN
    const isAdmin = isSuperAdmin || role === Role.HOSPITAL_ADMIN

    const [period, setPeriod] = useState<Period>("30d")
    const [view, setView] = useState<GeoView>("hospital")
    const [geoMetric, setGeoMetric] = useState<GeoMetric>("patient_count")
    const [geoFilter, setGeoFilter] = useState("")   // drill-down value

    const [overview, setOverview] = useState<Overview | null>(null)
    const [trends, setTrends] = useState<TrendPoint[]>([])
    const [diseases, setDiseases] = useState<BurdenRow[]>([])
    const [geoData, setGeoData] = useState<GeoData | null>(null)

    const [loadingOverview, setLoadingOverview] = useState(false)
    const [loadingTrends, setLoadingTrends] = useState(false)
    const [loadingDiseases, setLoadingDiseases] = useState(false)
    const [loadingGeo, setLoadingGeo] = useState(false)

    // ── Fetch hospital-level data ─────────────────────────────────────────────
    const fetchHospital = useCallback(async () => {
        setLoadingOverview(true)
        setLoadingTrends(true)
        setLoadingDiseases(true)

        const [ovRes, trRes, dxRes] = await Promise.all([
            fetch(`/api/analytics/overview?period=${period}`),
            fetch(`/api/analytics/trends?period=${period}`),
            fetch(`/api/analytics/disease-burden?period=${period}`),
        ])

        if (ovRes.ok) setOverview(await ovRes.json())
        setLoadingOverview(false)

        if (trRes.ok) setTrends(await trRes.json())
        setLoadingTrends(false)

        if (dxRes.ok) setDiseases(await dxRes.json())
        setLoadingDiseases(false)
    }, [period])

    // ── Fetch geo data ────────────────────────────────────────────────────────
    const fetchGeo = useCallback(async () => {
        if (!isSuperAdmin || view === "hospital") return
        setLoadingGeo(true)
        const params = new URLSearchParams({ level: view, period })
        if (geoFilter) params.set("filter", geoFilter)
        const res = await fetch(`/api/analytics/geo?${params}`)
        if (res.ok) setGeoData(await res.json())
        setLoadingGeo(false)
    }, [isSuperAdmin, view, period, geoFilter])

    useEffect(() => {
        if (view === "hospital") {
            fetchHospital()
        } else {
            fetchGeo()
        }
    }, [view, period, geoFilter, fetchHospital, fetchGeo])

    // Location breadcrumb
    const loc = overview?.location
    const locationStr = loc
        ? [loc.city, loc.district, loc.state, loc.country].filter(Boolean).join(" · ")
        : null

    // Geo level tab config
    const geoTabs: { key: GeoView; label: string; icon: React.ElementType }[] = [
        { key: "hospital", label: "This Hospital", icon: Stethoscope },
        ...(isSuperAdmin ? [
            { key: "city"     as GeoView, label: "City",     icon: MapPin   },
            { key: "district" as GeoView, label: "District", icon: LayoutGrid },
            { key: "state"    as GeoView, label: "State",    icon: Map      },
            { key: "national" as GeoView, label: "National", icon: Globe    },
        ] : []),
    ]

    const geoLevelLabel = view === "national" ? "Country" : view === "state" ? "State" : view === "district" ? "District" : "City"

    return (
        <div className="max-w-[1400px] mx-auto space-y-6 pb-12">

            {/* ── Header ───────────────────────────────────────────────────── */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <p className="text-[10px] font-black text-[#FF9B85] uppercase tracking-[0.35em] mb-1">
                        Health Intelligence
                    </p>
                    <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">
                        Analytics & Reporting
                    </h1>
                    {locationStr && view === "hospital" && (
                        <p className="text-sm text-[#B8A99A] mt-1 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5" />
                            {locationStr}
                        </p>
                    )}
                    {view !== "hospital" && (
                        <p className="text-sm text-blue-500 mt-1">
                            {geoLevelLabel}-level aggregate · all tenants
                        </p>
                    )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    {/* Period picker */}
                    <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                        {PERIODS.map(p => (
                            <button
                                key={p.value}
                                onClick={() => setPeriod(p.value)}
                                className={cn(
                                    "px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors",
                                    period === p.value
                                        ? "bg-white text-gray-900 shadow-sm"
                                        : "text-gray-500 hover:text-gray-700"
                                )}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => view === "hospital" ? fetchHospital() : fetchGeo()}
                        className="flex items-center gap-1.5 px-3 py-2 text-sm border rounded-xl hover:bg-gray-50 transition-colors text-gray-600"
                    >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Refresh
                    </button>

                    {isAdmin && (
                        <button
                            onClick={() => window.location.href = `/api/analytics/export?type=patients`}
                            className="flex items-center gap-1.5 px-3 py-2 text-sm border rounded-xl hover:bg-gray-50 transition-colors text-gray-600"
                        >
                            <Download className="w-3.5 h-3.5" />
                            Export
                        </button>
                    )}
                </div>
            </div>

            {/* ── Level tabs ───────────────────────────────────────────────── */}
            <div className="flex gap-2 flex-wrap">
                {geoTabs.map(tab => {
                    const Icon = tab.icon
                    return (
                        <button
                            key={tab.key}
                            onClick={() => { setView(tab.key); setGeoFilter("") }}
                            className={cn(
                                "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border",
                                view === tab.key
                                    ? tab.key === "hospital"
                                        ? "bg-[#FF9B85]/10 text-[#FF9B85] border-[#FF9B85]/30"
                                        : "bg-blue-600 text-white border-blue-600 shadow-sm"
                                    : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"
                            )}
                        >
                            <Icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    )
                })}
            </div>

            {/* ══════════════════════════════════════════════════════════════ */}
            {/* HOSPITAL VIEW                                                  */}
            {/* ══════════════════════════════════════════════════════════════ */}
            {view === "hospital" && (
                <>
                    {/* KPI row */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                        <KPICard
                            label="Total Patients"
                            value={overview?.patients_total ?? "—"}
                            sub={`+${overview?.patients_period ?? 0} this period`}
                            icon={Users}
                            colorClass="bg-[#FF9B85]"
                            accent="border-[#FF9B85]/20"
                        />
                        <KPICard
                            label="Active / Admitted"
                            value={overview?.patients_active ?? "—"}
                            icon={Activity}
                            colorClass="bg-[#FFCDA2]"
                            accent="border-[#FFCDA2]/20"
                        />
                        <KPICard
                            label="OPD Visits"
                            value={overview?.opd_visits ?? "—"}
                            sub="This period"
                            icon={Stethoscope}
                            colorClass="bg-[#7FB685]"
                            accent="border-[#7FB685]/20"
                        />
                        <KPICard
                            label="IPD Admissions"
                            value={overview?.ipd_admissions ?? "—"}
                            sub="This period"
                            icon={Building2}
                            colorClass="bg-purple-500"
                            accent="border-purple-200"
                        />
                        <KPICard
                            label="Emergency"
                            value={overview?.emergency_cases ?? "—"}
                            sub="This period"
                            icon={AlertTriangle}
                            colorClass="bg-red-500"
                            accent="border-red-200"
                        />
                        <KPICard
                            label="SLA Compliance"
                            value={overview?.sla_compliance != null ? `${overview.sla_compliance}%` : "—"}
                            sub="Workflow on-time"
                            icon={CheckCircle}
                            colorClass="bg-emerald-500"
                            accent="border-emerald-200"
                        />
                    </div>

                    {/* Charts row 1 */}
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                        <Section
                            title="Patient & Encounter Trend"
                            sub={`New registrations vs. encounters — ${period}`}
                            className="xl:col-span-2"
                        >
                            <PatientTrendChart data={trends} loading={loadingTrends} />
                        </Section>

                        <Section title="Encounter Breakdown" sub="By visit type this period">
                            <EncounterTypeChart
                                data={overview?.encounter_types ?? {}}
                                loading={loadingOverview}
                            />
                        </Section>
                    </div>

                    {/* Charts row 2 */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        <Section title="Disease Burden" sub="Top diagnoses / ICD codes this period">
                            <DiseaseBurdenChart data={diseases} loading={loadingDiseases} />
                        </Section>

                        {/* Telehealth + bed stats */}
                        <Section title="Operational Snapshot" sub="Quick stats for this period">
                            <div className="space-y-3">
                                {[
                                    { label: "Telehealth Consultations", value: overview?.telehealth ?? 0, color: "bg-emerald-500", max: Math.max(1, overview?.opd_visits ?? 1) },
                                    { label: "OPD Visits", value: overview?.opd_visits ?? 0, color: "bg-blue-500", max: Math.max(1, (overview?.opd_visits ?? 0) + (overview?.ipd_admissions ?? 0)) },
                                    { label: "IPD Admissions", value: overview?.ipd_admissions ?? 0, color: "bg-purple-500", max: Math.max(1, (overview?.opd_visits ?? 0) + (overview?.ipd_admissions ?? 0)) },
                                    { label: "Emergency Cases", value: overview?.emergency_cases ?? 0, color: "bg-red-500", max: Math.max(1, (overview?.opd_visits ?? 0) + (overview?.ipd_admissions ?? 0)) },
                                ].map(item => (
                                    <div key={item.label}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-gray-600 font-medium">{item.label}</span>
                                            <span className="font-bold text-gray-900">{item.value.toLocaleString()}</span>
                                        </div>
                                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className={cn("h-full rounded-full transition-all", item.color)}
                                                style={{ width: `${Math.min(100, (item.value / item.max) * 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}

                                {loc?.bed_count ? (
                                    <div className="mt-4 pt-4 border-t flex items-center justify-between">
                                        <span className="text-sm text-gray-500">Total Bed Capacity</span>
                                        <span className="font-bold text-gray-900">{loc.bed_count} beds</span>
                                    </div>
                                ) : null}
                            </div>
                        </Section>
                    </div>
                </>
            )}

            {/* ══════════════════════════════════════════════════════════════ */}
            {/* GEOGRAPHIC VIEW  (SUPER_ADMIN only)                           */}
            {/* ══════════════════════════════════════════════════════════════ */}
            {view !== "hospital" && (
                <>
                    {/* Geo KPIs */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <KPICard
                            label="Hospitals"
                            value={geoData?.totals.hospital_count ?? "—"}
                            sub="In this view"
                            icon={Building2}
                            colorClass="bg-blue-500"
                            accent="border-blue-200"
                        />
                        <KPICard
                            label="Patients Registered"
                            value={geoData?.totals.patient_count ?? "—"}
                            sub="This period"
                            icon={Users}
                            colorClass="bg-[#FF9B85]"
                            accent="border-[#FF9B85]/20"
                        />
                        <KPICard
                            label="Encounters"
                            value={geoData?.totals.encounter_count ?? "—"}
                            sub="This period"
                            icon={Activity}
                            colorClass="bg-purple-500"
                            accent="border-purple-200"
                        />
                        <KPICard
                            label="Emergency Burden"
                            value={geoData?.totals.emergency_count ?? "—"}
                            sub="Emergency cases"
                            icon={AlertTriangle}
                            colorClass="bg-red-500"
                            accent="border-red-200"
                        />
                    </div>

                    {/* Metric selector + drill-down */}
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">View by:</span>
                        {(["patient_count", "encounter_count", "hospital_count", "emergency_count"] as GeoMetric[]).map(m => (
                            <button
                                key={m}
                                onClick={() => setGeoMetric(m)}
                                className={cn(
                                    "px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors",
                                    geoMetric === m
                                        ? "bg-blue-600 text-white border-blue-600"
                                        : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50"
                                )}
                            >
                                {m === "patient_count"   ? "Patients"
                                  : m === "encounter_count" ? "Encounters"
                                  : m === "hospital_count"  ? "Hospitals"
                                  : "Emergency"}
                            </button>
                        ))}

                        {/* Drill-down: show filter context */}
                        {geoFilter && (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold border border-blue-200">
                                <TrendingUp className="w-3 h-3" />
                                Filtered: {geoFilter}
                                <button onClick={() => setGeoFilter("")} className="ml-1 hover:text-blue-900">×</button>
                            </div>
                        )}
                    </div>

                    {/* Geo chart */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        <Section
                            title={`${geoLevelLabel}-level Distribution`}
                            sub={`Ranked by ${geoMetric.replace("_", " ")}`}
                        >
                            <GeoComparisonChart
                                data={geoData?.aggregates ?? []}
                                loading={loadingGeo}
                                metric={geoMetric}
                                levelLabel={geoLevelLabel}
                            />
                        </Section>

                        {/* Second chart: emergency burden */}
                        <Section
                            title="Emergency Burden by Location"
                            sub="Emergency cases as share of total encounters"
                        >
                            <GeoComparisonChart
                                data={geoData?.aggregates ?? []}
                                loading={loadingGeo}
                                metric="emergency_count"
                                levelLabel={geoLevelLabel}
                            />
                        </Section>
                    </div>

                    {/* Hospital comparison table */}
                    <Section
                        title="Hospital-by-Hospital Breakdown"
                        sub={`All ${geoData?.hospitals.length ?? 0} hospitals in this view — click column headers to sort`}
                    >
                        <HospitalComparisonTable
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            hospitals={(geoData?.hospitals ?? []) as any}
                            loading={loadingGeo}
                        />
                    </Section>

                    {/* Drill-down CTA for state → district → city */}
                    {(view === "state" || view === "district") && geoData && geoData.aggregates.length > 0 && (
                        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
                            <p className="text-sm font-semibold text-blue-800 mb-2">
                                <ChevronDown className="w-4 h-4 inline mr-1" />
                                Drill down into a {view === "state" ? "state → districts" : "district → cities"}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {geoData.aggregates.slice(0, 12).map(row => (
                                    <button
                                        key={row.name}
                                        onClick={() => {
                                            setGeoFilter(row.name)
                                            setView(view === "state" ? "district" : "city")
                                        }}
                                        className="px-3 py-1.5 text-xs font-semibold bg-white border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                                    >
                                        {row.name} ({row.hospital_count})
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}
