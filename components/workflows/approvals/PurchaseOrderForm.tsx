"use client"

import { useState } from "react"
import { X, ShoppingCart, FileText } from "lucide-react"
import { useWorkflow } from "../WorkflowContext"

interface PurchaseOrderFormProps {
    onClose: () => void
    onTriggered?: (instanceId: string) => void
}

const DEPARTMENTS = ["Pharmacy", "Laboratory", "Radiology", "OPD", "Emergency", "ICU", "Surgery", "Administration", "Maintenance"]

export function PurchaseOrderForm({ onClose, onTriggered }: PurchaseOrderFormProps) {
    const { definitions, triggerWorkflow } = useWorkflow()
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState("")

    const [form, setForm] = useState({
        itemDescription: "",
        vendor: "",
        quantity: "",
        unitPrice: "",
        department: "",
        justification: "",
    })

    const total = form.quantity && form.unitPrice
        ? (parseFloat(form.quantity) * parseFloat(form.unitPrice)).toFixed(2)
        : ""

    const poDef = definitions.find(d => d.name === "Purchase Order Approval" && d.is_active)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!poDef) { setError("Purchase Order template not found. Ask an admin to seed workflow templates."); return }
        if (!form.itemDescription.trim() || !form.vendor.trim() || !form.quantity || !form.unitPrice || !form.department || !form.justification.trim()) {
            setError("Please fill in all fields."); return
        }
        const qty = parseFloat(form.quantity)
        const price = parseFloat(form.unitPrice)
        if (isNaN(qty) || qty <= 0 || isNaN(price) || price <= 0) {
            setError("Quantity and unit price must be positive numbers."); return
        }
        setError("")
        setSubmitting(true)
        const totalAmount = (qty * price).toFixed(2)
        const label = `PO: ${form.itemDescription} — ${form.department} ($${totalAmount})`
        const instance = await triggerWorkflow(
            poDef.id,
            "purchase_order",
            "new",
            label,
            {
                item_description: form.itemDescription,
                vendor: form.vendor,
                quantity: qty,
                unit_price: price,
                total_amount: parseFloat(totalAmount),
                department: form.department,
                justification: form.justification,
            }
        )
        setSubmitting(false)
        if (instance) { onTriggered?.(instance.id); onClose() }
    }

    const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
        setForm(prev => ({ ...prev, [k]: e.target.value }))

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b bg-gradient-to-r from-orange-50 to-white shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                            <ShoppingCart className="w-4 h-4 text-orange-600" />
                        </div>
                        <h3 className="font-semibold text-gray-900">New Purchase Order</h3>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
                    {/* Item description */}
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Item / Service Description</label>
                        <input
                            type="text"
                            value={form.itemDescription}
                            onChange={set("itemDescription")}
                            required
                            placeholder="e.g. Surgical gloves (box of 100)"
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                    </div>

                    {/* Vendor */}
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Vendor / Supplier</label>
                        <input
                            type="text"
                            value={form.vendor}
                            onChange={set("vendor")}
                            required
                            placeholder="e.g. MedSupply Co."
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                    </div>

                    {/* Qty + Unit price */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Quantity</label>
                            <input
                                type="number"
                                value={form.quantity}
                                onChange={set("quantity")}
                                required
                                min="1"
                                step="1"
                                placeholder="10"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Unit Price ($)</label>
                            <input
                                type="number"
                                value={form.unitPrice}
                                onChange={set("unitPrice")}
                                required
                                min="0.01"
                                step="0.01"
                                placeholder="25.00"
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            />
                        </div>
                    </div>

                    {total && (
                        <p className="text-xs text-orange-700 bg-orange-50 rounded-lg px-3 py-2">
                            Total: <span className="font-semibold">${total}</span>
                        </p>
                    )}

                    {/* Department */}
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Department</label>
                        <select
                            value={form.department}
                            onChange={set("department")}
                            required
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                            <option value="">Select department…</option>
                            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>

                    {/* Justification */}
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Justification</label>
                        <textarea
                            value={form.justification}
                            onChange={set("justification")}
                            required
                            rows={3}
                            placeholder="Explain why this purchase is needed…"
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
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
                            className="flex-1 py-2 bg-orange-600 rounded-lg text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-40 transition-colors flex items-center justify-center gap-1.5"
                        >
                            <FileText className="w-4 h-4" />
                            {submitting ? "Submitting…" : "Submit PO"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
