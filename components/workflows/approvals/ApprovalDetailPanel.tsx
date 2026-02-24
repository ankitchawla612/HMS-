"use client"

import { useState, useEffect } from "react"
import { X, Clock, User } from "lucide-react"
import { StepBadge } from "../shared/StepBadge"
import { StepTimeline } from "../shared/StepTimeline"
import { StepActionModal } from "../shared/StepActionModal"
import { MultiLevelChain } from "./MultiLevelChain"
import type { WorkflowInstance, WorkflowStepState } from "@/lib/types/workflow.types"

interface ApprovalDetailPanelProps {
    instanceId: string
    onClose: () => void
    onUpdated?: () => void
}

export function ApprovalDetailPanel({ instanceId, onClose, onUpdated }: ApprovalDetailPanelProps) {
    const [instance, setInstance] = useState<WorkflowInstance | null>(null)
    const [activeStep, setActiveStep] = useState<WorkflowStepState | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetch(`/api/workflows/instances/${instanceId}`)
            .then(r => r.json())
            .then(data => { setInstance(data); setLoading(false) })
    }, [instanceId])

    const def = instance?.workflow_definitions ?? instance?.definition
    const steps = instance?.step_states ?? []

    return (
        <div className="fixed inset-y-0 right-0 z-40 w-full max-w-md bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-5 border-b">
                <div>
                    <h3 className="font-semibold text-gray-900">{def?.name ?? "Workflow Detail"}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{instance?.entity_label ?? instance?.entity_id}</p>
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
                {loading ? (
                    <div className="space-y-3">
                        {[...Array(4)].map((_, i) => <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />)}
                    </div>
                ) : instance ? (
                    <>
                        {/* Status + meta */}
                        <div className="flex items-center justify-between">
                            <StepBadge status={instance.status} size="md" />
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                <Clock className="w-3 h-3" />
                                {new Date(instance.triggered_at).toLocaleString()}
                            </div>
                        </div>

                        {/* Approval chain visualization */}
                        {steps.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Approval Chain</p>
                                <MultiLevelChain steps={steps} />
                            </div>
                        )}

                        {/* Step by step detail */}
                        <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Step History</p>
                            <StepTimeline
                                steps={steps}
                                currentStepOrder={instance.current_step_order}
                                onStepAction={setActiveStep}
                            />
                        </div>

                        {/* Trigger data */}
                        {instance.trigger_data && Object.keys(instance.trigger_data).length > 0 && (
                            <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Request Data</p>
                                <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600 space-y-1">
                                    {Object.entries(instance.trigger_data).map(([k, v]) => (
                                        <div key={k} className="flex gap-2">
                                            <span className="font-medium capitalize">{k.replace(/_/g, " ")}:</span>
                                            <span>{String(v)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    <p className="text-gray-500 text-sm">Instance not found</p>
                )}
            </div>

            {/* Step action modal */}
            {activeStep && instance && (
                <StepActionModal
                    step={activeStep}
                    instanceId={instance.id}
                    onClose={() => setActiveStep(null)}
                    onDone={() => {
                        setActiveStep(null)
                        onUpdated?.()
                        fetch(`/api/workflows/instances/${instanceId}`)
                            .then(r => r.json())
                            .then(setInstance)
                    }}
                />
            )}
        </div>
    )
}
