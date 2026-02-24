"use client"

import { useState, useEffect, useCallback } from "react"
import { X, Activity, Search, User, ChevronRight } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useWorkflow } from "../WorkflowContext"

interface PatientHit {
    id: string
    full_name: string
    patient_id?: string
    date_of_birth?: string
}

interface StartPathwayModalProps {
    onClose: () => void
    onTriggered?: (instanceId: string) => void
    /** If set, skip the protocol picker and use this definition directly */
    preselectedDefId?: string
}

export function StartPathwayModal({ onClose, onTriggered, preselectedDefId }: StartPathwayModalProps) {
    const { definitions, triggerWorkflow } = useWorkflow()
    const [query, setQuery] = useState("")
    const [patients, setPatients] = useState<PatientHit[]>([])
    const [selectedPatient, setSelectedPatient] = useState<PatientHit | null>(null)
    const [selectedDefId, setSelectedDefId] = useState(preselectedDefId ?? "")
    const [searching, setSearching] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [step, setStep] = useState<"patient" | "protocol">("patient")
    const isSingleStep = Boolean(preselectedDefId)

    const clinicalDefs = definitions.filter(d => d.workflow_type === "clinical" && d.is_active)

    const searchPatients = useCallback(async (q: string) => {
        if (q.trim().length < 2) { setPatients([]); return }
        setSearching(true)
        try {
            const { data } = await supabase
                .from("patients")
                .select("id, full_name, patient_id, date_of_birth")
                .or(`full_name.ilike.%${q}%,patient_id.ilike.%${q}%`)
                .limit(8)
            setPatients((data as PatientHit[]) ?? [])
        } finally {
            setSearching(false)
        }
    }, [])

    useEffect(() => {
        const t = setTimeout(() => searchPatients(query), 300)
        return () => clearTimeout(t)
    }, [query, searchPatients])

    const handleStart = async () => {
        if (!selectedPatient || !selectedDefId) return
        setSubmitting(true)
        const pidSuffix = selectedPatient.patient_id ? ` (${selectedPatient.patient_id})` : ""
        const label = `${selectedPatient.full_name}${pidSuffix}`
        const instance = await triggerWorkflow(selectedDefId, "patient", selectedPatient.id, label)
        setSubmitting(false)
        if (instance) { onTriggered?.(instance.id); onClose() }
    }

    const selectedDef = clinicalDefs.find(d => d.id === selectedDefId)

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b bg-gradient-to-r from-blue-50 to-white">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <Activity className="w-4 h-4 text-blue-600" />
                        </div>
                        <h3 className="font-semibold text-gray-900">
                            {isSingleStep && selectedDef ? `Start: ${selectedDef.name}` : "Start Care Pathway"}
                        </h3>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Step indicator — hidden when protocol is preselected */}
                {!isSingleStep && (
                    <div className="flex border-b">
                        {(["patient", "protocol"] as const).map((s, i) => (
                            <button
                                key={s}
                                onClick={() => { if (s === "protocol" && !selectedPatient) return; setStep(s) }}
                                className={`flex-1 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                                    step === s ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50/50" : "text-gray-400"
                                }`}
                            >
                                <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${step === s ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500"}`}>{i + 1}</span>
                                {s === "patient" ? "Select Patient" : "Choose Protocol"}
                            </button>
                        ))}
                    </div>
                )}

                <div className="p-5 min-h-[280px]">
                    {step === "patient" ? (
                        <div className="space-y-3">
                            <p className="text-sm text-gray-500">Search for the patient to enroll in a care pathway.</p>

                            {selectedPatient ? (
                                <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center">
                                            <User className="w-4 h-4 text-blue-700" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-blue-900">{selectedPatient.full_name}</p>
                                            {selectedPatient.patient_id && (
                                                <p className="text-xs text-blue-600">ID: {selectedPatient.patient_id}</p>
                                            )}
                                        </div>
                                    </div>
                                    <button onClick={() => setSelectedPatient(null)} className="text-blue-400 hover:text-blue-600">
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ) : (
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    <input
                                        type="text"
                                        value={query}
                                        onChange={e => setQuery(e.target.value)}
                                        placeholder="Search by name or patient ID…"
                                        autoFocus
                                        className="w-full pl-9 pr-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            )}

                            {/* Results dropdown */}
                            {!selectedPatient && (searching || patients.length > 0 || (query.length >= 2 && !searching)) && (
                                <div className="border rounded-xl overflow-hidden divide-y shadow-sm">
                                    {searching && (
                                        <div className="px-4 py-3 text-sm text-gray-400 flex items-center gap-2">
                                            <div className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                                            Searching…
                                        </div>
                                    )}
                                    {!searching && patients.length === 0 && query.length >= 2 && (
                                        <div className="px-4 py-3 text-sm text-gray-400">No patients found for &ldquo;{query}&rdquo;</div>
                                    )}
                                    {patients.map(p => (
                                        <button
                                            key={p.id}
                                            onClick={() => { setSelectedPatient(p); setPatients([]) }}
                                            className="w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 flex items-center gap-3 transition-colors"
                                        >
                                            <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                                                <User className="w-3.5 h-3.5 text-gray-500" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-gray-900 truncate">{p.full_name}</p>
                                                {p.patient_id && <p className="text-xs text-gray-400">ID: {p.patient_id}</p>}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <p className="text-sm text-gray-500">Select the care protocol for <span className="font-medium text-gray-700">{selectedPatient?.full_name}</span>.</p>

                            {clinicalDefs.length === 0 ? (
                                <div className="text-center py-8 text-gray-400">
                                    <Activity className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                    <p className="text-sm">No clinical templates found.</p>
                                    <p className="text-xs mt-1">Ask an admin to seed workflow templates.</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {clinicalDefs.map(d => (
                                        <button
                                            key={d.id}
                                            onClick={() => setSelectedDefId(d.id)}
                                            className={`w-full text-left px-4 py-3 rounded-xl border transition-all ${
                                                selectedDefId === d.id
                                                    ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                                                    : "border-gray-200 hover:border-blue-300 hover:bg-blue-50/30"
                                            }`}
                                        >
                                            <p className="text-sm font-medium text-gray-900">{d.name}</p>
                                            {d.description && <p className="text-xs text-gray-500 mt-0.5">{d.description}</p>}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex gap-2 p-5 border-t bg-gray-50/50">
                    <button onClick={onClose} className="flex-1 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">
                        Cancel
                    </button>
                    {isSingleStep ? (
                        // Single-step: patient only → directly start
                        <button
                            onClick={handleStart}
                            disabled={submitting || !selectedPatient}
                            className="flex-1 py-2 bg-blue-600 rounded-lg text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40 transition-colors"
                        >
                            {submitting ? "Starting…" : "Start"}
                        </button>
                    ) : step === "patient" ? (
                        <button
                            onClick={() => setStep("protocol")}
                            disabled={!selectedPatient}
                            className="flex-1 py-2 bg-blue-600 rounded-lg text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40 transition-colors flex items-center justify-center gap-1"
                        >
                            Next <ChevronRight className="w-4 h-4" />
                        </button>
                    ) : (
                        <button
                            onClick={handleStart}
                            disabled={submitting || !selectedDefId}
                            className="flex-1 py-2 bg-blue-600 rounded-lg text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40 transition-colors"
                        >
                            {submitting ? "Starting…" : "Start Pathway"}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
