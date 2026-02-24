"use client"

import dynamic from "next/dynamic"
import { ReactFlowProvider } from "@xyflow/react"
import type { Node, Edge } from "@xyflow/react"

// Disable SSR for the ReactFlow canvas (uses DOM ResizeObserver)
const ReactFlowCanvas = dynamic(
    () => import("./ReactFlowCanvas").then(m => m.ReactFlowCanvas),
    {
        ssr: false,
        loading: () => (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
                <div className="text-center text-gray-400">
                    <div className="w-8 h-8 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-sm">Loading canvas...</p>
                </div>
            </div>
        ),
    }
)

interface WorkflowCanvasProps {
    definitionId: string
    initialName: string
    initialNodes: Node[]
    initialEdges: Edge[]
    initialIsDraft: boolean
    onSave: (name: string, nodes: Node[], edges: Edge[], isDraft: boolean) => Promise<void>
}

export function WorkflowCanvas(props: WorkflowCanvasProps) {
    return (
        <ReactFlowProvider>
            <ReactFlowCanvas {...props} />
        </ReactFlowProvider>
    )
}
