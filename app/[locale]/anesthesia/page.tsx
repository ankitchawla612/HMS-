"use client"

import { useState, useEffect } from "react"
import {
    Thermometer,
    Clock,
    Search,
    Plus,
    ChevronRight,
    TrendingUp,
    AlertCircle,
    UserCircle2,
    Activity,
    Baby,
    HeartPulse,
    ClipboardCheck
} from "lucide-react"
import { cn } from "@/lib/utils"
import { getDeptPatients } from "@/lib/data/seed-helpers"

const PHASES = ["Pre-op Clinic", "Holding / Block Room", "Intra-op", "PACU / Recovery"]

function buildPatientJourney() {
    const pts = getDeptPatients('anesthesia', 4)
    return [
        { name: pts[0].name, mrn: pts[0].id, phase: "Intra-op", room: "OT-2", status: "Stable", info: "ASA II • GA", time: "45m" },
        { name: pts[1].name, mrn: pts[1].id, phase: "PACU / Recovery", room: "Bed 4", status: "Awake", info: "Pain Managed", time: "12m" },
        { name: pts[2].name, mrn: pts[2].id, phase: "Holding / Block Room", room: "Block 1", status: "Ready", info: "Airway High Risk", time: "5m" },
        { name: pts[3].name, mrn: pts[3].id, phase: "Pre-op Clinic", room: "Clinic 3", status: "Assessment", info: "DM • HTN", time: "22m" },
    ]
}

const PERFORMANCE = [
    { label: "PACU Turnover", value: "42m", trend: "-5m", status: "Good" },
    { label: "FCOST (Anes)", value: "91%", trend: "+2%", status: "On-Target" },
    { label: "Block Room Util", value: "76%", trend: "-4%", status: "At Target" },
]

