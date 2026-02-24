"use client"

import { useState } from "react"
import {
    X,
    Save,
    Send,
    FileText,
    CheckCircle2,
    Calendar,
    LogOut
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { createDischargeSummary, dischargePatient } from "@/lib/data/supabase-queries"
import { toast } from "sonner"
import { useAuth } from "@/context/AuthContext"

interface DischargeModalProps {
    isOpen: boolean
    onClose: () => void
    patient: {
        id: string
        name: string
        age?: number
        gender?: string
        admissionDate?: string
        diagnosis?: string
    } | null
}

export function DischargeModal({ isOpen, onClose, patient }: DischargeModalProps) {
    const { user } = useAuth()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [step, setStep] = useState(1) // 1: Clinical Summary, 2: Instructions, 3: Follow-up

    // Form State
    const [diagnosis, setDiagnosis] = useState(patient?.diagnosis || "")
    const [procedures, setProcedures] = useState("")
    const [courseInHospital, setCourseInHospital] = useState("")
    const [medicationsParams, setMedicationsParams] = useState("Continue home medications.")
    const [instructions, setInstructions] = useState("")
    const [followUpDate, setFollowUpDate] = useState("")
    const [followUpNotes, setFollowUpNotes] = useState("")

    const handleDischarge = async () => {
        if (!patient) return

        setIsSubmitting(true)
        try {
            // 1. Create Summary
            await createDischargeSummary({
                patient_id: patient.id,
                author_id: user?.id,
                content: JSON.stringify({
                    diagnosis,
                    procedures,
                    courseInHospital,
                    dischargeMedications: medicationsParams,
                    instructions,
                    followUp: { date: followUpDate, notes: followUpNotes }
                })
            })

            // 2. Discharge Patient
            await dischargePatient(patient.id)

            toast.success("Patient discharged successfully", {
                description: "Discharge summary created and status updated."
            })
            onClose()
        } catch (error) {
            console.error(error)
            toast.error("Failed to discharge patient")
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
            <div className="relative w-full max-w-[800px] h-[85vh] bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">

                {/* Header */}
                <div className="px-10 py-8 border-b border-[#B8A99A]/10 flex justify-between items-center bg-[#FDFCFB]">
                    <div>
                        <h2 className="text-2xl font-serif font-bold text-[#2D2D2D] mb-1">Discharge Patient</h2>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">Patient:</span>
                            <span className="text-xs font-bold text-[#2D2D2D]">{patient?.name || "Unknown"}</span>
                        </div>
                    </div>
                    <div className="h-10 px-4 rounded-xl bg-green-50 text-green-600 flex items-center gap-2 text-xs font-bold border border-green-100">
                        <LogOut size={16} />
                        <span>Discharge</span>
                    </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-10 space-y-8 bg-[#FDFCFB]/50">

                    {/* Section 1: Clinical Summary */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-8 w-8 rounded-full bg-[#2D2D2D] text-white flex items-center justify-center font-bold text-sm">1</div>
                            <h3 className="text-sm font-bold text-[#2D2D2D] uppercase tracking-wide">Clinical Summary</h3>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Final Diagnosis</label>
                                <input
                                    type="text"
                                    value={diagnosis}
                                    onChange={(e) => setDiagnosis(e.target.value)}
                                    className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                    placeholder="e.g. Acute Bronchitis"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Hospital Course</label>
                                <textarea
                                    value={courseInHospital}
                                    onChange={(e) => setCourseInHospital(e.target.value)}
                                    className="w-full p-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-medium text-[#2D2D2D] outline-none focus:border-[#2D2D2D] h-24 resize-none"
                                    placeholder="Summary of treatment and progress..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Instructions */}
                    <div className="space-y-6 pt-6 border-t border-[#B8A99A]/10">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-8 w-8 rounded-full bg-[#2D2D2D] text-white flex items-center justify-center font-bold text-sm">2</div>
                            <h3 className="text-sm font-bold text-[#2D2D2D] uppercase tracking-wide">Discharge Instructions</h3>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Discharge Medications</label>
                                <textarea
                                    value={medicationsParams}
                                    onChange={(e) => setMedicationsParams(e.target.value)}
                                    className="w-full p-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-medium text-[#2D2D2D] outline-none focus:border-[#2D2D2D] h-20 resize-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Patient Instructions</label>
                                <textarea
                                    value={instructions}
                                    onChange={(e) => setInstructions(e.target.value)}
                                    className="w-full p-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-medium text-[#2D2D2D] outline-none focus:border-[#2D2D2D] h-20 resize-none"
                                    placeholder="Diet, activity restrictions, specific warnings..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Follow Up */}
                    <div className="space-y-6 pt-6 border-t border-[#B8A99A]/10">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-8 w-8 rounded-full bg-[#2D2D2D] text-white flex items-center justify-center font-bold text-sm">3</div>
                            <h3 className="text-sm font-bold text-[#2D2D2D] uppercase tracking-wide">Follow Up</h3>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Date</label>
                                <input
                                    type="date"
                                    value={followUpDate}
                                    onChange={(e) => setFollowUpDate(e.target.value)}
                                    className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Notes</label>
                                <input
                                    type="text"
                                    value={followUpNotes}
                                    onChange={(e) => setFollowUpNotes(e.target.value)}
                                    className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                    placeholder="With Dr. Smith / PCP"
                                />
                            </div>
                        </div>
                    </div>

                </div>

                {/* Footer */}
                <div className="p-8 border-t border-[#B8A99A]/10 bg-white flex items-center justify-end gap-4">
                    <button onClick={onClose} className="px-6 py-2 text-xs font-bold text-[#B8A99A] hover:text-[#2D2D2D]">Cancel</button>
                    <button
                        onClick={handleDischarge}
                        disabled={isSubmitting || !diagnosis}
                        className="h-12 px-8 rounded-xl bg-[#2D2D2D] text-white text-xs font-bold shadow-xl shadow-[#2D2D2D]/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:transform-none flex items-center gap-2"
                    >
                        {isSubmitting ? "Processing..." : "Finalize Discharge"}
                        <CheckCircle2 size={16} />
                    </button>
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
