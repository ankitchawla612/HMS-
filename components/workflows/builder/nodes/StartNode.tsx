import { Handle, Position, NodeProps } from "@xyflow/react"

export function StartNode({ data, selected }: NodeProps) {
    return (
        <div className={`w-16 h-16 rounded-full bg-green-500 border-4 flex items-center justify-center shadow-md transition-shadow ${selected ? "border-green-700 shadow-green-200 shadow-lg" : "border-green-400"}`}>
            <span className="text-white text-xs font-bold">START</span>
            <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-green-600 border-2 border-white" />
        </div>
    )
}
