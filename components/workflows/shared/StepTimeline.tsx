import { Check, X, Clock, Circle, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { StepBadge } from "./StepBadge"
import type { WorkflowStepState } from "@/lib/types/workflow.types"

interface StepTimelineProps {
    steps: WorkflowStepState[]
    currentStepOrder: number
    onStepAction?: (step: WorkflowStepState) => void
    actionLabel?: string
}

function StepIcon({ status }: { status: WorkflowStepState["status"] }) {
    if (status === "completed") return <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center"><Check className="w-4 h-4 text-white" /></div>
    if (status === "rejected") return <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center"><X className="w-4 h-4 text-white" /></div>
    if (status === "in_progress") return <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center animate-pulse"><Clock className="w-4 h-4 text-white" /></div>
    if (status === "skipped") return <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center"><ChevronRight className="w-4 h-4 text-white" /></div>
    return <div className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center"><Circle className="w-3 h-3 text-gray-300" /></div>
}

export function StepTimeline({ steps, currentStepOrder, onStepAction, actionLabel = "Complete Step" }: StepTimelineProps) {
    const sorted = [...steps].sort((a, b) => a.step_order - b.step_order)

    return (
        <div className="relative">
            {sorted.map((step, idx) => (
                <div key={step.id} className="flex gap-4 pb-6 last:pb-0">
                    {/* Connector line */}
                    <div className="flex flex-col items-center">
                        <StepIcon status={step.status} />
                        {idx < sorted.length - 1 && (
                            <div className={cn(
                                "w-0.5 flex-1 mt-1",
                                step.status === "completed" ? "bg-green-300" : "bg-gray-200"
                            )} />
                        )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pb-2">
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                            <div>
                                <p className="font-medium text-sm text-gray-900">{step.step_name}</p>
                                {step.assigned_role && (
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        Assigned to: <span className="font-medium">{step.assigned_role}</span>
                                    </p>
                                )}
                            </div>
                            <StepBadge status={step.status} />
                        </div>

                        {step.started_at && (
                            <p className="text-xs text-gray-400 mt-1">
                                Started: {new Date(step.started_at).toLocaleString()}
                            </p>
                        )}
                        {step.completed_at && (
                            <p className="text-xs text-gray-400">
                                Completed: {new Date(step.completed_at).toLocaleString()}
                            </p>
                        )}
                        {step.notes && (
                            <p className="text-xs text-gray-600 mt-1 italic">{step.notes}</p>
                        )}
                        {step.decision_outcome && (
                            <p className="text-xs text-blue-600 mt-1">Decision: {step.decision_outcome}</p>
                        )}

                        {step.status === "in_progress" && onStepAction && (
                            <button
                                onClick={() => onStepAction(step)}
                                className="mt-2 text-xs px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                            >
                                {actionLabel}
                            </button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    )
}
