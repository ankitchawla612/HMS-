"use client"

import { use, useState, useEffect, useCallback } from "react"
import { ArrowLeft, CheckSquare, Clock } from "lucide-react"
import Link from "next/link"
import { StepBadge } from "@/components/workflows/shared/StepBadge"
import { StepTimeline } from "@/components/workflows/shared/StepTimeline"
import { StepActionModal } from "@/components/workflows/shared/StepActionModal"
import { MultiLevelChain } from "@/components/workflows/approvals/MultiLevelChain"
import type { WorkflowInstance, WorkflowStepState } from "@/lib/types/workflow.types"

export default function ApprovalDetailPage({ params }: { params: Promise<{ instanceId: string }> }) {
    const { instanceId } = use(params)
    const [instance, setInstance] = useState<WorkflowInstance | null>(null)
    const [activeStep, setActiveStep] = useState<WorkflowStepState | null>(null)
    const [loading, setLoading] = useState(true)

    const load = useCallback(() => {
        fetch(`/api/workflows/instances/${instanceId}`)
            .then(r => r.json())
            .then(data => { setInstance(data); setLoading(false) })
    }, [instanceId])

    useEffect(() => { load() }, [load])

    const def = instance?.workflow_definitions ?? instance?.definition
    const steps = instance?.step_states ?? []

    return (
        <div className="p-6 max-w-3xl mx-auto space-y-6">
            <Link href="/workflows/approvals" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Approvals
            </Link>

            {loading ? (
                <div className="space-y-3">
                    {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
                </div>
            ) : instance ? (
                <>
                    {/* Header card */}
                    <div className="bg-white border rounded-2xl p-5">
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <CheckSquare className="w-5 h-5 text-purple-600" />
                                    <h2 className="text-xl font-bold text-gray-900">{instance.entity_label ?? instance.entity_id}</h2>
                                </div>
                                <p className="text-sm text-gray-500">{def?.name ?? "Approval Workflow"}</p>
                            </div>
                            <StepBadge status={instance.status} size="md" />
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-4 text-xs text-gray-500">
                            <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span><span className="font-medium">Submitted:</span> {new Date(instance.triggered_at).toLocaleString()}</span>
                            </div>
                            <div>
                                <span className="font-medium">Current step:</span>{" "}
                                {steps.find(s => s.step_order === instance.current_step_order)?.step_name ?? "—"}
                            </div>
                        </div>
                    </div>

                    {/* Approval chain visualization */}
                    {steps.length > 0 && (
                        <div className="bg-white border rounded-2xl p-5">
                            <h3 className="text-sm font-semibold text-gray-700 mb-4">Approval Chain</h3>
                            <MultiLevelChain steps={steps} />
                        </div>
                    )}

                    {/* Step timeline */}
                    <div className="bg-white border rounded-2xl p-5">
                        <h3 className="text-sm font-semibold text-gray-700 mb-4">Step History</h3>
                        <StepTimeline
                            steps={steps}
                            currentStepOrder={instance.current_step_order}
                            onStepAction={setActiveStep}
                        />
                    </div>

                    {/* Request data */}
                    {instance.trigger_data && Object.keys(instance.trigger_data).length > 0 && (
                        <div className="bg-white border rounded-2xl p-5">
                            <h3 className="text-sm font-semibold text-gray-700 mb-3">Request Details</h3>
                            <div className="divide-y">
                                {Object.entries(instance.trigger_data).map(([k, v]) => (
                                    <div key={k} className="flex justify-between py-2 text-sm">
                                        <span className="text-gray-500 capitalize">{k.replace(/_/g, " ")}</span>
                                        <span className="font-medium text-gray-900 text-right max-w-xs">{String(v)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            ) : (
                <div className="text-center py-16 text-gray-400">
                    <CheckSquare className="w-12 h-12 mx-auto mb-3 opacity-40" />
                    <p>Workflow not found.</p>
                    <Link href="/workflows/approvals" className="mt-3 text-sm text-purple-600 hover:text-purple-800 inline-block">
                        Back to Approvals
                    </Link>
                </div>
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
