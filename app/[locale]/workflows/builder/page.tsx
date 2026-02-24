"use client"

import { useState, useEffect } from "react"
import { Layers } from "lucide-react"
import { useWorkflow } from "@/components/workflows/WorkflowContext"
import { DefinitionListPanel } from "@/components/workflows/builder/DefinitionListPanel"
import { WorkflowCanvas } from "@/components/workflows/builder/WorkflowCanvas"
import type { Node, Edge } from "@xyflow/react"
import type { WorkflowDefinition } from "@/lib/types/workflow.types"
import { toast } from "sonner"

const DEFAULT_NODES: Node[] = [
    { id: "start", type: "start", position: { x: 200, y: 50 }, data: { name: "Start" } },
    { id: "end", type: "end", position: { x: 200, y: 350 }, data: { name: "End" } },
]
const DEFAULT_EDGES: Edge[] = []

export default function WorkflowBuilderPage() {
    const { definitions, loadDefinitions } = useWorkflow()
    const [activeDefinition, setActiveDefinition] = useState<WorkflowDefinition | null>(null)

    useEffect(() => { loadDefinitions() }, [loadDefinitions])

    const handleNew = async () => {
        const res = await fetch("/api/workflows/definitions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "New Workflow",
                workflow_type: "custom",
                canvas_data: { nodes: DEFAULT_NODES, edges: DEFAULT_EDGES },
                is_active: false,
            }),
        })
        if (res.ok) {
            const def = await res.json()
            await loadDefinitions()
            setActiveDefinition(def)
            toast.success("New workflow created")
        }
    }

    const handleSave = async (name: string, nodes: Node[], edges: Edge[], isDraft: boolean) => {
        if (!activeDefinition) return
        const res = await fetch(`/api/workflows/definitions/${activeDefinition.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name,
                canvas_data: { nodes, edges },
                is_active: !isDraft,
            }),
        })
        if (res.ok) {
            await loadDefinitions()
            toast.success("Workflow saved")
        } else {
            toast.error("Save failed")
        }
    }

    return (
        <div className="flex h-[calc(100vh-64px)]">
            {/* Left: definition list */}
            <DefinitionListPanel
                definitions={definitions}
                activeId={activeDefinition?.id}
                onNew={handleNew}
            />

            {/* Right: canvas or empty state */}
            {activeDefinition ? (
                <div className="flex-1 flex flex-col min-w-0">
                    <WorkflowCanvas
                        key={activeDefinition.id}
                        definitionId={activeDefinition.id}
                        initialName={activeDefinition.name}
                        initialNodes={(activeDefinition.canvas_data?.nodes as unknown as Node[]) ?? DEFAULT_NODES}
                        initialEdges={(activeDefinition.canvas_data?.edges as unknown as Edge[]) ?? DEFAULT_EDGES}
                        initialIsDraft={!activeDefinition.is_active}
                        onSave={handleSave}
                    />
                </div>
            ) : (
                <div className="flex-1 flex items-center justify-center bg-gray-50">
                    <div className="text-center text-gray-400">
                        <Layers className="w-16 h-16 mx-auto mb-4 opacity-30" />
                        <h3 className="text-lg font-semibold text-gray-600">Workflow Builder</h3>
                        <p className="text-sm mt-2">Select a workflow from the left panel or click + to create a new one.</p>
                    </div>
                </div>
            )}
        </div>
    )
}
