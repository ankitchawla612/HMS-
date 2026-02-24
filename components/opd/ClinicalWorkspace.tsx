"use client"

import { useState, useEffect } from "react"
import { Clock, Activity, FileText, CheckCircle2, Save, Send, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
import { toast } from "sonner"

interface ClinicalWorkspaceProps {
    patientId: string;
    appointmentId: string;
    onNoteSaved: () => void;
}

export default function ClinicalWorkspace({ patientId, appointmentId, onNoteSaved }: ClinicalWorkspaceProps) {
    const [patientContext, setPatientContext] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    // SOAP Note local state
    const [soapNote, setSoapNote] = useState({
        subjective: "",
        objective: "",
        assessment: "",
        plan: ""
    })

    useEffect(() => {
        if (patientId) {
            fetchPatientContext()
            // Reset form when patient changes
            setSoapNote({
                subjective: "",
                objective: "",
                assessment: "",
                plan: ""
            })
        }
    }, [patientId])

    const fetchPatientContext = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('patients')
                .select(`
                    id, 
                    full_name, 
                    dob, 
                    gender,
                    encounters(id, chief_complaint, created_at)
                `)
                .eq('id', patientId)
                .single()

            if (error) throw error
            setPatientContext(data)

        } catch (err: any) {
            console.error('Error fetching context:', err)
            toast.error('Failed to load patient chart')
        } finally {
            setLoading(false)
        }
    }

    const calculateAge = (dob: string) => {
        if (!dob) return 'Unknown'
        const diff = Date.now() - new Date(dob).getTime()
        const ageDT = new Date(diff)
        return Math.abs(ageDT.getUTCFullYear() - 1970)
    }

    const handleSaveNote = async () => {
        if (!soapNote.subjective || !soapNote.assessment) {
            toast.error('Subjective and Assessment fields are required')
            return
        }

        setSaving(true)
        try {
            // Get currently authenticated user/hospital
            const { data: userData } = await supabase.auth.getUser()
            if (!userData.user) throw new Error("Not authenticated")

            const { data: profile } = await supabase.from('profiles').select('hospital_id').eq('id', userData.user.id).single()
            if (!(profile as any)?.hospital_id) throw new Error("Hospital context not found")

            // Create JSON structured content for the notes column
            const structuredNote = JSON.stringify({
                type: 'SOAP',
                subjective: soapNote.subjective,
                objective: soapNote.objective,
                assessment: soapNote.assessment,
                plan: soapNote.plan
            })

            // 1. Insert into clinical_notes
            const { error: noteError } = await supabase.from('clinical_notes').insert({
                patient_id: patientId,
                hospital_id: (profile as any).hospital_id,
                author_id: userData.user.id,
                note_type: 'Consultation',
                content: structuredNote, // The JSON payload
            } as any)

            if (noteError) throw noteError

            // 2. Mark appointment as completed
            const { error: updError } = await supabase.from('appointments')
                // @ts-ignore
                .update({ status: 'completed' })
                .eq('id', appointmentId)

            if (updError) throw updError

            toast.success('Clinical Note signed and saved!')
            onNoteSaved() // Tell the parent to refresh/clear selection
        } catch (err: any) {
            console.error('Save error:', err)
            toast.error('Failed to save clinical note')
        } finally {
            setSaving(false)
        }
    }

    if (!patientId) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-12 bg-[#FDFCFB] rounded-[32px] border-2 border-dashed border-[#B8A99A]/20">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm border border-[#B8A99A]/10 text-[#B8A99A] mb-4">
                    <User size={32} />
                </div>
                <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">No Patient Selected</h3>
                <p className="text-[#B8A99A] mt-2 max-w-sm">
                    Select a patient from the queue on the left to review their chart and begin a consultation.
                </p>
            </div>
        )
    }

    if (loading) {
        return <div className="p-10 text-center text-[#B8A99A]">Loading clinical workspace...</div>
    }

    return (
        <div className="flex flex-col h-full bg-white rounded-[32px] border border-[#B8A99A]/10 shadow-[0_8px_40px_rgba(0,0,0,0.04)] overflow-hidden">

            {/* Header: Patient Banner */}
            <div className="bg-[#2D2D2D] text-white p-6 md:p-8 flex flex-wrap gap-6 items-center justify-between">
                <div>
                    <h1 className="text-3xl font-serif font-bold">{patientContext?.full_name}</h1>
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-sm font-medium text-white/70">
                        <span className="flex items-center gap-1.5"><User size={16} /> {calculateAge(patientContext?.dob)} yrs ({patientContext?.gender})</span>
                        <span className="flex items-center gap-1.5"><Activity size={16} /> HR: 82 | BP: 120/80</span>
                        <span className="flex items-center gap-1.5 px-2 py-1 bg-white/10 rounded-lg text-white font-bold tracking-wider uppercase text-[10px]">MRN-{patientId.split('-')[0]}</span>
                    </div>
                </div>
                <div className="hidden md:flex gap-3">
                    <button className="px-5 py-2.5 bg-white/10 hover:bg-white/20 transition-colors rounded-xl text-sm font-bold flex items-center gap-2">
                        <FileText size={16} /> View Full History
                    </button>
                </div>
            </div>

            {/* Main Editor Body */}
            <div className="flex-1 p-6 md:p-8 overflow-y-auto bg-[#FDFCFB]">
                <div className="max-w-4xl space-y-8">

                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-[#2D2D2D]">SOAP Note</h2>
                        <span className="px-3 py-1 bg-[#7FB685]/10 text-[#7FB685] text-xs font-bold rounded-full uppercase tracking-widest">
                            Draft Mode
                        </span>
                    </div>

                    <div className="grid gap-6">
                        {/* Subjective */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider flex items-center justify-between">
                                Subjective
                                <span className="font-normal text-[10px] normal-case">Patient's complaints / History of present illness</span>
                            </label>
                            <textarea
                                value={soapNote.subjective}
                                onChange={(e) => setSoapNote(s => ({ ...s, subjective: e.target.value }))}
                                placeholder="Patient states..."
                                className="w-full min-h-[100px] p-4 bg-white border border-[#B8A99A]/30 rounded-2xl text-[#2D2D2D] focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent outline-none resize-y transition-all"
                            />
                        </div>

                        {/* Objective */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider flex items-center justify-between">
                                Objective
                                <span className="font-normal text-[10px] normal-case">Vitals, Physical Exam, Lab results</span>
                            </label>
                            <textarea
                                value={soapNote.objective}
                                onChange={(e) => setSoapNote(s => ({ ...s, objective: e.target.value }))}
                                placeholder="Physical exam findings..."
                                className="w-full min-h-[100px] p-4 bg-white border border-[#B8A99A]/30 rounded-2xl text-[#2D2D2D] focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent outline-none resize-y transition-all"
                            />
                        </div>

                        {/* Assessment */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider flex items-center justify-between">
                                Assessment <span className="text-red-500">*</span>
                                <span className="font-normal text-[10px] normal-case">Diagnosis and clinical rationale</span>
                            </label>
                            <textarea
                                value={soapNote.assessment}
                                onChange={(e) => setSoapNote(s => ({ ...s, assessment: e.target.value }))}
                                placeholder="Primary diagnosis..."
                                className="w-full min-h-[100px] p-4 bg-white border border-[#B8A99A]/30 rounded-2xl text-[#2D2D2D] focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent outline-none resize-y transition-all"
                            />
                        </div>

                        {/* Plan */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider flex items-center justify-between">
                                Plan
                                <span className="font-normal text-[10px] normal-case">Follow-up, Prescriptions, Orders</span>
                            </label>
                            <textarea
                                value={soapNote.plan}
                                onChange={(e) => setSoapNote(s => ({ ...s, plan: e.target.value }))}
                                placeholder="Next steps..."
                                className="w-full min-h-[100px] p-4 bg-white border border-[#B8A99A]/30 rounded-2xl text-[#2D2D2D] focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent outline-none resize-y transition-all"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Workspace Action Bar */}
            <div className="p-6 bg-white border-t border-[#B8A99A]/10 flex items-center justify-between">
                <button
                    className="px-6 py-3 rounded-xl font-bold text-[#B8A99A] hover:bg-[#FDFCFB] hover:text-[#2D2D2D] transition-colors flex items-center gap-2"
                >
                    <Save size={18} /> Save Draft
                </button>

                <button
                    onClick={handleSaveNote}
                    disabled={saving}
                    className="px-8 py-3 rounded-xl bg-[#2D2D2D] hover:bg-black text-white font-bold transition-colors shadow-lg shadow-black/10 flex items-center gap-2 disabled:opacity-50"
                >
                    {saving ? 'Signing...' : (
                        <>
                            <Send size={18} /> Sign & Lock Note
                        </>
                    )}
                </button>
            </div>
        </div>
    )
}
