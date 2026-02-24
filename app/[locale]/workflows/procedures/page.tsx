"use client"

import { useState, useEffect, useMemo } from "react"
import { Stethoscope, Play, Database, CheckCircle, Scan, FlaskConical, Heart, Wind, Brain, Eye, Scissors, Bone, Activity, Zap, Monitor, Pill, Baby, Microscope, MessageSquare, Sun, Droplets, Gauge, Waves, Ear, Smile } from "lucide-react"
import { useWorkflow } from "@/components/workflows/WorkflowContext"
import { useAuth } from "@/context/AuthContext"
import { StartPathwayModal } from "@/components/workflows/clinical/StartPathwayModal"
import { cn } from "@/lib/utils"
import type { WorkflowDefinition } from "@/lib/types/workflow.types"
import { Role } from "@/lib/rbac"

// Maps specialty category label → procedure template name substrings
const SPECIALTY_CATALOG: {
    key: string
    label: string
    icon: React.ElementType
    color: string
    bg: string
    procedures: string[]
    roles?: string[]
}[] = [
    {
        key: "Radiology", label: "Radiology", icon: Scan, color: "text-purple-600", bg: "bg-purple-50",
        procedures: ["MRI Scan", "CT Scan", "Ultrasound", "X-Ray", "Mammography"],
        roles: ["DOCTOR"],
    },
    {
        key: "Gastroenterology", label: "Gastroenterology", icon: Activity, color: "text-emerald-600", bg: "bg-emerald-50",
        procedures: ["Upper Endoscopy (OGD)", "Colonoscopy", "ERCP"],
        roles: ["DOCTOR"],
    },
    {
        key: "Cardiology", label: "Cardiology", icon: Heart, color: "text-red-600", bg: "bg-red-50",
        procedures: ["ECG", "Echocardiogram", "Stress Test"],
        roles: ["DOCTOR", "NURSE"],
    },
    {
        key: "Laboratory", label: "Laboratory", icon: FlaskConical, color: "text-blue-600", bg: "bg-blue-50",
        procedures: ["Blood Work-up", "Microbiology Culture", "Histopathology"],
        roles: ["LAB_TECHNICIAN", "DOCTOR", "NURSE"],
    },
    {
        key: "Pulmonology", label: "Pulmonology", icon: Wind, color: "text-cyan-600", bg: "bg-cyan-50",
        procedures: ["Bronchoscopy", "Spirometry / PFT"],
        roles: ["DOCTOR"],
    },
    {
        key: "Neurology", label: "Neurology", icon: Brain, color: "text-indigo-600", bg: "bg-indigo-50",
        procedures: ["EEG", "Nerve Conduction Study"],
        roles: ["DOCTOR"],
    },
    {
        key: "General Surgery", label: "Surgery", icon: Scissors, color: "text-orange-600", bg: "bg-orange-50",
        procedures: ["Pre-op Assessment", "Post-op Care"],
        roles: ["DOCTOR", "NURSE"],
    },
    {
        key: "Ophthalmology", label: "Ophthalmology", icon: Eye, color: "text-teal-600", bg: "bg-teal-50",
        procedures: ["Ophthalmic Exam"],
        roles: ["DOCTOR"],
    },
    {
        key: "Orthopedics", label: "Orthopedics", icon: Bone, color: "text-amber-600", bg: "bg-amber-50",
        procedures: ["Fracture Assessment"],
        roles: ["DOCTOR", "NURSE"],
    },
    {
        key: "Emergency", label: "Emergency", icon: Zap, color: "text-red-600", bg: "bg-red-50",
        procedures: ["Trauma Assessment", "Resuscitation Protocol", "Acute Stroke Protocol", "Sepsis Bundle"],
        roles: ["DOCTOR", "NURSE"],
    },
    {
        key: "ICU", label: "ICU / Critical Care", icon: Monitor, color: "text-slate-600", bg: "bg-slate-50",
        procedures: ["ICU Admission", "Ventilator Management", "Sedation & Analgesia Protocol", "Central Line Insertion", "Daily ICU Rounding"],
        roles: ["DOCTOR", "NURSE"],
    },
    {
        key: "Pharmacy", label: "Pharmacy", icon: Pill, color: "text-green-700", bg: "bg-green-50",
        procedures: ["Prescription Review & Dispensing", "IV Preparation", "Discharge Medication Counseling"],
        roles: ["PHARMACIST", "DOCTOR"],
    },
    {
        key: "Obstetrics & Gynecology", label: "OB/GYN", icon: Baby, color: "text-pink-600", bg: "bg-pink-50",
        procedures: ["Antenatal Visit", "Labor & Delivery Management", "Postnatal Care", "Gynecological Exam"],
        roles: ["DOCTOR", "NURSE"],
    },
    {
        key: "Pediatrics", label: "Pediatrics", icon: Smile, color: "text-sky-600", bg: "bg-sky-50",
        procedures: ["Pediatric Assessment", "Vaccination Protocol", "Neonatal Assessment"],
        roles: ["DOCTOR", "NURSE"],
    },
    {
        key: "Oncology", label: "Oncology", icon: Microscope, color: "text-rose-600", bg: "bg-rose-50",
        procedures: ["Chemotherapy Protocol", "Radiation Therapy Planning", "Oncology Consult"],
        roles: ["DOCTOR", "NURSE", "PHARMACIST"],
    },
    {
        key: "Psychiatry", label: "Psychiatry", icon: MessageSquare, color: "text-violet-600", bg: "bg-violet-50",
        procedures: ["Psychiatric Assessment", "Crisis Intervention", "Therapy Session"],
        roles: ["DOCTOR", "NURSE"],
    },
    {
        key: "Dermatology", label: "Dermatology", icon: Sun, color: "text-yellow-600", bg: "bg-yellow-50",
        procedures: ["Skin Biopsy", "Phototherapy"],
        roles: ["DOCTOR"],
    },
    {
        key: "Urology", label: "Urology", icon: Droplets, color: "text-blue-700", bg: "bg-blue-50",
        procedures: ["Cystoscopy", "TURP Pre-op"],
        roles: ["DOCTOR"],
    },
    {
        key: "Endocrinology", label: "Endocrinology", icon: Gauge, color: "text-amber-700", bg: "bg-amber-50",
        procedures: ["Diabetes Management", "Thyroid Function Workup"],
        roles: ["DOCTOR", "NURSE"],
    },
    {
        key: "Nephrology", label: "Nephrology", icon: Waves, color: "text-cyan-700", bg: "bg-cyan-50",
        procedures: ["Dialysis Session", "Renal Biopsy"],
        roles: ["DOCTOR", "NURSE"],
    },
    {
        key: "ENT", label: "ENT", icon: Ear, color: "text-orange-700", bg: "bg-orange-50",
        procedures: ["Audiometry", "Endoscopic Sinus Procedure"],
        roles: ["DOCTOR"],
    },
]

