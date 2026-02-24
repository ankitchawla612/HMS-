"use client"

import { useState, useEffect } from "react"
import { useWorkflow } from "@/components/workflows/WorkflowContext"
import { WorkflowCanvas } from "@/components/workflows/builder/WorkflowCanvas"
import { DefinitionListPanel } from "@/components/workflows/builder/DefinitionListPanel"
import type { Node, Edge } from "@xyflow/react"
import type { WorkflowDefinition } from "@/lib/types/workflow.types"
import { toast } from "sonner"

export default function BuilderEditPage({ params }: { params: Promise<{ definitionId: string }> }) {
    const { definitions, loadDefinitions } = useWorkflow()
    const [definition, setDefinition] = useState<WorkflowDefinition | null>(null)
    const [definitionId, setDefinitionId] = useState<string>("")

    useEffect(() => {
        params.then(({ definitionId: id }) => {
            setDefinitionId(id)
            loadDefinitions()
            fetch(`/api/workflows/definitions/${id}`)
                .then(r => r.json())
                .then(setDefinition)
        })
    }, [params, loadDefinitions])

    const handleSave = async (name: string, nodes: Node[], edges: Edge[], isDraft: boolean) => {
        const res = await fetch(`/api/workflows/definitions/${definitionId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, canvas_data: { nodes, edges }, is_active: !isDraft }),
        })
        if (res.ok) {
            await loadDefinitions()
            toast.success("Workflow saved")
        } else {
            toast.error("Save failed")
        }
    }

    if (!definition) {
        return (
            <div className="flex-1 flex items-center justify-center h-[calc(100vh-64px)]">
                <div className="w-8 h-8 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin" />
            </div>
        )
    }

    return (
        <div className="flex h-[calc(100vh-64px)]">
            <DefinitionListPanel
                definitions={definitions}
                activeId={definition.id}
                onNew={() => {}}
            />
            <div className="flex-1 flex flex-col min-w-0">
                <WorkflowCanvas
                    key={definition.id}
                    definitionId={definition.id}
                    initialName={definition.name}
                    initialNodes={(definition.canvas_data?.nodes as unknown as Node[]) ?? []}
                    initialEdges={(definition.canvas_data?.edges as unknown as Edge[]) ?? []}
                    initialIsDraft={!definition.is_active}
                    onSave={handleSave}
                />
            </div>
        </div>
    )
}
