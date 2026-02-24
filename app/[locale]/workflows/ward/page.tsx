"use client"

import { useState, useEffect, useCallback } from "react"
import { LayoutGrid, RefreshCw, User, Activity, GitBranch, Clock, X } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { WardWorkflowMap } from "@/components/workflows/ward/WardWorkflowMap"
import type { WorkflowBed, BedStatus, BedPatient } from "@/components/workflows/ward/BedCard"
import { BED_STATUS_CONFIG } from "@/components/workflows/ward/BedCard"
import { cn } from "@/lib/utils"
import Link from "next/link"

const WARDS = ["General Ward", "Surgical Ward", "Pediatric Ward", "Maternity Ward", "Orthopedic Ward"]
const BED_COUNTS = [10, 20, 30]

interface StepStateRow {
    status: string
    due_at: string | null
    name?: string
}

interface InstanceRow {
    id: string
    entity_id: string
    status: string
    triggered_at: string
    current_step_order: number
    workflow_step_states: StepStateRow[]
    workflow_definitions: { name: string } | null
}

function deriveBedStatus(stepStates: StepStateRow[]): BedStatus {
    const active = stepStates.filter(s => s.status === "pending" || s.status === "in_progress")
    if (active.length === 0) return "stable"
    const now = Date.now()
    let maxOverdue = -Infinity
    for (const s of active) {
        if (!s.due_at) continue
        const overdue = now - new Date(s.due_at).getTime()
        if (overdue > maxOverdue) maxOverdue = overdue
    }
    if (maxOverdue > 2 * 3600 * 1000) return "emergency"
    if (maxOverdue > 0) return "critical"
    // approaching SLA within 30 min
    for (const s of active) {
        if (!s.due_at) continue
        const msToDue = new Date(s.due_at).getTime() - now
        if (msToDue < 30 * 60 * 1000) return "monitoring"
    }
    return "stable"
}

