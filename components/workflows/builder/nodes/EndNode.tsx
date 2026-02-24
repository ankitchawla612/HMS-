import { Handle, Position, NodeProps } from "@xyflow/react"

export function EndNode({ data, selected }: NodeProps) {
    return (
        <div className={`w-16 h-16 rounded-full bg-red-500 border-4 flex items-center justify-center shadow-md transition-shadow ${selected ? "border-red-700 shadow-red-200 shadow-lg" : "border-red-400"}`}>
            <span className="text-white text-xs font-bold">END</span>
            <Handle type="target" position={Position.Top} className="w-3 h-3 bg-red-600 border-2 border-white" />
        </div>
    )
}
