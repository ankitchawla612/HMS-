"use client"

import { useState } from "react"
import {
    X,
    Search,
    Plus,
    Trash2,
    Image as ImageIcon,
    AlertCircle,
    ScanLine,
    Save,
    Send,
    Bone,
    Brain,
    Activity
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { createImagingOrder } from "@/lib/data/supabase-queries"
import { toast } from "sonner"
import { useAuth } from "@/context/AuthContext"

// --- Types ---

interface ImagingStudy {
    id: string
    name: string
    modality: string
    bodyPart: string
    price: number
}

interface ImagingOrderModalProps {
    isOpen: boolean
    onClose: () => void
    patient: {
        id: string
        name: string
        age?: number
        gender?: string
    } | null
}

// --- Mock Data ---

const MOCK_STUDIES: ImagingStudy[] = [
    { id: "1", name: "Chest X-Ray (PA/Lateral)", modality: "X-Ray", bodyPart: "Chest", price: 50 },
    { id: "2", name: "CT Head w/o Contrast", modality: "CT", bodyPart: "Head", price: 300 },
    { id: "3", name: "MRI Brain", modality: "MRI", bodyPart: "Head", price: 800 },
    { id: "4", name: "US Abdomen Complete", modality: "Ultrasound", bodyPart: "Abdomen", price: 150 },
    { id: "5", name: "X-Ray C-Spine", modality: "X-Ray", bodyPart: "Spine", price: 60 },
    { id: "6", name: "CT Chest w/ Contrast", modality: "CT", bodyPart: "Chest", price: 450 },
    { id: "7", name: "MRI Lumbar Spine", modality: "MRI", bodyPart: "Spine", price: 750 },
    { id: "8", name: "X-Ray Left Knee", modality: "X-Ray", bodyPart: "Extremity", price: 55 },
]

export function ImagingOrderModal({ isOpen, onClose, patient }: ImagingOrderModalProps) {
    const { user } = useAuth()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [search, setSearch] = useState("")
    const [selectedStudy, setSelectedStudy] = useState<ImagingStudy | null>(null)
    const [priority, setPriority] = useState("Routine")
    const [indication, setIndication] = useState("")
    const [notes, setNotes] = useState("")
    const [orderList, setOrderList] = useState<{ study: ImagingStudy, priority: string, indication: string, notes: string, id: string }[]>([])

    const addStudy = () => {
        if (!selectedStudy) return
        const newOrder = {
            study: selectedStudy,
            priority,
            indication,
            notes,
            id: Math.random().toString(36).substr(2, 9)
        }
        setOrderList([...orderList, newOrder])
        setSelectedStudy(null)
        setIndication("")
        setNotes("")
        setSearch("")
    }

    const removeStudy = (id: string) => {
        setOrderList(orderList.filter(o => o.id !== id))
    }

    const handleCreateOrder = async () => {
        if (!patient || orderList.length === 0) {
            toast.error("Please add imaging studies and ensure patient details are correct.")
            return
        }

        setIsSubmitting(true)
        try {
            const promises = orderList.map(order =>
                createImagingOrder({
                    patient_id: patient.id,
                    patient_name: patient.name, // Schema has patient_name
                    ordered_by: user?.name || "Dr. Staff", // Schema has ordered_by name string
                    modality: order.study.modality,
                    body_part: order.study.bodyPart,
                    indication: order.indication,
                    priority: order.priority,
                    status: 'Scheduled', // Initial status
                    ordered_date: new Date().toISOString()
                })
            )

            await Promise.all(promises)

            toast.success("Imaging order created successfully")
            onClose()
            setOrderList([])
        } catch (error) {
            console.error(error)
            toast.error("Failed to create imaging order")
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
            <div className="relative w-full max-w-[1000px] h-[85vh] bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">

                {/* Header */}
                <div className="px-10 py-8 border-b border-[#B8A99A]/10 flex justify-between items-center bg-[#FDFCFB]">
                    <div>
                        <h2 className="text-2xl font-serif font-bold text-[#2D2D2D] mb-1">Order Imaging</h2>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">Patient:</span>
                            <span className="text-xs font-bold text-[#2D2D2D]">{patient?.name || "Unknown"}</span>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="h-10 px-4 rounded-xl bg-purple-50 text-purple-600 flex items-center gap-2 text-xs font-bold border border-purple-100">
                            <ImageIcon size={16} />
                            <span>Radiology</span>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 flex overflow-hidden">

                    {/* Left: Selection (60%) */}
                    <div className="w-[60%] p-8 border-r border-[#B8A99A]/10 overflow-y-auto">
                        <div className="space-y-8">

                            {/* Modality Filter Chips (Visual only for now, could filter mock data) */}
                            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                {["All", "X-Ray", "CT", "MRI", "Ultrasound", "Nuclear"].map(m => (
                                    <button key={m} className={cn(
                                        "px-4 py-2 rounded-full text-[10px] font-black tracking-wide border whitespace-nowrap transition-all",
                                        m === "All" ? "bg-[#2D2D2D] text-white border-[#2D2D2D]" : "bg-white border-[#B8A99A]/20 text-[#B8A99A] hover:border-[#2D2D2D] hover:text-[#2D2D2D]"
                                    )}>
                                        {m}
                                    </button>
                                ))}
                            </div>

                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={18} />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search studies (e.g. Chest X-Ray, CT Head)..."
                                    className="w-full h-14 pl-12 pr-4 rounded-2xl bg-gray-50 border border-transparent focus:bg-white focus:border-[#FFCDA2] outline-none transition-all text-sm font-medium"
                                />
                            </div>

                            {/* Common Studies Grid */}
                            {!search && (
                                <div className="grid grid-cols-2 gap-3">
                                    {MOCK_STUDIES.map(study => (
                                        <button
                                            key={study.id}
                                            onClick={() => setSelectedStudy(study)}
                                            className={cn(
                                                "p-4 rounded-2xl border text-left transition-all hover:shadow-md group",
                                                selectedStudy?.id === study.id
                                                    ? "bg-[#2D2D2D] border-[#2D2D2D]"
                                                    : "bg-white border-[#B8A99A]/15 hover:border-[#B8A99A]"
                                            )}
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <div className={cn(
                                                    "h-8 w-8 rounded-lg flex items-center justify-center transition-colors",
                                                    selectedStudy?.id === study.id ? "bg-white/10 text-white" : "bg-gray-50 text-gray-400 group-hover:text-[#2D2D2D]"
                                                )}>
                                                    {study.modality === 'MRI' ? <Brain size={16} /> :
                                                        study.modality === 'CT' ? <ScanLine size={16} /> :
                                                            study.modality === 'X-Ray' ? <Bone size={16} /> : <Activity size={16} />}
                                                </div>
                                                <span className={cn(
                                                    "text-[10px] font-bold",
                                                    selectedStudy?.id === study.id ? "text-white/60" : "text-[#B8A99A]"
                                                )}>{study.modality}</span>
                                            </div>
                                            <div className={cn(
                                                "text-xs font-bold leading-tight",
                                                selectedStudy?.id === study.id ? "text-white" : "text-[#2D2D2D]"
                                            )}>
                                                {study.name}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Configuration Panel */}
                            {selectedStudy && (
                                <div className="p-6 rounded-3xl bg-gray-50 border border-gray-100 space-y-5 animate-in fade-in slide-in-from-bottom-4">
                                    <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                                        <h3 className="text-sm font-bold text-[#2D2D2D]">{selectedStudy.name}</h3>
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-1 rounded bg-white border border-gray-200 text-[10px] font-bold text-gray-500">{selectedStudy.bodyPart}</span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">Priority</label>
                                            <select
                                                className="w-full h-10 px-3 rounded-xl bg-white border border-gray-200 text-xs font-bold outline-none focus:border-[#2D2D2D]"
                                                value={priority}
                                                onChange={(e) => setPriority(e.target.value)}
                                            >
                                                <option>Routine</option>
                                                <option>Urgent</option>
                                                <option>STAT (Emergency)</option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">Indication</label>
                                            <input
                                                type="text"
                                                value={indication}
                                                onChange={(e) => setIndication(e.target.value)}
                                                placeholder="Reason for exam..."
                                                className="w-full h-10 px-3 rounded-xl bg-white border border-gray-200 text-xs font-medium outline-none focus:border-[#2D2D2D]"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">Technologist Notes</label>
                                        <textarea
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                            placeholder="Special instructions (e.g. limit contrast, prone position)..."
                                            className="w-full p-4 rounded-xl bg-white border border-gray-200 text-xs font-medium outline-none h-20 resize-none focus:border-[#2D2D2D]"
                                        />
                                    </div>

                                    <button
                                        onClick={addStudy}
                                        className="w-full h-12 rounded-xl bg-[#2D2D2D] text-white text-xs font-bold shadow-lg shadow-[#2D2D2D]/10 hover:bg-black transition-all flex items-center justify-center gap-2"
                                    >
                                        <Plus size={16} /> Add to Imaging Order
                                    </button>
                                </div>
                            )}

                        </div>
                    </div>

                    {/* Right: Review (40%) */}
                    <div className="w-[40%] p-8 bg-[#FDFCFB] flex flex-col">
                        <div className="flex-1 overflow-y-auto space-y-4">
                            <h3 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-2">Order Summary</h3>

                            {orderList.map((item, i) => (
                                <div key={item.id} className="p-5 rounded-2xl bg-white border border-[#B8A99A]/10 shadow-sm relative group">

                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                                                {item.study.modality === 'MRI' ? <Brain size={14} /> : <ScanLine size={14} />}
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-[#2D2D2D]">{item.study.name}</p>
                                                <p className="text-[10px] text-gray-400">{item.study.modality} • {item.study.bodyPart}</p>
                                            </div>
                                        </div>
                                        <span className={cn(
                                            "text-[9px] font-black px-2 py-1 rounded-full",
                                            item.priority === "STAT" ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-500"
                                        )}>{item.priority}</span>
                                    </div>

                                    {item.indication && (
                                        <div className="mt-3 pt-3 border-t border-dashed border-gray-100">
                                            <p className="text-[10px] text-[#B8A99A]"><span className="font-bold">Indication:</span> {item.indication}</p>
                                        </div>
                                    )}

                                    <button
                                        onClick={() => removeStudy(item.id)}
                                        className="absolute top-4 right-4 h-6 w-6 rounded-md hover:bg-red-50 hover:text-red-500 text-gray-300 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            ))}

                            {orderList.length === 0 && (
                                <div className="h-48 rounded-2xl border-2 border-dashed border-[#B8A99A]/10 flex flex-col items-center justify-center text-[#B8A99A]/40 text-center p-8">
                                    <ImageIcon size={32} className="mb-3 opacity-50" />
                                    <p className="text-xs font-bold mb-1">No Studies Selected</p>
                                    <p className="text-[10px]">Select a modality and study from the left to begin.</p>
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