export default function WardPage() {
    const [beds, setBeds] = useState<WorkflowBed[]>([])
    const [selectedBed, setSelectedBed] = useState<WorkflowBed | null>(null)
    const [selectedInstance, setSelectedInstance] = useState<InstanceRow | null>(null)
    const [activeWard, setActiveWard] = useState(WARDS[0])
    const [bedCount, setBedCount] = useState(20)
    const [loading, setLoading] = useState(true)

    const load = useCallback(async () => {
        setLoading(true)
        try {
            // Fetch active patient workflow instances with their step states
            const { data: instances } = await supabase
                .from("workflow_instances")
                .select("id, entity_id, status, triggered_at, current_step_order, workflow_definitions(name), workflow_step_states(status, due_at, name)")
                .eq("status", "in_progress")
                .eq("entity_type", "patient")
                .limit(bedCount)

            const instanceList = (instances ?? []) as unknown as InstanceRow[]

            // Get unique patient IDs
            const patientIds = [...new Set(instanceList.map(i => i.entity_id))]

            let patientMap = new Map<string, BedPatient>()
            if (patientIds.length > 0) {
                const { data: pts } = await supabase
                    .from("patients")
                    .select("id, full_name, patient_id")
                    .in("id", patientIds)
                for (const p of (pts ?? [])) {
                    patientMap.set(p.id, { id: p.id, full_name: p.full_name, patient_id: p.patient_id })
                }
            }

            // Build bed array — one bed per unique patient (first instance per patient)
            const seen = new Set<string>()
            const occupiedBeds: WorkflowBed[] = []
            for (const inst of instanceList) {
                if (seen.has(inst.entity_id)) continue
                seen.add(inst.entity_id)
                const patient = patientMap.get(inst.entity_id) ?? null
                const stepStates = inst.workflow_step_states ?? []
                const status = patient ? deriveBedStatus(stepStates) : "empty"
                const currentStep = stepStates.find(s => s.status === "in_progress")?.name
                    ?? stepStates.find(s => s.status === "pending")?.name
                occupiedBeds.push({
                    number: occupiedBeds.length + 1,
                    patient,
                    status,
                    currentStep,
                })
            }

            // Pad to bedCount with empty beds
            const allBeds: WorkflowBed[] = Array.from({ length: bedCount }, (_, i) => {
                return occupiedBeds[i] ?? { number: i + 1, patient: null, status: "empty" }
            })

            setBeds(allBeds)

            // Build instanceId → instance lookup for detail panel
            const instById = new Map(instanceList.map(i => [i.entity_id, i]))
            setInstanceMap(instById)
        } finally {
            setLoading(false)
        }
    }, [bedCount])

    const [instanceMap, setInstanceMap] = useState<Map<string, InstanceRow>>(new Map())

    useEffect(() => { load() }, [load])

    const handleBedSelect = (bed: WorkflowBed) => {
        setSelectedBed(prev => prev?.number === bed.number ? null : bed)
        if (bed.patient) {
            setSelectedInstance(instanceMap.get(bed.patient.id) ?? null)
        } else {
            setSelectedInstance(null)
        }
    }

    const stats = {
        occupied:  beds.filter(b => b.status !== "empty").length,
        stable:    beds.filter(b => b.status === "stable").length,
        monitoring:beds.filter(b => b.status === "monitoring").length,
        critical:  beds.filter(b => b.status === "critical").length,
        emergency: beds.filter(b => b.status === "emergency").length,
    }

    return (
        <div className="p-6 space-y-5 max-w-full">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <LayoutGrid className="w-6 h-6 text-blue-600" />
                        Ward Map
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Live patient bed status based on active care workflows</p>
                </div>
                <div className="flex items-center gap-2">
                    <select
                        value={bedCount}
                        onChange={e => setBedCount(Number(e.target.value))}
                        className="px-3 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {BED_COUNTS.map(n => <option key={n} value={n}>{n} Beds</option>)}
                    </select>
                    <button
                        onClick={load}
                        disabled={loading}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                        <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Ward tabs */}
            <div className="flex gap-2 flex-wrap">
                {WARDS.map(w => (
                    <button
                        key={w}
                        onClick={() => setActiveWard(w)}
                        className={cn(
                            "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                            activeWard === w ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        )}
                    >
                        {w}
                    </button>
                ))}
            </div>

            {/* KPI strip */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                    { label: "Occupied",   value: stats.occupied,  color: "text-blue-600" },
                    { label: "Stable",     value: stats.stable,    color: "text-green-600" },
                    { label: "Monitoring", value: stats.monitoring, color: "text-amber-600" },
                    { label: "Critical",   value: stats.critical,  color: "text-orange-600" },
                    { label: "Emergency",  value: stats.emergency, color: "text-red-600" },
                ].map(s => (
                    <div key={s.label} className="bg-white border rounded-xl p-3 text-center">
                        <p className={cn("text-xl font-bold", s.color)}>{s.value}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                    </div>
                ))}
            </div>

            <div className="flex gap-5 items-start">
                {/* Ward map */}
                <div className="flex-1 bg-white border rounded-2xl p-5 overflow-x-auto min-w-0">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-gray-900">{activeWard}</h2>
                        <span className="text-xs text-gray-400">{stats.occupied}/{bedCount} occupied</span>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center h-48 text-gray-400 gap-2">
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Loading…
                        </div>
                    ) : (
                        <WardWorkflowMap
                            beds={beds}
                            selectedBedNumber={selectedBed?.number ?? null}
                            onBedSelect={handleBedSelect}
                        />
                    )}

                    {/* Legend */}
                    <div className="flex flex-wrap gap-4 mt-5 pt-4 border-t">
                        {(Object.entries(BED_STATUS_CONFIG) as [string, typeof BED_STATUS_CONFIG[keyof typeof BED_STATUS_CONFIG]][]).map(([key, cfg]) => (
                            <div key={key} className="flex items-center gap-1.5 text-xs text-gray-500">
                                <div className={cn("w-2.5 h-2.5 rounded-full border", cfg.initials, cfg.border)} />
                                <span className="capitalize">{key}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Patient detail panel */}
                {selectedBed?.patient && (
                    <div className="w-72 bg-white border rounded-2xl p-5 shrink-0 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-gray-900 text-sm">Bed {selectedBed.number}</h3>
                            <button onClick={() => { setSelectedBed(null); setSelectedInstance(null) }}>
                                <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                            </button>
                        </div>

                        {/* Patient info */}
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                                {selectedBed.patient.full_name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900 text-sm">{selectedBed.patient.full_name}</p>
                                {selectedBed.patient.patient_id && (
                                    <p className="text-xs text-gray-400">ID: {selectedBed.patient.patient_id}</p>
                                )}
                            </div>
                        </div>

                        {/* Status badge */}
                        {(() => {
                            const cfg = BED_STATUS_CONFIG[selectedBed.status]
                            return (
                                <div className={cn("flex items-center gap-2 text-sm px-3 py-2 rounded-xl", cfg.bg, cfg.text)}>
                                    <Activity className="w-4 h-4" />
                                    <span className="font-semibold capitalize">{selectedBed.status}</span>
                                </div>
                            )
                        })()}

                        {/* Active workflow */}
                        {selectedInstance && (
                            <div className="space-y-2">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Active Workflow</p>
                                <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
                                    <p className="text-xs font-medium text-gray-700">
                                        {selectedInstance.workflow_definitions?.name ?? "Unknown"}
                                    </p>
                                    {selectedBed.currentStep && (
                                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                            <GitBranch className="w-3 h-3" />
                                            Current: {selectedBed.currentStep}
                                        </div>
                                    )}
                                    <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                        <Clock className="w-3 h-3" />
                                        {Math.round((Date.now() - new Date(selectedInstance.triggered_at).getTime()) / 3600000)}h ago
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step states */}
                        {selectedInstance?.workflow_step_states && selectedInstance.workflow_step_states.length > 0 && (
                            <div className="space-y-1.5">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Steps</p>
                                {selectedInstance.workflow_step_states.slice(0, 5).map((s, i) => (
                                    <div key={i} className="flex items-center gap-2 text-xs">
                                        <div className={cn("w-2 h-2 rounded-full shrink-0",
                                            s.status === "completed" ? "bg-green-500" :
                                            s.status === "in_progress" ? "bg-blue-500 animate-pulse" :
                                            s.status === "rejected" ? "bg-red-500" : "bg-gray-300"
                                        )} />
                                        <span className={cn("truncate", s.status === "in_progress" ? "font-semibold text-gray-800" : "text-gray-500")}>
                                            {s.name ?? `Step ${i + 1}`}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* View patient link */}
                        <Link
                            href={`/patients/${selectedBed.patient.id}`}
                            className="flex items-center justify-between w-full px-4 py-2.5 bg-blue-50 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-100 transition-colors"
                        >
                            <span className="flex items-center gap-2">
                                <User className="w-4 h-4" /> View Patient
                            </span>
                        </Link>

                        {selectedInstance && (
                            <Link
                                href={`/workflows/clinical/${selectedInstance.id}`}
                                className="flex items-center justify-between w-full px-4 py-2.5 bg-gray-50 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-100 transition-colors"
                            >
                                <span className="flex items-center gap-2">
                                    <GitBranch className="w-4 h-4" /> View Workflow
                                </span>
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
