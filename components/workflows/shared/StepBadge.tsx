import { cn } from "@/lib/utils"
import type { WorkflowStepStatus, WorkflowInstanceStatus } from "@/lib/types/workflow.types"

type Status = WorkflowStepStatus | WorkflowInstanceStatus

const config: Record<string, { label: string; className: string }> = {
    pending:     { label: "Pending",     className: "bg-gray-100 text-gray-600 border-gray-200" },
    in_progress: { label: "In Progress", className: "bg-blue-100 text-blue-700 border-blue-200" },
    completed:   { label: "Completed",   className: "bg-green-100 text-green-700 border-green-200" },
    rejected:    { label: "Rejected",    className: "bg-red-100 text-red-700 border-red-200" },
    cancelled:   { label: "Cancelled",   className: "bg-gray-100 text-gray-500 border-gray-200" },
    skipped:     { label: "Skipped",     className: "bg-yellow-100 text-yellow-700 border-yellow-200" },
}

export function StepBadge({ status, size = "sm" }: { status: Status; size?: "sm" | "md" }) {
    const { label, className } = config[status] ?? config.pending
    return (
        <span className={cn(
            "inline-flex items-center rounded-full border font-medium",
            size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm",
            className
        )}>
            {label}
        </span>
    )
}
