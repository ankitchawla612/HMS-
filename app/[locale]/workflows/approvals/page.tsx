"use client"

import { useState, useEffect } from "react"
import { CheckSquare, Plus, List, LayoutGrid, Calendar, ShoppingCart, ChevronDown } from "lucide-react"
import { useWorkflow } from "@/components/workflows/WorkflowContext"
import { ApprovalKanban } from "@/components/workflows/approvals/ApprovalKanban"
import { ApprovalDetailPanel } from "@/components/workflows/approvals/ApprovalDetailPanel"
import { TriggerWorkflowModal as TriggerModal } from "@/components/workflows/shared/TriggerWorkflowModal"
import { LeaveRequestForm } from "@/components/workflows/approvals/LeaveRequestForm"
import { PurchaseOrderForm } from "@/components/workflows/approvals/PurchaseOrderForm"
import { WorkflowCard } from "@/components/workflows/shared/WorkflowCard"
import type { WorkflowInstance } from "@/lib/types/workflow.types"

export default function ApprovalsPage() {
    const { instances, loadInstances, loadDefinitions } = useWorkflow()
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const [isTriggerOpen, setIsTriggerOpen] = useState(false)
    const [isLeaveOpen, setIsLeaveOpen] = useState(false)
    const [isPOOpen, setIsPOOpen] = useState(false)
    const [showNewMenu, setShowNewMenu] = useState(false)
    const [view, setView] = useState<"kanban" | "list">("kanban")

    useEffect(() => {
        loadDefinitions("admin")
        loadInstances({ workflow_type: "admin" } as Parameters<typeof loadInstances>[0])
    }, [loadDefinitions, loadInstances])

    const adminInstances = instances.filter(i => {
        const def = (i as unknown as Record<string, unknown>).workflow_definitions as Record<string, unknown>
        return def?.workflow_type === "admin"
    })

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <CheckSquare className="w-6 h-6 text-purple-600" />
                        Approval Workflows
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Manage leave requests, purchase orders, and credential reviews</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex border rounded-lg overflow-hidden">
                        <button
                            onClick={() => setView("kanban")}
                            className={`px-3 py-2 text-sm flex items-center gap-1.5 transition-colors ${view === "kanban" ? "bg-purple-50 text-purple-700" : "text-gray-500 hover:bg-gray-50"}`}
                        >
                            <LayoutGrid className="w-4 h-4" /> Kanban
                        </button>
                        <button
                            onClick={() => setView("list")}
                            className={`px-3 py-2 text-sm flex items-center gap-1.5 transition-colors ${view === "list" ? "bg-purple-50 text-purple-700" : "text-gray-500 hover:bg-gray-50"}`}
                        >
                            <List className="w-4 h-4" /> List
                        </button>
                    </div>
                    <div className="relative">
                        <button
                            onClick={() => setShowNewMenu(v => !v)}
                            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
                        >
                            <Plus className="w-4 h-4" /> New Request <ChevronDown className="w-3.5 h-3.5 ml-0.5" />
                        </button>
                        {showNewMenu && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setShowNewMenu(false)} />
                                <div className="absolute right-0 top-full mt-1.5 bg-white border rounded-xl shadow-lg z-20 py-1 min-w-[200px]">
                                    <button
                                        onClick={() => { setIsLeaveOpen(true); setShowNewMenu(false) }}
                                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left hover:bg-green-50 transition-colors"
                                    >
                                        <Calendar className="w-4 h-4 text-green-600" />
                                        <span className="font-medium text-gray-800">Leave Request</span>
                                    </button>
                                    <button
                                        onClick={() => { setIsPOOpen(true); setShowNewMenu(false) }}
                                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left hover:bg-orange-50 transition-colors"
                                    >
                                        <ShoppingCart className="w-4 h-4 text-orange-600" />
                                        <span className="font-medium text-gray-800">Purchase Order</span>
                                    </button>
                                    <div className="border-t my-1" />
                                    <button
                                        onClick={() => { setIsTriggerOpen(true); setShowNewMenu(false) }}
                                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left hover:bg-gray-50 transition-colors"
                                    >
                                        <Plus className="w-4 h-4 text-gray-500" />
                                        <span className="font-medium text-gray-800">Other Workflow…</span>
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* KPI strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: "Pending", status: "pending", color: "text-gray-700" },
                    { label: "Under Review", status: "in_progress", color: "text-amber-700" },
                    { label: "Approved", status: "completed", color: "text-green-700" },
                    { label: "Rejected", status: "rejected", color: "text-red-700" },
                ].map(({ label, status, color }) => (
                    <div key={status} className="bg-white border rounded-xl p-4 text-center">
                        <p className={`text-2xl font-bold ${color}`}>
                            {adminInstances.filter(i => i.status === status).length}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                    </div>
                ))}
            </div>

            {/* Content */}
            {view === "kanban" ? (
                <div className="bg-white rounded-2xl border p-4 min-h-[500px]">
                    <ApprovalKanban
                        instances={adminInstances}
                        onCardClick={(inst) => setSelectedId(inst.id)}
                    />
                </div>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {adminInstances.map(inst => (
                        <div key={inst.id} onClick={() => setSelectedId(inst.id)}>
                            <WorkflowCard instance={inst} />
                        </div>
                    ))}
                    {adminInstances.length === 0 && (
                        <div className="col-span-3 text-center py-16 text-gray-400">
                            No approval requests yet.
                        </div>
                    )}
                </div>
            )}

            {/* Detail panel */}
            {selectedId && (
                <ApprovalDetailPanel
                    instanceId={selectedId}
                    onClose={() => setSelectedId(null)}
                    onUpdated={() => loadInstances()}
                />
            )}

            {/* Trigger modal */}
            {isTriggerOpen && (
                <TriggerModal
                    filterType="admin"
                    onClose={() => setIsTriggerOpen(false)}
                    onTriggered={(id) => { setSelectedId(id); loadInstances() }}
                />
            )}

            {/* Leave Request modal */}
            {isLeaveOpen && (
                <LeaveRequestForm
                    onClose={() => setIsLeaveOpen(false)}
                    onTriggered={(id) => { setSelectedId(id); loadInstances() }}
                />
            )}

            {/* Purchase Order modal */}
            {isPOOpen && (
                <PurchaseOrderForm
                    onClose={() => setIsPOOpen(false)}
                    onTriggered={(id) => { setSelectedId(id); loadInstances() }}
                />
            )}
        </div>
    )
}
