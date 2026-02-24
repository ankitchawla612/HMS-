"use client"

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/context/AuthContext"
import type {
    WorkflowDefinition,
    WorkflowInstance,
    WorkflowStepState,
    WorkflowNotification,
    InstanceFilters,
    StepOutcome,
    WorkflowType,
} from "@/lib/types/workflow.types"

interface WorkflowContextType {
    // Definitions
    definitions: WorkflowDefinition[]
    loadDefinitions: (type?: WorkflowType) => Promise<void>
    // Instances
    instances: WorkflowInstance[]
    loadInstances: (filters?: InstanceFilters) => Promise<void>
    triggerWorkflow: (definitionId: string, entityType: string, entityId: string, entityLabel: string, triggerData?: Record<string, unknown>) => Promise<WorkflowInstance | null>
    // Step actions
    advanceStep: (instanceId: string, stepStateId: string, outcome: StepOutcome) => Promise<boolean>
    rejectStep: (instanceId: string, stepStateId: string, reason: string) => Promise<boolean>
    // My Tasks
    myTasks: WorkflowStepState[]
    loadMyTasks: () => Promise<void>
    // Notifications
    notifications: WorkflowNotification[]
    unreadCount: number
    markNotificationRead: (id: string) => Promise<void>
    // Loading
    isLoading: boolean
}

const WorkflowContext = createContext<WorkflowContextType | null>(null)

export function WorkflowProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth()

    const [definitions, setDefinitions] = useState<WorkflowDefinition[]>([])
    const [instances, setInstances] = useState<WorkflowInstance[]>([])
    const [myTasks, setMyTasks] = useState<WorkflowStepState[]>([])
    const [notifications, setNotifications] = useState<WorkflowNotification[]>([])
    const [isLoading, setIsLoading] = useState(false)

    const unreadCount = notifications.filter(n => !n.is_read).length

    const loadDefinitions = useCallback(async (type?: WorkflowType) => {
        const url = type ? `/api/workflows/definitions?type=${type}` : "/api/workflows/definitions"
        const res = await fetch(url)
        if (res.ok) setDefinitions(await res.json())
    }, [])

    const loadInstances = useCallback(async (filters?: InstanceFilters) => {
        const params = new URLSearchParams()
        if (filters?.status) params.set("status", filters.status)
        if (filters?.workflow_type) params.set("workflow_type", filters.workflow_type)
        if (filters?.definition_id) params.set("definition_id", filters.definition_id)
        if (filters?.entity_type) params.set("entity_type", filters.entity_type)
        const res = await fetch(`/api/workflows/instances?${params}`)
        if (res.ok) setInstances(await res.json())
    }, [])

    const loadMyTasks = useCallback(async () => {
        const res = await fetch("/api/workflows/my-tasks")
        if (res.ok) setMyTasks(await res.json())
    }, [])

    const loadNotifications = useCallback(async () => {
        const res = await fetch("/api/workflows/notifications")
        if (res.ok) setNotifications(await res.json())
    }, [])

    const triggerWorkflow = useCallback(async (
        definitionId: string,
        entityType: string,
        entityId: string,
        entityLabel: string,
        triggerData: Record<string, unknown> = {}
    ): Promise<WorkflowInstance | null> => {
        const res = await fetch("/api/workflows/instances", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ definition_id: definitionId, entity_type: entityType, entity_id: entityId, entity_label: entityLabel, trigger_data: triggerData }),
        })
        if (!res.ok) return null
        const instance = await res.json()
        setInstances(prev => [instance, ...prev])
        return instance
    }, [])

    const advanceStep = useCallback(async (
        instanceId: string,
        stepStateId: string,
        outcome: StepOutcome
    ): Promise<boolean> => {
        const res = await fetch(`/api/workflows/instances/${instanceId}/advance`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ step_state_id: stepStateId, ...outcome }),
        })
        if (!res.ok) return false
        await loadMyTasks()
        await loadInstances()
        return true
    }, [loadMyTasks, loadInstances])

    const rejectStep = useCallback(async (
        instanceId: string,
        stepStateId: string,
        reason: string
    ): Promise<boolean> => {
        const res = await fetch(`/api/workflows/instances/${instanceId}/reject`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ step_state_id: stepStateId, reason }),
        })
        if (!res.ok) return false
        await loadMyTasks()
        await loadInstances()
        return true
    }, [loadMyTasks, loadInstances])

    const markNotificationRead = useCallback(async (id: string) => {
        await fetch("/api/workflows/notifications", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
        })
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
    }, [])

    // Initial load
    useEffect(() => {
        if (!user) return
        setIsLoading(true)
        Promise.all([loadDefinitions(), loadMyTasks(), loadNotifications()])
            .finally(() => setIsLoading(false))
    }, [user, loadDefinitions, loadMyTasks, loadNotifications])

    // Realtime subscription for notifications
    useEffect(() => {
        if (!user) return
        const channel = supabase
            .channel("workflow_notifications_realtime")
            .on("postgres_changes", {
                event: "INSERT",
                schema: "public",
                table: "workflow_notifications",
                filter: `recipient_user_id=eq.${user.id}`,
            }, (payload: { new: WorkflowNotification }) => {
                setNotifications(prev => [payload.new, ...prev])
                loadMyTasks()
            })
            .subscribe()

        return () => { supabase.removeChannel(channel) }
    }, [user, loadMyTasks])

    return (
        <WorkflowContext.Provider value={{
            definitions, loadDefinitions,
            instances, loadInstances,
            triggerWorkflow,
            advanceStep, rejectStep,
            myTasks, loadMyTasks,
            notifications, unreadCount, markNotificationRead,
            isLoading,
        }}>
            {children}
        </WorkflowContext.Provider>
    )
}

export function useWorkflow() {
    const ctx = useContext(WorkflowContext)
    if (!ctx) throw new Error("useWorkflow must be used within WorkflowProvider")
    return ctx
}
