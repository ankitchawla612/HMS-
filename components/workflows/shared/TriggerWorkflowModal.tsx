"use client"

import { useState } from "react"
import { X, Zap } from "lucide-react"
import { useWorkflow } from "../WorkflowContext"
import type { WorkflowDefinition, WorkflowType } from "@/lib/types/workflow.types"

interface TriggerWorkflowModalProps {
    preselectedDefinition?: WorkflowDefinition
    preselectedEntityId?: string
    preselectedEntityLabel?: string
    preselectedEntityType?: string
    filterType?: WorkflowType
    onClose: () => void
    onTriggered?: (instanceId: string) => void
}

export function TriggerWorkflowModal({
    preselectedDefinition,
    preselectedEntityId = "",
    preselectedEntityLabel = "",
    preselectedEntityType = "patient",
    filterType,
    onClose,
    onTriggered,
}: TriggerWorkflowModalProps) {
    const { definitions, triggerWorkflow } = useWorkflow()
    const [selectedDefId, setSelectedDefId] = useState(preselectedDefinition?.id ?? "")
    const [entityId, setEntityId] = useState(preselectedEntityId)
    const [entityLabel, setEntityLabel] = useState(preselectedEntityLabel)
    const [entityType, setEntityType] = useState(preselectedEntityType)
    const [loading, setLoading] = useState(false)

    const filteredDefs = filterType
        ? definitions.filter(d => d.workflow_type === filterType && d.is_active)
        : definitions.filter(d => d.is_active)

    const selectedDef = filteredDefs.find(d => d.id === selectedDefId)

    const handleTrigger = async () => {
        if (!selectedDefId || !entityId) return
        setLoading(true)
        const instance = await triggerWorkflow(selectedDefId, entityType, entityId, entityLabel)
        setLoading(false)
        if (instance) { onTriggered?.(instance.id); onClose() }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
                <div className="flex items-center justify-between p-5 border-b">
                    <div className="flex items-center gap-2">
                        <Zap className="w-5 h-5 text-blue-600" />
                        <h3 className="font-semibold text-gray-900">Start Workflow</h3>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                </div>

                <div className="p-5 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Workflow Template <span className="text-red-500">*</span></label>
                        <select
                            value={selectedDefId}
                            onChange={e => setSelectedDefId(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Select a workflow...</option>
                            {filteredDefs.map(d => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                        </select>
                        {selectedDef?.description && (
                            <p className="text-xs text-gray-500 mt-1">{selectedDef.description}</p>
                        )}
                    </div>

                    {!preselectedDefinition && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Entity Type</label>
                            <select
                                value={entityType}
                                onChange={e => setEntityType(e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="patient">Patient</option>
                                <option value="staff">Staff</option>
                                <option value="purchase_order">Purchase Order</option>
                                <option value="credential">Credential</option>
                            </select>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Reference ID <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            value={entityId}
                            onChange={e => setEntityId(e.target.value)}
                            placeholder="e.g. patient ID, staff ID..."
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Display Label</label>
                        <input
                            type="text"
                            value={entityLabel}
                            onChange={e => setEntityLabel(e.target.value)}
                            placeholder="e.g. John Doe (P-1234)"
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <div className="flex gap-2 p-5 border-t">
                    <button onClick={onClose} className="flex-1 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                        Cancel
                    </button>
                    <button
                        onClick={handleTrigger}
                        disabled={loading || !selectedDefId || !entityId}
                        className="flex-1 py-2 bg-blue-600 rounded-lg text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                        {loading ? "Starting..." : "Start Workflow"}
                    </button>
                </div>
            </div>
        </div>
    )
}
