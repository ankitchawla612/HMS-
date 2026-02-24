"use client"

import { useState, useEffect } from "react"
import { X, Calendar, FileText } from "lucide-react"
import { useWorkflow } from "../WorkflowContext"

interface LeaveRequestFormProps {
    onClose: () => void
    onTriggered?: (instanceId: string) => void
}

const LEAVE_TYPES = ["Annual Leave", "Sick Leave", "Emergency Leave", "Maternity/Paternity Leave", "Study Leave", "Unpaid Leave"]

export function LeaveRequestForm({ onClose, onTriggered }: LeaveRequestFormProps) {
    const { definitions, triggerWorkflow } = useWorkflow()
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState("")

    const [form, setForm] = useState({
        leaveType: "",
        startDate: "",
        endDate: "",
        reason: "",
    })

    const days = form.startDate && form.endDate
        ? Math.max(0, Math.ceil((new Date(form.endDate).getTime() - new Date(form.startDate).getTime()) / 86400000) + 1)
        : 0

    const leaveDef = definitions.find(d => d.name === "Leave Request Approval" && d.is_active)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!leaveDef) { setError("Leave Request template not found. Ask an admin to seed workflow templates."); return }
        if (!form.leaveType || !form.startDate || !form.endDate || !form.reason.trim()) {
            setError("Please fill in all fields."); return
        }
        if (new Date(form.endDate) < new Date(form.startDate)) {
            setError("End date must be on or after start date."); return
        }
        setError("")
        setSubmitting(true)
        const label = `${form.leaveType} (${form.startDate} – ${form.endDate})`
        const instance = await triggerWorkflow(
            leaveDef.id,
            "staff",
            "self",
            label,
            { leave_type: form.leaveType, start_date: form.startDate, end_date: form.endDate, days, reason: form.reason }
        )
        setSubmitting(false)
        if (instance) { onTriggered?.(instance.id); onClose() }
    }

    const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
        setForm(prev => ({ ...prev, [k]: e.target.value }))

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b bg-gradient-to-r from-green-50 to-white">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                            <Calendar className="w-4 h-4 text-green-600" />
                        </div>
                        <h3 className="font-semibold text-gray-900">Request Leave</h3>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    {/* Leave type */}
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Leave Type</label>
                        <select
                            value={form.leaveType}
                            onChange={set("leaveType")}
                            required
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                            <option value="">Select leave type…</option>
                            {LEAVE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Start Date</label>
                            <input
                                type="date"
                                value={form.startDate}
                                onChange={set("startDate")}
                                required
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">End Date</label>
                            <input
                                type="date"
                                value={form.endDate}
                                onChange={set("endDate")}
                                required
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                    </div>

                    {days > 0 && (
                        <p className="text-xs text-green-700 bg-green-50 rounded-lg px-3 py-2">
                            {days} day{days !== 1 ? "s" : ""} requested
                        </p>
                    )}

                    {/* Reason */}
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Reason</label>
                        <textarea
                            value={form.reason}
                            onChange={set("reason")}
                            required
                            rows={3}
                            placeholder="Briefly describe the reason for your leave request…"
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                        />
                    </div>

                    {error && <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

                    {/* Footer */}
                    <div className="flex gap-2 pt-1">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex-1 py-2 bg-green-600 rounded-lg text-sm font-medium text-white hover:bg-green-700 disabled:opacity-40 transition-colors flex items-center justify-center gap-1.5"
                        >
                            <FileText className="w-4 h-4" />
                            {submitting ? "Submitting…" : "Submit Request"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