// Match a definition to a specialty by name
function getSpecialty(name: string) {
    for (const spec of SPECIALTY_CATALOG) {
        if (spec.procedures.some(p => name.toLowerCase().includes(p.toLowerCase()) || p.toLowerCase().includes(name.toLowerCase()))) {
            return spec.key
        }
    }
    return null
}

export default function ProceduresPage() {
    const { definitions, loadDefinitions } = useWorkflow()
    const { role, user } = useAuth()
    const [activeTab, setActiveTab] = useState<string>("All")
    const [startingDefId, setStartingDefId] = useState<string | null>(null)
    const [seeding, setSeeding] = useState(false)
    const [seedResult, setSeedResult] = useState<{ created: number; skipped: number } | null>(null)

    const isAdmin = role === Role.SUPER_ADMIN || role === Role.HOSPITAL_ADMIN
    const userSpecialty = (user as { specialty?: string } | null)?.specialty ?? null

    useEffect(() => {
        loadDefinitions("clinical")
    }, [loadDefinitions])

    // Only show procedure templates (not OPD/Emergency/Discharge)
    const coreTemplates = ["Standard OPD Visit", "Emergency Admission", "Standard Discharge"]
    const procedureDefs = definitions.filter(d =>
        d.workflow_type === "clinical" && d.is_active &&
        !coreTemplates.includes(d.name)
    )

    // Group by specialty
    const grouped = useMemo(() => {
        const map: Record<string, WorkflowDefinition[]> = {}
        for (const def of procedureDefs) {
            const spec = getSpecialty(def.name) ?? "Other"
            if (!map[spec]) map[spec] = []
            map[spec].push(def)
        }
        return map
    }, [procedureDefs])

    // Available tabs
    const tabs = ["All", ...SPECIALTY_CATALOG.filter(s => grouped[s.key]?.length > 0).map(s => s.key)]

    // Default to user's specialty if available and has procedures
    useEffect(() => {
        if (userSpecialty && grouped[userSpecialty]) {
            setActiveTab(userSpecialty)
        }
    }, [userSpecialty, grouped])

    const filteredDefs = activeTab === "All" ? procedureDefs : (grouped[activeTab] ?? [])

    const handleSeed = async () => {
        setSeeding(true)
        setSeedResult(null)
        try {
            const res = await fetch("/api/workflows/seed/procedures", { method: "POST" })
            const data = await res.json()
            setSeedResult({ created: data.created ?? 0, skipped: data.skipped ?? 0 })
            if (data.created > 0) loadDefinitions("clinical")
        } finally {
            setSeeding(false)
        }
    }

    const startingDef = startingDefId ? definitions.find(d => d.id === startingDefId) : null

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Stethoscope className="w-6 h-6 text-teal-600" />
                        Department Procedures
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Specialty-specific procedure workflows — select a patient to begin
                        {userSpecialty && <span className="text-teal-600 font-medium"> · {userSpecialty}</span>}
                    </p>
                </div>

                {isAdmin && (
                    <div className="flex items-center gap-3">
                        {seedResult && (
                            <span className="flex items-center gap-1.5 text-xs text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
                                <CheckCircle className="w-3.5 h-3.5" />
                                {seedResult.created} created, {seedResult.skipped} skipped
                            </span>
                        )}
                        <button
                            onClick={handleSeed}
                            disabled={seeding}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-amber-50 text-amber-700 border border-amber-200 rounded-lg hover:bg-amber-100 disabled:opacity-50 transition-colors"
                        >
                            <Database className="w-4 h-4" />
                            {seeding ? "Seeding…" : "Seed Procedure Templates"}
                        </button>
                    </div>
                )}
            </div>

            {/* Specialty tabs */}
            <div className="flex gap-2 flex-wrap">
                {tabs.map(tab => {
                    const spec = SPECIALTY_CATALOG.find(s => s.key === tab)
                    const Icon = spec?.icon
                    return (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                                activeTab === tab
                                    ? (spec ? `${spec.bg} ${spec.color} ring-1 ring-current/20` : "bg-gray-900 text-white")
                                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            )}
                        >
                            {Icon && <Icon className="w-3.5 h-3.5" />}
                            {tab === "All" ? "All Specialties" : spec?.label ?? tab}
                        </button>
                    )
                })}
            </div>

            {/* Empty state */}
            {filteredDefs.length === 0 && (
                <div className="text-center py-20 bg-white rounded-2xl border">
                    <Stethoscope className="w-12 h-12 mx-auto mb-3 text-gray-200" />
                    <p className="text-gray-500 font-medium">No procedure templates found</p>
                    <p className="text-sm text-gray-400 mt-1">
                        {isAdmin ? "Click \"Seed Procedure Templates\" above to load 22 built-in procedure workflows." : "Ask an admin to seed procedure templates."}
                    </p>
                </div>
            )}

            {/* Procedure grid */}
            {filteredDefs.length > 0 && (
                activeTab === "All" ? (
                    // Show grouped by specialty
                    <div className="space-y-8">
                        {SPECIALTY_CATALOG.filter(s => grouped[s.key]?.length > 0).map(spec => {
                            const Icon = spec.icon
                            const defs = grouped[spec.key] ?? []
                            return (
                                <div key={spec.key}>
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center", spec.bg)}>
                                            <Icon className={cn("w-4 h-4", spec.color)} />
                                        </div>
                                        <h2 className="font-semibold text-gray-900">{spec.label}</h2>
                                        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{defs.length}</span>
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                        {defs.map(def => (
                                            <ProcedureCard
                                                key={def.id}
                                                def={def}
                                                spec={spec}
                                                onStart={() => setStartingDefId(def.id)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    // Single specialty grid
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {filteredDefs.map(def => {
                            const spec = SPECIALTY_CATALOG.find(s => s.key === activeTab)!
                            return (
                                <ProcedureCard
                                    key={def.id}
                                    def={def}
                                    spec={spec}
                                    onStart={() => setStartingDefId(def.id)}
                                />
                            )
                        })}
                    </div>
                )
            )}

            {/* Start pathway modal with preselected procedure */}
            {startingDefId && (
                <StartPathwayModal
                    preselectedDefId={startingDefId}
                    onClose={() => setStartingDefId(null)}
                    onTriggered={() => setStartingDefId(null)}
                />
            )}
        </div>
    )
}

function ProcedureCard({
    def,
    spec,
    onStart,
}: {
    def: WorkflowDefinition
    spec: { bg: string; color: string; icon: React.ElementType }
    onStart: () => void
}) {
    const Icon = spec.icon
    // Strip the "[Category] " prefix from description if present
    const description = def.description?.replace(/^\[[^\]]+\]\s*/, "") ?? ""
    // Estimate step count from definition
    const stepCount = (def as unknown as { step_templates?: unknown[] }).step_templates?.length

    return (
        <div className="bg-white border rounded-2xl p-4 hover:shadow-md transition-shadow flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", spec.bg)}>
                    <Icon className={cn("w-5 h-5", spec.color)} />
                </div>
                {stepCount !== undefined && (
                    <span className="text-xs text-gray-400 bg-gray-50 border rounded-full px-2 py-0.5 shrink-0">
                        {stepCount} steps
                    </span>
                )}
            </div>
            <div className="flex-1">
                <p className="font-semibold text-gray-900 text-sm leading-snug">{def.name}</p>
                {description && (
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed line-clamp-2">{description}</p>
                )}
            </div>
            <button
                onClick={onStart}
                className={cn(
                    "w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-medium transition-colors",
                    spec.bg, spec.color, "hover:opacity-80"
                )}
            >
                <Play className="w-3.5 h-3.5" />
                Start Procedure
            </button>
        </div>
    )
}
