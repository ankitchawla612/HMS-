import { Handle, Position, NodeProps } from "@xyflow/react"
import { User } from "lucide-react"

export function TaskHumanNode({ data, selected }: NodeProps) {
    const d = data as { name?: string; assigned_roles?: string[] }
    return (
        <div className={`min-w-[160px] bg-white border-2 rounded-xl shadow-sm p-3 transition-shadow ${selected ? "border-blue-500 shadow-blue-100 shadow-md" : "border-blue-300"}`}>
            <Handle type="target" position={Position.Top} className="w-3 h-3 bg-blue-500 border-2 border-white" />
            <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-blue-600" />
                </div>
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{d.name || "Task"}</p>
                    {d.assigned_roles && d.assigned_roles.length > 0 && (
                        <p className="text-xs text-blue-600 truncate">{d.assigned_roles.join(", ")}</p>
                    )}
                </div>
            </div>
            <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-blue-500 border-2 border-white" />
        </div>
    )
}
