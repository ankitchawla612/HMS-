"use client"

import { useCallback, useRef, useState } from "react"
import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    addEdge,
    useNodesState,
    useEdgesState,
    useReactFlow,
    Connection,
    BackgroundVariant,
    type Node,
    type Edge,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { StartNode } from "./nodes/StartNode"
import { EndNode } from "./nodes/EndNode"
import { TaskHumanNode } from "./nodes/TaskHumanNode"
import { DecisionNode } from "./nodes/DecisionNode"
import { NotificationNode } from "./nodes/NotificationNode"
import { NodeConfigPanel } from "./panels/NodeConfigPanel"
import { NodePalette } from "./NodePalette"
import { CanvasToolbar } from "./CanvasToolbar"

const NODE_TYPES = {
    start: StartNode,
    end: EndNode,
    task_human: TaskHumanNode,
    decision: DecisionNode,
    notification: NotificationNode,
}

interface ReactFlowCanvasProps {
    definitionId: string
    initialName: string
    initialNodes: Node[]
    initialEdges: Edge[]
    initialIsDraft: boolean
    onSave: (name: string, nodes: Node[], edges: Edge[], isDraft: boolean) => Promise<void>
}

let nodeIdCounter = 0
function getId() { return `node_${Date.now()}_${nodeIdCounter++}` }

export function ReactFlowCanvas({ definitionId, initialName, initialNodes, initialEdges, initialIsDraft, onSave }: ReactFlowCanvasProps) {
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
    const [selectedNode, setSelectedNode] = useState<Node | null>(null)
    const [name, setName] = useState(initialName)
    const [isDraft, setIsDraft] = useState(initialIsDraft)
    const [isSaving, setIsSaving] = useState(false)
    const reactFlowWrapper = useRef<HTMLDivElement>(null)
    const { fitView, screenToFlowPosition } = useReactFlow()

    const onConnect = useCallback((connection: Connection) => {
        setEdges(eds => addEdge({ ...connection, type: "smoothstep", animated: true }, eds))
    }, [setEdges])

    const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
        setSelectedNode(node)
    }, [])

    const onPaneClick = useCallback(() => {
        setSelectedNode(null)
    }, [])

    const onDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = "move"
    }, [])

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        const type = e.dataTransfer.getData("application/workflow-node-type")
        const defaultData = JSON.parse(e.dataTransfer.getData("application/workflow-node-data") || "{}")
        if (!type) return

        const position = screenToFlowPosition({ x: e.clientX, y: e.clientY })
        const newNode: Node = {
            id: getId(),
            type,
            position,
            data: defaultData,
        }
        setNodes(nds => [...nds, newNode])
    }, [screenToFlowPosition, setNodes])

    const onPaletteDragStart = useCallback((e: React.DragEvent, nodeType: string, defaultData: Record<string, unknown>) => {
        e.dataTransfer.setData("application/workflow-node-type", nodeType)
        e.dataTransfer.setData("application/workflow-node-data", JSON.stringify(defaultData))
        e.dataTransfer.effectAllowed = "move"
    }, [])

    const updateNodeData = useCallback((nodeId: string, data: Record<string, unknown>) => {
        setNodes(nds => nds.map(n => n.id === nodeId ? { ...n, data } : n))
        setSelectedNode(prev => prev?.id === nodeId ? { ...prev, data } : prev)
    }, [setNodes])

    const handleSave = async () => {
        setIsSaving(true)
        await onSave(name, nodes, edges, isDraft)
        setIsSaving(false)
    }

    return (
        <div className="flex flex-col h-full">
            <CanvasToolbar
                name={name}
                onNameChange={setName}
                onSave={handleSave}
                onFitView={() => fitView({ padding: 0.2 })}
                isSaving={isSaving}
                isDraft={isDraft}
                onToggleDraft={() => setIsDraft(d => !d)}
            />
            <div className="flex flex-1 min-h-0">
                <NodePalette onDragStart={onPaletteDragStart} />

                <div ref={reactFlowWrapper} className="flex-1" onDrop={onDrop} onDragOver={onDragOver}>
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onNodeClick={onNodeClick}
                        onPaneClick={onPaneClick}
                        nodeTypes={NODE_TYPES}
                        fitView
                        defaultEdgeOptions={{ type: "smoothstep", animated: true }}
                    >
                        <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#e5e7eb" />
                        <Controls />
                        <MiniMap
                            nodeColor={(n) => {
                                const colors: Record<string, string> = { start: "#22c55e", end: "#ef4444", task_human: "#3b82f6", decision: "#f59e0b", notification: "#8b5cf6" }
                                return colors[n.type ?? ""] ?? "#9ca3af"
                            }}
                            maskColor="rgba(0,0,0,0.05)"
                        />
                    </ReactFlow>
                </div>

                {selectedNode && (
                    <NodeConfigPanel
                        node={selectedNode}
                        onUpdate={updateNodeData}
                        onClose={() => setSelectedNode(null)}
                    />
                )}
            </div>
        </div>
    )
}
