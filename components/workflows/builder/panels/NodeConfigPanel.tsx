"use client"

import { useState, useEffect } from "react"
import { X, Plus, Trash2 } from "lucide-react"
import type { Node } from "@xyflow/react"

const ROLES = ["DOCTOR", "NURSE", "PHARMACIST", "LAB_TECH", "RECEPTIONIST", "BILLING", "HOSPITAL_ADMIN", "RADIOLOGIST"]

interface NodeConfigPanelProps {
    node: Node | null
    onUpdate: (nodeId: string, data: Record<string, unknown>) => void
    onClose: () => void
}

export function NodeConfigPanel({ node, onUpdate, onClose }: NodeConfigPanelProps) {
    const [data, setData] = useState<Record<string, unknown>>({})

    useEffect(() => {
        if (node) setData({ ...(node.data as Record<string, unknown>) })
    }, [node?.id])

    if (!node) return null

    const update = (key: string, value: unknown) => {
        const next = { ...data, [key]: value }
        setData(next)
        onUpdate(node.id, next)
    }

    const roles = (data.assigned_roles as string[]) ?? []
    const isDecision = node.type === "decision"
    const isNotification = node.type === "notification"
    const isTask = node.type === "task_human"

    return (
        <div className="w-64 shrink-0 bg-white border-l flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-sm font-semibold text-gray-700 capitalize">{node.type?.replace("_", " ")} Config</h3>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto flex-1">
                {/* Name */}
                <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Name</label>
                    <input
                        type="text"
                        value={(data.name as string) ?? ""}
                        onChange={e => update("name", e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                {/* Description */}
                {(isTask || isDecision) && (
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                        <textarea
                            rows={2}
                            value={(data.description as string) ?? ""}
                            onChange={e => update("description", e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                )}

                {/* Assigned Roles (task + notification) */}
                {(isTask || isNotification) && (
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Assigned Roles</label>
                        <select
                            onChange={e => {
                                if (e.target.value && !roles.includes(e.target.value)) {
                                    update("assigned_roles", [...roles, e.target.value])
                                }
                                e.target.value = ""
                            }}
                            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-1"
                        >
                            <option value="">+ Add role...</option>
                            {ROLES.filter(r => !roles.includes(r)).map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                        <div className="flex flex-wrap gap-1">
                            {roles.map(r => (
                                <span key={r} className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs">
                                    {r}
                                    <button onClick={() => update("assigned_roles", roles.filter(x => x !== r))}>
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* SLA (task) */}
                {isTask && (
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">SLA (minutes, 0 = none)</label>
                        <input
                            type="number"
                            min={0}
                            value={(data.sla_minutes as number) ?? 0}
                            onChange={e => update("sla_minutes", parseInt(e.target.value) || 0)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                )}

                {/* Notification template */}
                {isNotification && (
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Message Template</label>
                        <textarea
                            rows={3}
                            value={(data.notification_template as string) ?? ""}
                            onChange={e => update("notification_template", e.target.value)}
                            placeholder="Action required: {{step_name}} for {{entity_label}}"
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                )}
            </div>
        </div>
    )
}
