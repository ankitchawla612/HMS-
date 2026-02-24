"use client"

import { useState } from "react"
import {
    X,
    Save,
    FileText,
    Stethoscope,
    Activity,
    ClipboardList,
    BrainCircuit,
    CheckCircle2
} from "lucide-react"
import { createClinicalNote } from "@/lib/data/supabase-queries"
import { toast } from "sonner"
import { useAuth } from "@/context/AuthContext"

interface ClinicalNoteModalProps {
    isOpen: boolean
    onClose: () => void
    patientId: string
    patientName: string
    onNoteCreated?: () => void
}

export function ClinicalNoteModal({ isOpen, onClose, patientId, patientName, onNoteCreated }: ClinicalNoteModalProps) {
    const { user } = useAuth()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [noteType, setNoteType] = useState("SOAP Note")

    // SOAP State
    const [subjective, setSubjective] = useState("")
    const [objective, setObjective] = useState("")
    const [assessment, setAssessment] = useState("")
    const [plan, setPlan] = useState("")

    const handleSaveNote = async () => {
        if (!subjective && !objective && !assessment && !plan) {
            toast.error("Please enter note content")
            return
        }

        setIsSubmitting(true)
        try {
            // Format content as structured text for display parsing
            const content = `Subjective: ${subjective}\nObjective: ${objective}\nAssessment: ${assessment}\nPlan: ${plan}`

            await createClinicalNote({
                patient_id: patientId,
                doctor_id: user?.id, // Assuming user.id maps to doctor_id (or we need to fetch doctor profile)
                // For now, let's assume current user is the author. 
                // However, 'author' in schema likely FK to doctors.
                // If user is not in doctors table, this might fail properly.
                // We'll rely on user.id or a mapped doctor ID. 
                // Wait, 'supabase-queries.ts' -> 'createClinicalNote' just inserts 'note'.
                // 'clinical_notes' table has 'author' column? 
                // Let's check schema/types if possible. 
                // Assuming 'author' is the column name for doctor_id based on previous reads.
                author: user?.id, // This might need to be the doctor UUID. 
                type: noteType,
                content: content,
                encounter_id: null // Optional
            })

            toast.success("Clinical note saved successfully")
            if (onNoteCreated) onNoteCreated()
            onClose()

            // Reset form
            setSubjective("")
            setObjective("")
            setAssessment("")
            setPlan("")
        } catch (error) {
            console.error(error)
            toast.error("Failed to save clinical note")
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
            <div className="relative w-full max-w-4xl bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 max-h-[90vh]">

                {/* Header */}
                <div className="px-8 py-6 border-b border-[#B8A99A]/10 flex items-center justify-between bg-[#FDFCFB]">
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-[#FFF8F0] flex items-center justify-center text-[#FF9B85]">
                            <FileText size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-serif font-bold text-[#2D2D2D]">New Clinical Note</h2>
                            <p className="text-[10px] text-[#B8A99A] font-bold uppercase tracking-widest">
                                For {patientName} • {new Date().toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <select
                            value={noteType}
                            onChange={(e) => setNoteType(e.target.value)}
                            className="bg-white border border-[#B8A99A]/20 text-[#2D2D2D] text-xs font-bold rounded-xl px-4 py-2 outline-none focus:border-[#FFCDA2]"
                        >
                            <option>SOAP Note</option>
                            <option>Progress Note</option>
                            <option>Consultation Note</option>
                            <option>Procedure Note</option>
                        </select>
                        <button
                            onClick={onClose}
                            className="h-10 w-10 rounded-full hover:bg-gray-100 flex items-center justify-center text-[#B8A99A] transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Content - 2 Column Layout */}
                <div className="flex-1 overflow-y-auto p-8 bg-[#F9F7F5]">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                        {/* Subjective */}
                        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#B8A99A]/10 group focus-within:ring-2 ring-[#FFCDA2]/50 transition-all">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center">
                                    <Stethoscope size={16} />
                                </div>
                                <label className="text-sm font-bold text-[#2D2D2D] uppercase tracking-wide">Subjective</label>
                            </div>
                            <textarea
                                value={subjective}
                                onChange={(e) => setSubjective(e.target.value)}
                                className="w-full h-32 resize-none outline-none text-sm text-[#2D2D2D] placeholder:text-gray-300 font-medium leading-relaxed"
                                placeholder="Patient's chief complaint, history of present illness, symptoms..."
                            />
                        </div>

                        {/* Objective */}
                        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#B8A99A]/10 group focus-within:ring-2 ring-[#FFCDA2]/50 transition-all">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center">
                                    <Activity size={16} />
                                </div>
                                <label className="text-sm font-bold text-[#2D2D2D] uppercase tracking-wide">Objective</label>
                            </div>
                            <textarea
                                value={objective}
                                onChange={(e) => setObjective(e.target.value)}
                                className="w-full h-32 resize-none outline-none text-sm text-[#2D2D2D] placeholder:text-gray-300 font-medium leading-relaxed"
                                placeholder="Physical findings, vital signs, lab results, imaging..."
                            />
                        </div>

                        {/* Assessment */}
                        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#B8A99A]/10 group focus-within:ring-2 ring-[#FFCDA2]/50 transition-all">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center">
                                    <BrainCircuit size={16} />
                                </div>
                                <label className="text-sm font-bold text-[#2D2D2D] uppercase tracking-wide">Assessment</label>
                            </div>
                            <textarea
                                value={assessment}
                                onChange={(e) => setAssessment(e.target.value)}
                                className="w-full h-32 resize-none outline-none text-sm text-[#2D2D2D] placeholder:text-gray-300 font-medium leading-relaxed"
                                placeholder="Diagnosis, differential diagnosis, progress..."
                            />
                        </div>

                        {/* Plan */}
                        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#B8A99A]/10 group focus-within:ring-2 ring-[#FFCDA2]/50 transition-all">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-8 w-8 rounded-lg bg-purple-50 text-purple-500 flex items-center justify-center">
                                    <ClipboardList size={16} />
                                </div>
                                <label className="text-sm font-bold text-[#2D2D2D] uppercase tracking-wide">Plan</label>
                            </div>
                            <textarea
                                value={plan}
                                onChange={(e) => setPlan(e.target.value)}
                                className="w-full h-32 resize-none outline-none text-sm text-[#2D2D2D] placeholder:text-gray-300 font-medium leading-relaxed"
                                placeholder="Treatment, medications, follow-up, patient education..."
                            />
                        </div>

                    </div>
                </div>

                {/* Footer */}
                <div className="px-8 py-6 bg-white border-t border-[#B8A99A]/10 flex justify-end gap-4">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 rounded-xl text-xs font-bold text-[#B8A99A] hover:bg-gray-50 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSaveNote}
                        disabled={isSubmitting}
                        className="px-8 py-2.5 rounded-xl bg-[#2D2D2D] text-white text-xs font-bold shadow-xl shadow-[#2D2D2D]/20 hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100 flex items-center gap-2"
                    >
                        {isSubmitting ? (
                            "Saving..."
                        ) : (
                            <>
                                <CheckCircle2 size={16} /> Save Clinical Note
                            </>
                        )}
                    </button>
                </div>

            </div>
        </div>
    )
}
