import { Check, X, Clock, Circle, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { WorkflowStepState } from "@/lib/types/workflow.types"

interface MultiLevelChainProps {
    steps: WorkflowStepState[]
    compact?: boolean
}

function BubbleIcon({ status }: { status: WorkflowStepState["status"] }) {
    const base = "w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0"
    if (status === "completed") return <div className={cn(base, "bg-green-500")}><Check className="w-4 h-4" /></div>
    if (status === "rejected") return <div className={cn(base, "bg-red-500")}><X className="w-4 h-4" /></div>
    if (status === "in_progress") return <div className={cn(base, "bg-blue-500 animate-pulse")}><Clock className="w-4 h-4" /></div>
    return <div className={cn(base, "bg-gray-200 text-gray-400")}><Circle className="w-3 h-3" /></div>
}

export function MultiLevelChain({ steps, compact = false }: MultiLevelChainProps) {
    const sorted = [...steps].sort((a, b) => a.step_order - b.step_order)

    return (
        <div className="flex items-center gap-1 flex-wrap">
            {sorted.map((step, idx) => (
                <div key={step.id} className="flex items-center gap-1">
                    <div className="flex flex-col items-center gap-1">
                        <BubbleIcon status={step.status} />
                        {!compact && (
                            <span className={cn(
                                "text-xs text-center max-w-[80px] leading-tight",
                                step.status === "in_progress" ? "text-blue-600 font-medium" : "text-gray-500"
                            )}>
                                {step.step_name}
                            </span>
                        )}
                    </div>
                    {idx < sorted.length - 1 && (
                        <ChevronRight className={cn(
                            "w-4 h-4 shrink-0 -mt-4",
                            step.status === "completed" ? "text-green-400" : "text-gray-300"
                        )} />
                    )}
                </div>
            ))}
        </div>
    )
}
