"use client"

import { useState } from "react"
import { X, CheckCircle, XCircle } from "lucide-react"
import { useWorkflow } from "../WorkflowContext"
import type { WorkflowStepState, FieldSchema } from "@/lib/types/workflow.types"

interface StepActionModalProps {
    step: WorkflowStepState
    instanceId: string
    requiredFields?: FieldSchema[]
    isDecision?: boolean
    onClose: () => void
    onDone?: () => void
}

export function StepActionModal({ step, instanceId, requiredFields = [], isDecision = false, onClose, onDone }: StepActionModalProps) {
    const { advanceStep, rejectStep } = useWorkflow()
    const [notes, setNotes] = useState("")
    const [formData, setFormData] = useState<Record<string, string>>({})
    const [decisionOutcome, setDecisionOutcome] = useState("Yes")
    const [rejectReason, setRejectReason] = useState("")
    const [mode, setMode] = useState<"complete" | "reject">("complete")
    const [loading, setLoading] = useState(false)

    const handleSubmit = async () => {
        setLoading(true)
        let ok = false
        if (mode === "complete") {
            ok = await advanceStep(instanceId, step.id, {
                notes,
                form_data: formData,
                decision_outcome: isDecision ? decisionOutcome : undefined,
            })
        } else {
            ok = await rejectStep(instanceId, step.id, rejectReason || "Rejected")
        }
        setLoading(false)
        if (ok) { onDone?.(); onClose() }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
                <div className="flex items-center justify-between p-5 border-b">
                    <div>
                        <h3 className="font-semibold text-gray-900">{step.step_name}</h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                            {step.assigned_role && `Assigned to: ${step.assigned_role}`}
                        </p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
                </div>

                <div className="p-5 space-y-4">
                    {/* Mode toggle */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => setMode("complete")}
                            className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 border transition-colors ${mode === "complete" ? "bg-green-50 border-green-300 text-green-700" : "border-gray-200 text-gray-500"}`}
                        >
                            <CheckCircle className="w-4 h-4" /> Complete
                        </button>
                        <button
                            onClick={() => setMode("reject")}
                            className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 border transition-colors ${mode === "reject" ? "bg-red-50 border-red-300 text-red-700" : "border-gray-200 text-gray-500"}`}
                        >
                            <XCircle className="w-4 h-4" /> Reject
                        </button>
                    </div>

                    {mode === "complete" ? (
                        <>
                            {/* Decision outcome */}
                            {isDecision && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Decision Outcome</label>
                                    <div className="flex gap-2">
                                        {["Yes", "No"].map(opt => (
                                            <button
                                                key={opt}
                                                onClick={() => setDecisionOutcome(opt)}
                                                className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${decisionOutcome === opt ? "bg-blue-50 border-blue-400 text-blue-700" : "border-gray-200 text-gray-500"}`}
                                            >
                                                {opt}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Dynamic required fields */}
                            {requiredFields.map(field => (
                                <div key={field.key}>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        {field.label}{field.required && <span className="text-red-500 ml-0.5">*</span>}
                                    </label>
                                    {field.type === "textarea" ? (
                                        <textarea
                                            rows={3}
                                            value={formData[field.key] ?? ""}
                                            onChange={e => setFormData(prev => ({ ...prev, [field.key]: e.target.value }))}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    ) : field.type === "select" ? (
                                        <select
                                            value={formData[field.key] ?? ""}
                                            onChange={e => setFormData(prev => ({ ...prev, [field.key]: e.target.value }))}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="">Select...</option>
                                            {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                        </select>
                                    ) : (
                                        <input
                                            type={field.type === "date" ? "date" : "text"}
                                            value={formData[field.key] ?? ""}
                                            onChange={e => setFormData(prev => ({ ...prev, [field.key]: e.target.value }))}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    )}
                                </div>
                            ))}

                            {/* Notes */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
                                <textarea
                                    rows={2}
                                    value={notes}
                                    onChange={e => setNotes(e.target.value)}
                                    placeholder="Add any notes or comments..."
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Reason for rejection</label>
                            <textarea
                                rows={3}
                                value={rejectReason}
                                onChange={e => setRejectReason(e.target.value)}
                                placeholder="Explain why this is being rejected..."
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                            />
                        </div>
                    )}
                </div>

                <div className="flex gap-2 p-5 border-t">
                    <button onClick={onClose} className="flex-1 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium text-white transition-colors disabled:opacity-50 ${mode === "complete" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}
                    >
                        {loading ? "Saving..." : mode === "complete" ? "Complete Step" : "Reject"}
                    </button>
                </div>
            </div>
        </div>
    )
}
