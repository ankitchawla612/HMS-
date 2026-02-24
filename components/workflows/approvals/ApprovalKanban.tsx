"use client"

import { useState } from "react"
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd"
import { Clock, User } from "lucide-react"
import { StepBadge } from "../shared/StepBadge"
import { MultiLevelChain } from "./MultiLevelChain"
import type { WorkflowInstance, WorkflowInstanceStatus } from "@/lib/types/workflow.types"

interface ApprovalKanbanProps {
    instances: (WorkflowInstance & { workflow_definitions?: { name: string; workflow_type: string }; workflow_step_states?: WorkflowInstance["step_states"] })[]
    onCardClick: (instance: WorkflowInstance) => void
}

const COLUMNS: { id: WorkflowInstanceStatus; label: string; color: string; headerColor: string }[] = [
    { id: "pending",     label: "Pending",      color: "bg-gray-50",   headerColor: "bg-gray-200 text-gray-700" },
    { id: "in_progress", label: "Under Review",  color: "bg-amber-50",  headerColor: "bg-amber-200 text-amber-800" },
    { id: "completed",   label: "Approved",      color: "bg-green-50",  headerColor: "bg-green-200 text-green-800" },
    { id: "rejected",    label: "Rejected",      color: "bg-red-50",    headerColor: "bg-red-200 text-red-800" },
]

export function ApprovalKanban({ instances, onCardClick }: ApprovalKanbanProps) {
    const [localInstances, setLocalInstances] = useState(instances)

    const byStatus = (status: WorkflowInstanceStatus) =>
        localInstances.filter(i => i.status === status)

    const onDragEnd = async (result: DropResult) => {
        if (!result.destination) return
        const newStatus = result.destination.droppableId as WorkflowInstanceStatus
        const instanceId = result.draggableId

        setLocalInstances(prev =>
            prev.map(i => i.id === instanceId ? { ...i, status: newStatus } : i)
        )

        await fetch(`/api/workflows/instances/${instanceId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus }),
        })
    }

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 h-full">
                {COLUMNS.map(col => (
                    <div key={col.id} className="flex flex-col">
                        <div className={`flex items-center justify-between px-3 py-2 rounded-lg mb-3 ${col.headerColor}`}>
                            <span className="text-sm font-semibold">{col.label}</span>
                            <span className="text-xs font-bold w-5 h-5 rounded-full bg-white/60 flex items-center justify-center">
                                {byStatus(col.id).length}
                            </span>
                        </div>

                        <Droppable droppableId={col.id}>
                            {(provided, snapshot) => (
                                <div
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className={`flex-1 rounded-xl p-2 space-y-2 min-h-[200px] transition-colors ${snapshot.isDraggingOver ? "bg-blue-50 border-2 border-dashed border-blue-300" : col.color}`}
                                >
                                    {byStatus(col.id).map((instance, idx) => {
                                        const def = instance.workflow_definitions ?? instance.definition
                                        const steps = instance.workflow_step_states ?? instance.step_states ?? []
                                        const daysWaiting = Math.floor((Date.now() - new Date(instance.triggered_at).getTime()) / 86400000)

                                        return (
                                            <Draggable key={instance.id} draggableId={instance.id} index={idx}>
                                                {(drag) => (
                                                    <div
                                                        ref={drag.innerRef}
                                                        {...drag.draggableProps}
                                                        {...drag.dragHandleProps}
                                                        onClick={() => onCardClick(instance)}
                                                        className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                                                    >
                                                        <p className="text-xs font-medium text-blue-600">{def?.name}</p>
                                                        <p className="text-sm font-semibold text-gray-900 mt-0.5 truncate">{instance.entity_label ?? instance.entity_id}</p>

                                                        {steps.length > 0 && (
                                                            <div className="mt-2">
                                                                <MultiLevelChain steps={steps} compact />
                                                            </div>
                                                        )}

                                                        <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                                                            <Clock className="w-3 h-3" />
                                                            <span>{daysWaiting === 0 ? "Today" : `${daysWaiting}d ago`}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </Draggable>
                                        )
                                    })}
                                    {provided.placeholder}

                                    {byStatus(col.id).length === 0 && (
                                        <div className="text-center py-8 text-gray-300">
                                            <User className="w-6 h-6 mx-auto mb-1" />
                                            <p className="text-xs">No items</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </Droppable>
                    </div>
                ))}
            </div>
        </DragDropContext>
    )
}
