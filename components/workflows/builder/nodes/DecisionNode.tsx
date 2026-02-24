import { Handle, Position, NodeProps } from "@xyflow/react"
import { GitBranch } from "lucide-react"

export function DecisionNode({ data, selected }: NodeProps) {
    const d = data as { name?: string }
    return (
        <div className="relative flex items-center justify-center" style={{ width: 120, height: 80 }}>
            {/* Diamond shape via CSS */}
            <div
                className={`absolute inset-0 rounded-sm border-2 transition-all ${selected ? "border-amber-500 shadow-amber-100 shadow-md" : "border-amber-400"}`}
                style={{ transform: "rotate(45deg)", background: "white", margin: "10px" }}
            />
            <div className="relative z-10 text-center px-2">
                <GitBranch className="w-4 h-4 text-amber-600 mx-auto" />
                <p className="text-xs font-semibold text-gray-800 mt-0.5 max-w-[80px] break-words">{d.name || "Decision"}</p>
            </div>
            <Handle type="target" position={Position.Top} style={{ top: 0 }} className="w-3 h-3 bg-amber-500 border-2 border-white" />
            <Handle type="source" id="yes" position={Position.Right} style={{ right: 0 }} className="w-3 h-3 bg-green-500 border-2 border-white" />
            <Handle type="source" id="no" position={Position.Bottom} style={{ bottom: 0 }} className="w-3 h-3 bg-red-500 border-2 border-white" />
        </div>
    )
}