export default function AnesthesiaPage() {
    const [activePhase, setActivePhase] = useState("Intra-op")
    const [PATIENT_JOURNEY, setPatientJourney] = useState<any[]>([])

    useEffect(() => {
        setPatientJourney(buildPatientJourney())
    }, [])

    return (
        <div className="min-h-screen bg-[#FDFCFB] p-8">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="p-2 bg-[#FFCDA2]/20 rounded-lg text-[#2D2D2D]">
                            <Thermometer size={20} />
                        </div>
                        <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Anesthesia & Perioperative Journey</h1>
                    </div>
                    <p className="text-sm text-[#B8A99A] font-medium tracking-wide uppercase">Phase-to-Phase Clinical Surveillance</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B8A99A]" />
                        <input
                            type="text"
                            placeholder="Find Patient or CRNA..."
                            className="h-12 bg-white border border-[#B8A99A]/10 rounded-2xl pl-11 pr-4 text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[#FFCDA2]"
                        />
                    </div>
                    <button className="h-12 px-6 bg-[#2D2D2D] text-white rounded-2xl flex items-center gap-2 hover:bg-black transition-all shadow-lg active:scale-95">
                        <Plus size={18} />
                        <span className="text-sm font-bold text-nowrap">Assessment</span>
                    </button>
                </div>
            </header>

            {/* Performance KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
                {PERFORMANCE.map((kpi, i) => (
                    <div key={i} className="bg-white p-6 rounded-[32px] border border-[#B8A99A]/10 shadow-sm flex flex-col group hover:shadow-md transition-all">
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">{kpi.label}</h4>
                            <div className={cn(
                                "text-[9px] font-black px-2 py-0.5 rounded-full uppercase",
                                kpi.status === "Good" ? "bg-[#7FB685]/10 text-[#7FB685]" : "bg-[#FFCDA2]/10 text-[#A67C52]"
                            )}>
                                {kpi.status}
                            </div>
                        </div>
                        <div className="flex items-baseline gap-3">
                            <p className="text-3xl font-serif font-black text-[#2D2D2D]">{kpi.value}</p>
                            <span className={cn(
                                "text-xs font-bold",
                                kpi.trend.startsWith('+') ? "text-[#7FB685]" : "text-[#FF9B85]"
                            )}>{kpi.trend} vs avg</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Journey Board */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Phase Tabs */}
                    <div className="flex bg-white p-2 rounded-[24px] border border-[#B8A99A]/10 shadow-sm">
                        {PHASES.map((phase) => (
                            <button
                                key={phase}
                                onClick={() => setActivePhase(phase)}
                                className={cn(
                                    "flex-1 h-12 rounded-[18px] text-[10px] font-black uppercase tracking-wider transition-all",
                                    activePhase === phase
                                        ? "bg-[#2D2D2D] text-white shadow-md"
                                        : "text-[#B8A99A] hover:bg-[#FDFCFB]/50 hover:text-[#2D2D2D]"
                                )}
                            >
                                {phase}
                            </button>
                        ))}
                    </div>

                    <div className="bg-white rounded-[40px] border border-[#B8A99A]/10 shadow-sm overflow-hidden">
                        <div className="p-8 border-b border-[#B8A99A]/10 flex items-center justify-between bg-[#FDFCFB]/50">
                            <div>
                                <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">{activePhase} Pool</h3>
                                <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-widest mt-1">Active Monitoring</p>
                            </div>
                            <UserCircle2 size={24} className="text-[#B8A99A]" />
                        </div>

                        <div className="divide-y divide-[#B8A99A]/5">
                            {PATIENT_JOURNEY.filter(p => p.phase === activePhase).length > 0 ? (
                                PATIENT_JOURNEY.filter(p => p.phase === activePhase).map((p, i) => (
                                    <div key={i} className="p-8 hover:bg-[#FFF8F0]/30 transition-all cursor-pointer group">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                            <div className="flex items-center gap-6">
                                                <div className="h-14 w-14 shrink-0 rounded-2xl bg-[#FFCDA2]/20 flex items-center justify-center font-serif font-bold text-[#2D2D2D]">
                                                    {p.name.split(' ').map((n: string) => n[0]).join('')}
                                                </div>
                                                <div>
                                                    <h4 className="text-lg font-bold text-[#2D2D2D] group-hover:text-[#FF9B85] transition-colors">{p.name}</h4>
                                                    <p className="text-[10px] text-[#B8A99A] font-black uppercase tracking-widest">{p.mrn} • {p.room}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-8">
                                                <div>
                                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">Anes Plan / Info</p>
                                                    <p className="text-xs font-bold text-[#2D2D2D]">{p.info}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">Time in Phase</p>
                                                    <div className="flex items-center gap-2 justify-end">
                                                        <Clock size={12} className="text-[#B8A99A]" />
                                                        <span className="text-xs font-black text-[#2D2D2D]">{p.time}</span>
                                                    </div>
                                                </div>
                                                <div className={cn(
                                                    "h-10 w-10 rounded-full flex items-center justify-center transition-all",
                                                    p.status === "Ready" ? "bg-[#7FB685]/10 text-[#7FB685]" :
                                                        p.status === "Stable" ? "bg-blue-50 text-blue-500" : "bg-[#FFCDA2]/10 text-[#A67C52]"
                                                )}>
                                                    <ChevronRight size={18} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-12 text-center">
                                    <p className="text-sm font-medium text-[#B8A99A]">No active patients in this phase.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Safety & Checklist Sidebar */}
                <div className="space-y-8">
                    {/* Airway Alert Card */}
                    <div className="bg-[#2D2D2D] rounded-[40px] p-8 text-white relative overflow-hidden shadow-2xl">
                        <AlertCircle className="absolute -top-4 -left-4 w-32 h-32 text-red-500/10" />
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-red-500 rounded-xl">
                                    <HeartPulse size={18} className="text-white" />
                                </div>
                                <h3 className="text-lg font-serif font-bold">Crucial Safety</h3>
                            </div>
                            <div className="space-y-4">
                                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl group cursor-pointer hover:bg-white/10 transition-all">
                                    <p className="text-[10px] font-black text-[#FF9B85] uppercase tracking-widest mb-1">High Risk Airway</p>
                                    <p className="text-sm font-medium">{PATIENT_JOURNEY[2]?.name || "Loading..."} ({PATIENT_JOURNEY[2]?.mrn})</p>
                                    <p className="text-[10px] text-white/40 mt-1 uppercase">Grade 3 Intubation Prev.</p>
                                </div>
                                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl group cursor-pointer hover:bg-white/10 transition-all">
                                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Blood Request</p>
                                    <p className="text-sm font-medium">OT-4 Trauma Case</p>
                                    <p className="text-[10px] text-white/40 mt-1 uppercase">4 units crossmatched</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Checklists Card */}
                    <div className="bg-white rounded-[40px] p-8 border border-[#B8A99A]/10 shadow-sm">
                        <h3 className="text-lg font-serif font-bold text-[#2D2D2D] mb-6">Perioperative Tasks</h3>
                        <div className="space-y-3">
                            {[
                                { label: "Pre-op Consents", pending: 2, icon: ClipboardCheck },
                                { label: "PACU Handover", pending: 1, icon: Baby },
                                { label: "IV-PO Bridge", pending: 14, icon: Activity }
                            ].map((task, i) => (
                                <button key={i} className="w-full h-14 bg-[#FDFCFB] border border-[#B8A99A]/10 rounded-2xl flex items-center justify-between px-6 hover:bg-white hover:shadow-md transition-all active:scale-95">
                                    <div className="flex items-center gap-3">
                                        <task.icon size={18} className="text-[#B8A99A]" />
                                        <span className="text-xs font-bold text-[#2D2D2D]">{task.label}</span>
                                    </div>
                                    <span className="text-[10px] font-black bg-[#FFCDA2]/30 text-[#2D2D2D] px-2 py-0.5 rounded-md">{task.pending}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
