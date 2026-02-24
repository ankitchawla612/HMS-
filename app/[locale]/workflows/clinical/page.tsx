"use client"

import { useState, useEffect } from "react"
import { GitBranch, Plus, Activity } from "lucide-react"
import { useWorkflow } from "@/components/workflows/WorkflowContext"
import { PatientPathwayBoard } from "@/components/workflows/clinical/PatientPathwayBoard"
import { StartPathwayModal } from "@/components/workflows/clinical/StartPathwayModal"
import { WorkflowCard } from "@/components/workflows/shared/WorkflowCard"
import Link from "next/link"

const OPD_COLUMNS = ["Registration", "Triage", "OPD Consult", "Lab / Imaging", "Pharmacy", "Discharge"]

export default function ClinicalPathwaysPage() {
    const { instances, loadInstances, loadDefinitions, definitions } = useWorkflow()
    const [isTriggerOpen, setIsTriggerOpen] = useState(false)
    const [view, setView] = useState<"board" | "list">("board")

    useEffect(() => {
        loadDefinitions("clinical")
        loadInstances()
    }, [loadDefinitions, loadInstances])

    const clinicalInstances = instances.filter(i => {
        const def = (i as unknown as Record<string, unknown>).workflow_definitions as Record<string, unknown>
        return def?.workflow_type === "clinical" && i.status === "in_progress"
    })

    const activeCount = clinicalInstances.length
    const completedToday = instances.filter(i => {
        if (i.status !== "completed") return false
        const completed = i.completed_at ? new Date(i.completed_at) : null
        return completed && completed.toDateString() === new Date().toDateString()
    }).length

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <GitBranch className="w-6 h-6 text-blue-600" />
                        Care Pathways
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Track patient progress through clinical workflows</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex border rounded-lg overflow-hidden">
                        <button
                            onClick={() => setView("board")}
                            className={`px-3 py-2 text-sm transition-colors ${view === "board" ? "bg-blue-50 text-blue-700" : "text-gray-500 hover:bg-gray-50"}`}
                        >
                            Board
                        </button>
                        <button
                            onClick={() => setView("list")}
                            className={`px-3 py-2 text-sm transition-colors ${view === "list" ? "bg-blue-50 text-blue-700" : "text-gray-500 hover:bg-gray-50"}`}
                        >
                            List
                        </button>
                    </div>
                    <button
                        onClick={() => setIsTriggerOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                        <Plus className="w-4 h-4" /> Start Pathway
                    </button>
                </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white border rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-blue-600">{activeCount}</p>
                    <p className="text-xs text-gray-500">Active Pathways</p>
                </div>
                <div className="bg-white border rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-green-600">{completedToday}</p>
                    <p className="text-xs text-gray-500">Completed Today</p>
                </div>
                <div className="bg-white border rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-gray-700">{definitions.filter(d => d.workflow_type === "clinical").length}</p>
                    <p className="text-xs text-gray-500">Templates</p>
                </div>
                <div className="bg-white border rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-amber-600">
                        {clinicalInstances.filter(i => {
                            const elapsed = Date.now() - new Date(i.triggered_at).getTime()
                            return elapsed > 8 * 3600000
                        }).length}
                    </p>
                    <p className="text-xs text-gray-500">Delayed (&gt;8h)</p>
                </div>
            </div>

            {/* Content */}
            {view === "board" ? (
                <div className="bg-white rounded-2xl border p-4 overflow-x-auto">
                    <PatientPathwayBoard
                        instances={clinicalInstances}
                        stepColumns={OPD_COLUMNS}
                    />
                </div>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {clinicalInstances.map(inst => (
                        <Link key={inst.id} href={`/workflows/clinical/${inst.id}`}>
                            <WorkflowCard instance={inst} />
                        </Link>
                    ))}
                    {clinicalInstances.length === 0 && (
                        <div className="col-span-3 text-center py-16 text-gray-400">
                            <Activity className="w-12 h-12 mx-auto mb-3 opacity-40" />
                            <p>No active pathways. Start one above.</p>
                        </div>
                    )}
                </div>
            )}

            {isTriggerOpen && (
                <StartPathwayModal
                    onClose={() => setIsTriggerOpen(false)}
                    onTriggered={() => loadInstances()}
                />
            )}
        </div>
    )
}
