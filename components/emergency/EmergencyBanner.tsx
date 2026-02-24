"use client"

import { useState, useEffect } from "react"
import {
    AlertCircle,
    Zap,
    Clock,
    ShieldAlert,
    HeartPulse,
    ChevronRight,
    TrendingUp,
    AlertTriangle,
    User
} from "lucide-react"
import { cn } from "@/lib/utils"

/* Triage Color Codes */
const TRIAGE_COLORS = {
    RESUSCITATION: { bg: "bg-[#E57373]", text: "text-white", label: "Resuscitation (Cat 1)" },
    EMERGENCY: { bg: "bg-[#FF9B85]", text: "text-charcoal", label: "Emergency (Cat 2)" },
    URGENT: { bg: "bg-[#FFE082]", text: "text-charcoal", label: "Urgent (Cat 3)" },
    STANDARD: { bg: "bg-[#7FB685]", text: "text-charcoal", label: "Standard (Cat 4)" },
    NON_URGENT: { bg: "bg-[#90CAF9]", text: "text-charcoal", label: "Non-Urgent (Cat 5)" },
}

interface EmergencyPatient {
    id: string
    name: string
    triage: keyof typeof TRIAGE_COLORS
    waitTime: number // in minutes
    condition: string
}

import { getDeptPatients } from "@/lib/data/seed-helpers"

export function EmergencyBanner() {
    const [activePatient, setActivePatient] = useState<EmergencyPatient | null>(null)

    useEffect(() => {
        // Hydration fix - load data on client
        const pt = getDeptPatients('emergency', 1)[0]
        setActivePatient({
            id: pt?.id || "EM-0001",
            name: pt?.name || "Patient",
            triage: "EMERGENCY",
            waitTime: 14,
            condition: pt?.primaryDiagnosis || "Acute Cardiac Distress"
        })
    }, [])

    const [counter, setCounter] = useState(0)

    // Subtle pulsing effect timer
    useEffect(() => {
        const timer = setInterval(() => setCounter(c => c + 1), 1000)
        return () => clearInterval(timer)
    }, [])

    if (!activePatient) return null

    const triage = TRIAGE_COLORS[activePatient.triage]

    return (
        <div className="mb-10 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="relative group overflow-hidden rounded-[40px] border-4 border-transparent animate-emergency-pulse">

                {/* Main Banner Body */}
                <div className="bg-white p-8 border border-[#B8A99A]/15 shadow-xl flex items-center justify-between gap-10">

                    {/* Urgency Badge & Identification */}
                    <div className="flex items-center gap-8">
                        <div className={cn("h-24 w-24 rounded-[32px] flex flex-col items-center justify-center gap-2", triage.bg, triage.text)}>
                            <ShieldAlert size={32} className="animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-widest leading-none">Emergency</span>
                        </div>

                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <span className="text-xs font-black uppercase tracking-widest text-coral-500 bg-coral-50 px-2.5 py-1 rounded-lg">Critical Alert</span>
                                <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-tighter">ID: {activePatient.id}</span>
                            </div>
                            <h3 className="text-3xl font-serif font-black text-charcoal">{activePatient.name}</h3>
                            <div className="flex items-center gap-4 mt-2">
                                <div className="flex items-center gap-2 text-[#B8A99A]">
                                    <HeartPulse size={14} className="text-coral-500" />
                                    <span className="text-[11px] font-bold">{activePatient.condition}</span>
                                </div>
                                <div className="w-[1px] h-3 bg-[#B8A99A]/20" />
                                <div className="flex items-center gap-2 text-[#B8A99A]">
                                    <Clock size={14} />
                                    <span className="text-[11px] font-bold">Wait Time: {activePatient.waitTime}m</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Visual Urgency Indicators */}
                    <div className="flex-1 flex justify-center px-10">
                        <div className="w-full max-w-sm h-3 bg-gray-50 rounded-full overflow-hidden border border-[#B8A99A]/10">
                            <div className="h-full bg-gradient-to-r from-coral-500 to-[#FF9B85] transition-all duration-1000" style={{ width: `${Math.min(100, (activePatient.waitTime / 60) * 100)}%` }} />
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex items-center gap-4">
                        <button className="h-16 px-8 rounded-2xl bg-charcoal text-white text-[11px] font-black uppercase tracking-widest flex items-center gap-3 hms-btn-interactive shadow-xl shadow-black/10">
                            <Zap size={18} className="text-[#FFCDA2]" /> Open Trauma Chart
                        </button>
                        <button className="h-16 w-16 rounded-2xl bg-white border border-coral-200 text-coral-500 flex items-center justify-center hms-btn-interactive shadow-lg">
                            <AlertTriangle size={24} />
                        </button>
                    </div>
                </div>

                {/* Emergency Mode Layer Background Color */}
                <div className="absolute inset-0 bg-coral-500/5 pointer-events-none group-hover:bg-coral-500/10 transition-colors" />

            </div>

            {/* Mini Triage Legend (Accessibility/Quick Ref) */}
            <div className="mt-4 flex gap-4 px-6 overflow-x-auto scrollbar-hide">
                {Object.entries(TRIAGE_COLORS).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-2 shrink-0">
                        <div className={cn("h-3 w-3 rounded-full shadow-sm", value.bg)} />
                        <span className="text-[9px] font-black uppercase tracking-widest text-[#B8A99A]">{value.label.split(' ')[0]}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}
