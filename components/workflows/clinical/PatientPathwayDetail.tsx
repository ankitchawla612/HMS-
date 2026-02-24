"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Activity } from "lucide-react"
import Link from "next/link"
import { StepTimeline } from "../shared/StepTimeline"
import { StepBadge } from "../shared/StepBadge"
import { StepActionModal } from "../shared/StepActionModal"
import type { WorkflowInstance, WorkflowStepState } from "@/lib/types/workflow.types"

export function PatientPathwayDetail({ instanceId }: { instanceId: string }) {
    const [instance, setInstance] = useState<WorkflowInstance | null>(null)
    const [activeStep, setActiveStep] = useState<WorkflowStepState | null>(null)
    const [loading, setLoading] = useState(true)

    const load = () => {
        fetch(`/api/workflows/instances/${instanceId}`)
            .then(r => r.json())
            .then(data => { setInstance(data); setLoading(false) })
    }

    useEffect(() => { load() }, [instanceId])

    const def = instance?.workflow_definitions ?? instance?.definition
    const steps = instance?.step_states ?? []

    return (
        <div className="p-6 max-w-2xl mx-auto space-y-6">
            <Link href="/workflows/clinical" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
                <ArrowLeft className="w-4 h-4" /> Back to Pathways
            </Link>

            {loading ? (
                <div className="space-y-3">
                    {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
                </div>
            ) : instance ? (
                <>
                    <div className="bg-white border rounded-2xl p-5">
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <Activity className="w-5 h-5 text-blue-600" />
                                    <h2 className="text-xl font-bold text-gray-900">{instance.entity_label ?? instance.entity_id}</h2>
                                </div>
                                <p className="text-sm text-gray-500">{def?.name}</p>
                            </div>
                            <StepBadge status={instance.status} size="md" />
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-4 text-xs text-gray-500">
                            <div>
                                <span className="font-medium">Started:</span>{" "}
                                {new Date(instance.triggered_at).toLocaleString()}
                            </div>
                            <div>
                                <span className="font-medium">Current step:</span>{" "}
                                {steps.find(s => s.step_order === instance.current_step_order)?.step_name ?? "—"}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white border rounded-2xl p-5">
                        <h3 className="text-sm font-semibold text-gray-700 mb-4">Care Pathway Progress</h3>
                        <StepTimeline
                            steps={steps}
                            currentStepOrder={instance.current_step_order}
                            onStepAction={setActiveStep}
                            actionLabel="Advance Step"
                        />
                    </div>
                </>
            ) : (
                <p className="text-gray-500">Pathway not found.</p>
            )}

            {activeStep && instance && (
                <StepActionModal
                    step={activeStep}
                    instanceId={instance.id}
                    onClose={() => setActiveStep(null)}
                    onDone={() => { setActiveStep(null); load() }}
                />
            )}
        </div>
    )
}
