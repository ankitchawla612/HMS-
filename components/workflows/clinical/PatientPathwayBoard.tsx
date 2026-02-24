"use client"

import { useState, useEffect } from "react"
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd"
import { ClinicalStepCard } from "./ClinicalStepCard"
import { StepActionModal } from "../shared/StepActionModal"
import type { WorkflowInstance, WorkflowStepState } from "@/lib/types/workflow.types"

interface PatientPathwayBoardProps {
    instances: WorkflowInstance[]
    stepColumns: string[]  // ordered step names forming columns
    onInstanceClick?: (instanceId: string) => void
}

interface StepCardData {
    stepState: WorkflowStepState
    instanceId: string
    entityLabel?: string
}

export function PatientPathwayBoard({ instances, stepColumns, onInstanceClick }: PatientPathwayBoardProps) {
    const [activeStep, setActiveStep] = useState<{ step: WorkflowStepState; instanceId: string } | null>(null)

    // Build column → cards map
    const columns: Record<string, StepCardData[]> = {}
    for (const col of stepColumns) columns[col] = []

    for (const inst of instances) {
        const currentSteps = inst.step_states?.filter(s => s.status === "in_progress") ?? []
        for (const step of currentSteps) {
            const col = stepColumns.find(c => c.toLowerCase() === step.step_name.toLowerCase()) ?? stepColumns[step.step_order] ?? stepColumns[0]
            if (col && columns[col]) {
                columns[col].push({ stepState: step, instanceId: inst.id, entityLabel: inst.entity_label })
            }
        }
    }

    const onDragEnd = async (result: DropResult) => {
        // Clinical pathway drag is informational only (advance via button)
        if (!result.destination || result.source.droppableId === result.destination.droppableId) return
    }

    return (
        <>
            <DragDropContext onDragEnd={onDragEnd}>
                <div className="flex gap-4 overflow-x-auto pb-4">
                    {stepColumns.map((colName) => (
                        <div key={colName} className="flex-none w-56">
                            <div className="flex items-center justify-between px-3 py-2 bg-blue-100 rounded-lg mb-3">
                                <span className="text-sm font-semibold text-blue-800">{colName}</span>
                                <span className="text-xs font-bold w-5 h-5 rounded-full bg-blue-200 flex items-center justify-center text-blue-800">
                                    {columns[colName]?.length ?? 0}
                                </span>
                            </div>
                            <Droppable droppableId={colName}>
                                {(provided, snapshot) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        className={`min-h-[300px] rounded-xl p-2 space-y-2 transition-colors ${snapshot.isDraggingOver ? "bg-blue-50 border-2 border-dashed border-blue-300" : "bg-gray-50"}`}
                                    >
                                        {columns[colName]?.map((card, idx) => (
                                            <Draggable key={card.stepState.id} draggableId={card.stepState.id} index={idx}>
                                                {(drag) => (
                                                    <div
                                                        ref={drag.innerRef}
                                                        {...drag.draggableProps}
                                                        {...drag.dragHandleProps}
                                                    >
                                                        <ClinicalStepCard
                                                            step={card.stepState}
                                                            entityLabel={card.entityLabel}
                                                            instanceId={card.instanceId}
                                                            onAction={(step, instId) => setActiveStep({ step, instanceId: instId })}
                                                        />
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}
                                        {(columns[colName]?.length ?? 0) === 0 && (
                                            <div className="text-center py-8 text-gray-300 text-xs">Empty</div>
                                        )}
                                    </div>
                                )}
                            </Droppable>
                        </div>
                    ))}
                </div>
            </DragDropContext>

            {activeStep && (
                <StepActionModal
                    step={activeStep.step}
                    instanceId={activeStep.instanceId}
                    onClose={() => setActiveStep(null)}
                />
            )}
        </>
    )
}
