import { Handle, Position, NodeProps } from "@xyflow/react"
import { Bell } from "lucide-react"

export function NotificationNode({ data, selected }: NodeProps) {
    const d = data as { name?: string; notification_template?: string; assigned_roles?: string[] }
    return (
        <div className={`min-w-[160px] bg-white border-2 rounded-xl shadow-sm p-3 transition-shadow ${selected ? "border-violet-500 shadow-violet-100 shadow-md" : "border-violet-300"}`}>
            <Handle type="target" position={Position.Top} className="w-3 h-3 bg-violet-500 border-2 border-white" />
            <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4 text-violet-600" />
                </div>
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{d.name || "Notify"}</p>
                    {d.assigned_roles && d.assigned_roles.length > 0 && (
                        <p className="text-xs text-violet-600 truncate">{d.assigned_roles.join(", ")}</p>
                    )}
                </div>
            </div>
            {d.notification_template && (
                <p className="text-xs text-gray-400 mt-1 truncate">{d.notification_template}</p>
            )}
            <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-violet-500 border-2 border-white" />
        </div>
    )
}
