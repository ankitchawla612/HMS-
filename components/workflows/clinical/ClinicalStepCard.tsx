import { Clock, User, AlertCircle } from "lucide-react"
import { StepBadge } from "../shared/StepBadge"
import type { WorkflowStepState } from "@/lib/types/workflow.types"

interface ClinicalStepCardProps {
    step: WorkflowStepState
    entityLabel?: string
    instanceId: string
    onAction?: (step: WorkflowStepState, instanceId: string) => void
}

export function ClinicalStepCard({ step, entityLabel, instanceId, onAction }: ClinicalStepCardProps) {
    const startedAt = step.started_at ? new Date(step.started_at) : null
    const elapsedHours = startedAt ? Math.floor((Date.now() - startedAt.getTime()) / 3600000) : 0
    const isOverdue = elapsedHours > 4

    return (
        <div className={`bg-white border rounded-xl p-3 shadow-sm ${isOverdue ? "border-amber-300" : "border-gray-200"}`}>
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                    {entityLabel && (
                        <p className="text-xs font-semibold text-blue-600 truncate">{entityLabel}</p>
                    )}
                    <p className="text-sm font-medium text-gray-800 truncate">{step.step_name}</p>
                </div>
                <StepBadge status={step.status} />
            </div>

            <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                {step.assigned_role && (
                    <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {step.assigned_role}
                    </span>
                )}
                {startedAt && (
                    <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {elapsedHours}h
                    </span>
                )}
                {isOverdue && (
                    <span className="flex items-center gap-1 text-amber-600 ml-auto">
                        <AlertCircle className="w-3 h-3" /> Delayed
                    </span>
                )}
            </div>

            {step.status === "in_progress" && onAction && (
                <button
                    onClick={() => onAction(step, instanceId)}
                    className="mt-2 w-full py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors"
                >
                    Complete Step
                </button>
            )}
        </div>
    )
}
