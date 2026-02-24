"use client"

import { useState, useEffect } from "react"
import { ListTodo, Clock, AlertTriangle, CheckCircle, Zap } from "lucide-react"
import { useWorkflow } from "@/components/workflows/WorkflowContext"
import { StepBadge } from "@/components/workflows/shared/StepBadge"
import { StepActionModal } from "@/components/workflows/shared/StepActionModal"
import type { WorkflowStepState } from "@/lib/types/workflow.types"

export default function MyTasksPage() {
    const { myTasks, loadMyTasks, isLoading } = useWorkflow()
    const [activeTask, setActiveTask] = useState<WorkflowStepState | null>(null)
    const [activeInstanceId, setActiveInstanceId] = useState<string | null>(null)

    useEffect(() => { loadMyTasks() }, [loadMyTasks])

    const overdueCount = myTasks.filter(t => {
        if (!t.started_at) return false
        const elapsed = Date.now() - new Date(t.started_at).getTime()
        return elapsed > 24 * 60 * 60 * 1000
    }).length

    const handleAction = (task: WorkflowStepState) => {
        const instance = (task as unknown as Record<string, unknown>).workflow_instances as Record<string, unknown>
        setActiveInstanceId(instance?.id as string ?? null)
        setActiveTask(task)
    }

    return (
        <div className="p-6 space-y-6 max-w-3xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <ListTodo className="w-6 h-6 text-blue-600" />
                    My Tasks
                </h1>
                <p className="text-sm text-gray-500 mt-1">Workflow steps assigned to you or your role</p>
            </div>

            {/* KPI strip */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white border rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Zap className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-gray-900">{myTasks.length}</p>
                        <p className="text-xs text-gray-500">Active Tasks</p>
                    </div>
                </div>
                <div className="bg-white border rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-gray-900">{overdueCount}</p>
                        <p className="text-xs text-gray-500">Overdue</p>
                    </div>
                </div>
                <div className="bg-white border rounded-xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-gray-900">{myTasks.filter(t => t.status === "completed").length}</p>
                        <p className="text-xs text-gray-500">Completed</p>
                    </div>
                </div>
            </div>

            {/* Task list */}
            <div className="space-y-3">
                {isLoading ? (
                    [...Array(3)].map((_, i) => (
                        <div key={i} className="bg-white border rounded-xl p-4 animate-pulse">
                            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
                            <div className="h-3 bg-gray-100 rounded w-1/3" />
                        </div>
                    ))
                ) : myTasks.length === 0 ? (
                    <div className="text-center py-16 text-gray-400">
                        <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-40" />
                        <p className="font-medium">All caught up!</p>
                        <p className="text-sm mt-1">No workflow tasks assigned to you right now.</p>
                    </div>
                ) : (
                    myTasks.map(task => {
                        const instance = (task as unknown as Record<string, unknown>).workflow_instances as Record<string, unknown>
                        const defName = (instance?.workflow_definitions as Record<string, unknown>)?.name as string
                        const entityLabel = instance?.entity_label as string

                        const startedAt = task.started_at ? new Date(task.started_at) : null
                        const elapsed = startedAt ? Math.floor((Date.now() - startedAt.getTime()) / 3600000) : 0
                        const isOverdue = elapsed > 24

                        return (
                            <div key={task.id} className={`bg-white border rounded-xl p-4 ${isOverdue ? "border-red-200" : "border-gray-200"}`}>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-sm text-gray-900">{task.step_name}</p>
                                        <p className="text-xs text-gray-500 mt-0.5">{defName} · {entityLabel}</p>
                                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {elapsed}h ago
                                            </span>
                                            {task.assigned_role && (
                                                <span className="px-2 py-0.5 bg-gray-100 rounded-full">{task.assigned_role}</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <StepBadge status={task.status} />
                                        {isOverdue && (
                                            <span className="text-xs text-red-600 font-medium flex items-center gap-1">
                                                <AlertTriangle className="w-3 h-3" /> Overdue
                                            </span>
                                        )}
                                    </div>
                                </div>
                                {task.status === "in_progress" && (
                                    <button
                                        onClick={() => handleAction(task)}
                                        className="mt-3 w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                                    >
                                        Take Action
                                    </button>
                                )}
                            </div>
                        )
                    })
                )}
            </div>

            {/* Action Modal */}
            {activeTask && activeInstanceId && (
                <StepActionModal
                    step={activeTask}
                    instanceId={activeInstanceId}
                    onClose={() => { setActiveTask(null); setActiveInstanceId(null) }}
                    onDone={() => loadMyTasks()}
                />
            )}
        </div>
    )
}
