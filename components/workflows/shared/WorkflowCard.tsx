import Link from "next/link"
import { Clock, User, ArrowRight } from "lucide-react"
import { StepBadge } from "./StepBadge"
import type { WorkflowInstance } from "@/lib/types/workflow.types"

interface WorkflowCardProps {
    instance: WorkflowInstance & { workflow_definitions?: { name: string; workflow_type: string } }
    href?: string
}

export function WorkflowCard({ instance, href }: WorkflowCardProps) {
    const def = instance.workflow_definitions ?? instance.definition
    const typeColors: Record<string, string> = {
        clinical: "text-blue-600 bg-blue-50",
        admin: "text-purple-600 bg-purple-50",
        custom: "text-gray-600 bg-gray-50",
    }
    const typeColor = typeColors[def?.workflow_type ?? "custom"] ?? typeColors.custom

    const card = (
        <div className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow cursor-pointer group">
            <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeColor}`}>
                            {def?.workflow_type ?? "workflow"}
                        </span>
                    </div>
                    <p className="font-semibold text-sm text-gray-900 truncate">{def?.name ?? "Workflow"}</p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{instance.entity_label ?? instance.entity_id}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                    <StepBadge status={instance.status} />
                    {href && <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 mt-1" />}
                </div>
            </div>

            <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(instance.triggered_at).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    Step {instance.current_step_order + 1}
                </span>
            </div>
        </div>
    )

    if (href) return <Link href={href}>{card}</Link>
    return card
}
