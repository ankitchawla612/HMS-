"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { Dialog } from "@/components/ui/Dialog"
import { CheckCircle2, RotateCw, ShieldCheck, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface SurgeryChecklistModalProps {
    surgeryId: string | null
    isOpen: boolean
    onClose: () => void
    onUpdate?: () => void
}

const CHECKLIST_SCHEMA = {
    sign_in: {
        title: "Sign-In",
        description: "Before induction of anesthesia",
        items: [
            { id: "patient_confirmed", label: "Patient has confirmed identity, site, procedure, and consent" },
            { id: "site_marked", label: "Site marked (if applicable)" },
            { id: "anesthesia_safety_check", label: "Anesthesia safety check completed (Machine/Medication)" },
            { id: "pulse_oximeter", label: "Pulse oximeter on patient and functioning" },
            { id: "risk_blood_loss", label: "Does patient have a known allergy? Risk of >500ml blood loss?" }
        ]
    },
    time_out: {
        title: "Time-Out",
        description: "Before skin incision",
        items: [
            { id: "team_introduced", label: "Confirm all team members have introduced themselves by name and role" },
            { id: "confirm_name_procedure", label: "Confirm patient's name, procedure, and where incision will be made" },
            { id: "antibiotic_prophylaxis", label: "Antibiotic prophylaxis given within last 60 minutes?" },
            { id: "critical_events_surgeon", label: "Surgeon reviews: critical steps, duration, blood loss" },
            { id: "critical_events_anesthesia", label: "Anesthesia reviews: patient-specific concerns" },
            { id: "critical_events_nursing", label: "Nursing reviews: sterility, equipment issues" }
        ]
    },
    sign_out: {
        title: "Sign-Out",
        description: "Before patient leaves operating room",
        items: [
            { id: "nurse_confirms_name", label: "Nurse verbally confirms: Name of the procedure" },
            { id: "instrument_counts", label: "Instrument, sponge, and needle counts are correct" },
            { id: "specimen_labeled", label: "Specimen labeling (including patient name)" },
            { id: "equipment_problems", label: "Whether there are any equipment problems to be addressed" },
            { id: "recovery_concerns", label: "Surgeon, Anesthetist, and Nurse review key concerns for recovery" }
        ]
    }
}

export function SurgeryChecklistModal({ surgeryId, isOpen, onClose, onUpdate }: SurgeryChecklistModalProps) {
    const [checklist, setChecklist] = useState<any>({})
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [activeTab, setActiveTab] = useState<keyof typeof CHECKLIST_SCHEMA>("sign_in")

    useEffect(() => {
        if (isOpen && surgeryId) {
            fetchChecklist()
        }
    }, [isOpen, surgeryId])

    async function fetchChecklist() {
        if (!surgeryId) return
        setIsLoading(true)
        try {
            const { data, error } = await supabase
                .from('surgeries')
                .select('safety_checklist')
                .eq('id', surgeryId)
                .single()

            if (error) throw error
            setChecklist(data?.safety_checklist || {})
        } catch (err) {
            console.error("Error fetching checklist:", err)
        } finally {
            setIsLoading(false)
        }
    }

    async function toggleItem(phase: string, itemId: string) {
        const newChecklist = {
            ...checklist,
            [phase]: {
                ...(checklist[phase] || {}),
                [itemId]: !(checklist[phase]?.[itemId])
            }
        }
        setChecklist(newChecklist)

        if (!surgeryId) return
        setIsSaving(true)
        try {
            const { error } = await supabase
                .from('surgeries')
                .update({ safety_checklist: newChecklist })
                .eq('id', surgeryId)

            if (error) throw error
            if (onUpdate) onUpdate()
        } catch (err) {
            console.error("Error saving checklist:", err)
        } finally {
            setIsSaving(false)
        }
    }

    const currentPhase = CHECKLIST_SCHEMA[activeTab]

    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            title="WHO Surgery Safety Checklist"
            description="Ensure universal protocol adherence for every case."
            size="lg"
        >
            {isLoading ? (
                <div className="h-64 flex items-center justify-center">
                    <Loader2 className="animate-spin text-[#FF9B85]" size={32} />
                </div>
            ) : (
                <div className="space-y-8">
                    {/* Phase Tabs */}
                    <div className="flex bg-[#F5F2F0] p-1 rounded-2xl">
                        {(Object.keys(CHECKLIST_SCHEMA) as Array<keyof typeof CHECKLIST_SCHEMA>).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={cn(
                                    "flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                                    activeTab === tab
                                        ? "bg-white text-[#2D2D2D] shadow-sm"
                                        : "text-[#B8A99A] hover:text-[#2D2D2D]"
                                )}
                            >
                                {CHECKLIST_SCHEMA[tab].title}
                            </button>
                        ))}
                    </div>

                    {/* Phase Content */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">{currentPhase.title}</h3>
                                <p className="text-sm text-[#B8A99A]">{currentPhase.description}</p>
                            </div>
                            {isSaving && (
                                <div className="flex items-center gap-2 text-[10px] font-black text-[#7FB685] uppercase">
                                    <RotateCw size={12} className="animate-spin" />
                                    Auto-Saving
                                </div>
                            )}
                        </div>

                        <div className="space-y-3">
                            {currentPhase.items.map((item) => {
                                const isChecked = checklist[activeTab]?.[item.id]
                                return (
                                    <div
                                        key={item.id}
                                        onClick={() => toggleItem(activeTab, item.id)}
                                        className={cn(
                                            "flex items-center justify-between p-5 rounded-3xl border transition-all cursor-pointer",
                                            isChecked
                                                ? "bg-[#7FB685]/5 border-[#7FB685]/20"
                                                : "bg-white border-[#B8A99A]/10 hover:border-[#FF9B85]/30 shadow-sm"
                                        )}
                                    >
                                        <div className="flex items-center gap-4">
                                            {isChecked ? (
                                                <div className="h-6 w-6 rounded-full bg-[#7FB685] text-white flex items-center justify-center">
                                                    <CheckCircle2 size={16} />
                                                </div>
                                            ) : (
                                                <div className="h-6 w-6 rounded-full border-2 border-[#B8A99A]/30 flex items-center justify-center" />
                                            )}
                                            <span className={cn(
                                                "text-sm font-medium",
                                                isChecked ? "text-[#2D2D2D]" : "text-[#5C5C5C]"
                                            )}>
                                                {item.label}
                                            </span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    <div className="p-6 bg-[#2D2D2D] rounded-[32px] text-white flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <ShieldCheck className="text-[#7FB685]" size={24} />
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-[#B8A99A]">Security Protocol</p>
                                <p className="text-sm font-serif">Kognith Verification Active</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-all"
                        >
                            Close Checklist
                        </button>
                    </div>
                </div>
            )}
        </Dialog>
    )
}
