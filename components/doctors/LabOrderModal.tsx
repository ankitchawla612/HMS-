"use client"

import { useState, useEffect } from "react"
import {
    X,
    Search,
    Plus,
    Trash2,
    TestTube,
    AlertCircle,
    FlaskConical,
    Save,
    Send
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { createLabOrder } from "@/lib/data/supabase-queries"
import { toast } from "sonner"
import { useAuth } from "@/context/AuthContext"

// --- Types ---

interface LabTest {
    id: string
    name: string
    code: string
    category: string
    price: number
}

interface LabOrderModalProps {
    isOpen: boolean
    onClose: () => void
    patient: {
        id: string
        name: string
        age?: number
        gender?: string
    } | null
}

// --- Mock Data for Tests ---

const MOCK_LAB_TESTS: LabTest[] = [
    { id: "1", name: "Complete Blood Count (CBC)", code: "CBC", category: "Hematology", price: 20 },
    { id: "2", name: "Basic Metabolic Panel (BMP)", code: "BMP", category: "Chemistry", price: 30 },
    { id: "3", name: "Comprehensive Metabolic Panel (CMP)", code: "CMP", category: "Chemistry", price: 45 },
    { id: "4", name: "Lipid Panel", code: "LIPID", category: "Chemistry", price: 25 },
    { id: "5", name: "Liver Function Tests (LFT)", code: "LFT", category: "Chemistry", price: 35 },
    { id: "6", name: "Thyroid Stimulating Hormone (TSH)", code: "TSH", category: "Endocrinology", price: 40 },
    { id: "7", name: "Hemoglobin A1c", code: "A1C", category: "Endocrinology", price: 25 },
    { id: "8", name: "Urinalysis", code: "UA", category: "Microbiology", price: 15 },
]

export function LabOrderModal({ isOpen, onClose, patient }: LabOrderModalProps) {
    const { user } = useAuth()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [search, setSearch] = useState("")
    const [selectedTest, setSelectedTest] = useState<LabTest | null>(null)
    const [priority, setPriority] = useState("Routine")
    const [indication, setIndication] = useState("")
    const [orderList, setOrderList] = useState<{ test: LabTest, priority: string, indication: string, id: string }[]>([])

    const addTest = () => {
        if (!selectedTest) return
        const newOrder = {
            test: selectedTest,
            priority,
            indication,
            id: Math.random().toString(36).substr(2, 9)
        }
        setOrderList([...orderList, newOrder])
        setSelectedTest(null)
        setIndication("")
        setSearch("")
    }

    const removeTest = (id: string) => {
        setOrderList(orderList.filter(o => o.id !== id))
    }

    const handleCreateOrder = async () => {
        if (!patient || orderList.length === 0) {
            toast.error("Please add tests and ensure patient details are correct.")
            return
        }

        setIsSubmitting(true)
        try {
            const promises = orderList.map(order =>
                createLabOrder({
                    patient_id: patient.id,
                    doctor_id: user?.id, // Assuming user.id is correct, or defaulting
                    test_name: order.test.name,
                    category: order.test.category,
                    status: 'Pending', // Initial status
                    created_at: new Date().toISOString(),
                    // We might store priority/indication in a notes field or specific columns if added
                    // Schema has 'category', 'test_name', 'status'. 
                    // 'value', 'unit' are for results.
                })
            )

            await Promise.all(promises)

            toast.success("Lab order created successfully")
            onClose()
            setOrderList([])
        } catch (error) {
            console.error(error)
            toast.error("Failed to create lab order")
        } finally {
            setIsSubmitting(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-[#2D2D2D]/40 backdrop-blur-md animate-in fade-in duration-300"
                onClick={onClose}
            />

            {/* Modal Container */}
            <div className="relative w-full max-w-[900px] h-[80vh] bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">

                {/* Header */}
                <div className="px-10 py-8 border-b border-[#B8A99A]/10 flex justify-between items-center bg-[#FDFCFB]">
                    <div>
                        <h2 className="text-2xl font-serif font-bold text-[#2D2D2D] mb-1">Order Lab Tests</h2>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">Patient:</span>
                            <span className="text-xs font-bold text-[#2D2D2D]">{patient?.name || "Unknown"}</span>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="h-10 px-4 rounded-xl bg-blue-50 text-blue-600 flex items-center gap-2 text-xs font-bold border border-blue-100">
                            <FlaskConical size={16} />
                            <span>Pathology</span>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 flex overflow-hidden">

                    {/* Left: Selection (50%) */}
                    <div className="w-1/2 p-8 border-r border-[#B8A99A]/10 overflow-y-auto">
                        <div className="space-y-6">

                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={18} />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search tests (e.g. CBC, Lipid)..."
                                    className="w-full h-12 pl-12 pr-4 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-[#FFCDA2] outline-none transition-all text-sm font-medium"
                                />
                            </div>

                            {/* Common Tests */}
                            {!search && (
                                <div>
                                    <h4 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-3">Frequent Orders</h4>
                                    <div className="grid grid-cols-2 gap-2">
                                        {MOCK_LAB_TESTS.slice(0, 6).map(test => (
                                            <button
                                                key={test.id}
                                                onClick={() => setSelectedTest(test)}
                                                className={cn(
                                                    "px-3 py-2 rounded-lg text-xs font-bold border transition-all text-left",
                                                    selectedTest?.id === test.id
                                                        ? "bg-[#2D2D2D] text-white border-[#2D2D2D]"
                                                        : "bg-white border-[#B8A99A]/20 text-[#2D2D2D] hover:border-[#B8A99A]"
                                                )}
                                            >
                                                {test.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Search Results */}
                            {search && (
                                <div className="space-y-2">
                                    {MOCK_LAB_TESTS.filter(t => t.name.toLowerCase().includes(search.toLowerCase())).map(test => (
                                        <button
                                            key={test.id}
                                            onClick={() => setSelectedTest(test)}
                                            className={cn(
                                                "w-full px-4 py-3 rounded-xl text-sm font-bold border transition-all text-left flex justify-between",
                                                selectedTest?.id === test.id
                                                    ? "bg-[#2D2D2D] text-white border-[#2D2D2D]"
                                                    : "bg-white border-[#B8A99A]/20 text-[#2D2D2D] hover:border-[#B8A99A]"
                                            )}
                                        >
                                            <span>{test.name}</span>
                                            <span className="opacity-50">{test.code}</span>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Configuration */}
                            {selectedTest && (
                                <div className="p-6 rounded-2xl bg-gray-50 border border-gray-100 space-y-4 animate-in fade-in slide-in-from-bottom-2">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-bold text-[#2D2D2D]">{selectedTest.name}</span>
                                        <span className="text-xs font-bold text-[#B8A99A]">${selectedTest.price}</span>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">Priority</label>
                                        <div className="flex gap-2">
                                            {["Routine", "Urgent", "STAT"].map(p => (
                                                <button
                                                    key={p}
                                                    onClick={() => setPriority(p)}
                                                    className={cn(
                                                        "flex-1 py-2 rounded-lg text-[10px] font-black transition-all border",
                                                        priority === p
                                                            ? (p === "STAT" ? "bg-red-500 text-white border-red-500" : "bg-[#2D2D2D] text-white border-[#2D2D2D]")
                                                            : "bg-white border-[#B8A99A]/20 text-[#B8A99A]"
                                                    )}
                                                >{p}</button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">Clinical Indication</label>
                                        <input
                                            type="text"
                                            value={indication}
                                            onChange={(e) => setIndication(e.target.value)}
                                            placeholder="e.g. Fever, Abdominal Pain"
                                            className="w-full px-3 py-2 rounded-lg border border-[#B8A99A]/20 text-xs font-medium outline-none focus:border-[#2D2D2D]"
                                        />
                                    </div>

                                    <button
                                        onClick={addTest}
                                        className="w-full h-12 rounded-xl bg-[#2D2D2D] text-white text-xs font-bold shadow-lg shadow-[#2D2D2D]/10 hover:bg-black transition-all flex items-center justify-center gap-2"
                                    >
                                        <Plus size={16} /> Add to Order
                                    </button>
                                </div>
                            )}

                        </div>
                    </div>

                    {/* Right: Review (50%) */}
                    <div className="w-1/2 p-8 bg-[#FDFCFB] flex flex-col">
                        <div className="flex-1 overflow-y-auto space-y-4">
                            <h3 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-2">Order Summary</h3>

                            {orderList.map((item, i) => (
                                <div key={item.id} className="p-4 rounded-xl bg-white border border-[#B8A99A]/10 shadow-sm flex items-center justify-between group">
                                    <div className="flex items-center gap-4">
                                        <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center font-bold text-xs">
                                            {i + 1}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-[#2D2D2D]">{item.test.name}</p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className={cn(
                                                    "text-[9px] font-black px-1.5 py-0.5 rounded",
                                                    item.priority === "STAT" ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-500"
                                                )}>{item.priority}</span>
                                                {item.indication && <span className="text-[10px] text-gray-400">• {item.indication}</span>}
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => removeTest(item.id)}
                                        className="h-8 w-8 rounded-lg text-gray-300 hover:bg-red-50 hover:text-red-500 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}

                            {orderList.length === 0 && (
                                <div className="h-40 rounded-xl border-2 border-dashed border-[#B8A99A]/10 flex flex-col items-center justify-center text-[#B8A99A]/40">
                                    <TestTube size={32} className="mb-2" />
                                    <p className="text-xs font-bold">No Tests Selected</p>
                                </div>
                            )}
                        </div>

                        <div className="mt-8 pt-8 border-t border-[#B8A99A]/10">
                            <button
                                onClick={handleCreateOrder}
                                disabled={isSubmitting || orderList.length === 0}
                                className="w-full h-14 rounded-2xl bg-[#2D2D2D] text-white text-sm font-bold shadow-xl shadow-[#2D2D2D]/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:transform-none flex items-center justify-center gap-3"
                            >
                                {isSubmitting ? "Submitting..." : "Submit Order"} <Send size={18} />
                            </button>
                            <button onClick={onClose} className="w-full mt-3 text-xs font-bold text-[#B8A99A] hover:text-[#2D2D2D]">Dismiss</button>
                        </div>
                    </div>
                </div>

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 h-10 w-10 rounded-full bg-white shadow-md flex items-center justify-center text-[#B8A99A] hover:text-[#2D2D2D] transition-all z-50 hover:rotate-90"
                >
                    <X size={20} />
                </button>
            </div>
        </div>
    )
}
