"use client"

import { useState } from "react"
import {
    Activity,
    User,
    Clock,
    AlertTriangle,
    CheckCircle2,
    Calculator,
    Info,
    ChevronRight,
    ArrowRight,
    History
} from "lucide-react"
import { cn } from "@/lib/utils"

import { getDeptInpatients } from "@/lib/data/seed-helpers"

const MED_REC_QUEUE = getDeptInpatients('internal_medicine', 4).map((pt, i) => ({
    id: pt.id,
    name: pt.name,
    ward: pt.roomNumber ? `Ward ${pt.roomNumber.split('-')[0]}` : "Ward 5",
    status: ["Pending", "In-Review", "Completed", "Pending"][i] || "Pending",
    priority: ["High", "Critical", "Normal", "Emergency"][i] || "Normal",
    alerts: i === 0 ? ["Allergy: Penicillin"] : i === 1 ? ["High Dose Warning"] : i === 3 ? ["Interaction: Aspirin/Warfarin"] : []
}))

export default function ClinicalDashboard() {
    const [calcInputs, setCalcInputs] = useState({ wt: "", age: "", creatinine: "" })
    const [crClResult, setCrClResult] = useState<number | null>(null)

    const calculateCrCl = () => {
        const { wt, age, creatinine } = calcInputs
        if (wt && age && creatinine) {
            // Cockcroft-Gault Equation (simplified for demo)
            const result = ((140 - Number(age)) * Number(wt)) / (72 * Number(creatinine))
            setCrClResult(Math.round(result * 10) / 10)
        }
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Med-Rec Queue (Main Column) */}
            <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-[32px] border border-[#B8A99A]/10 p-8 shadow-[0_4px_30px_rgba(0,0,0,0.02)]">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-serif font-bold text-[#2D2D2D]">Ward Review Queue</h2>
                            <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-widest mt-1">Pending Med-Rec & Clinical Reviews</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-[#FF9B85] animate-pulse" />
                            <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest leading-none">Live Sync</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {MED_REC_QUEUE.map((pt, i) => (
                            <div
                                key={pt.id}
                                className="group flex items-center justify-between p-4 rounded-2xl border border-[#B8A99A]/5 hover:border-[#FFCDA2]/30 hover:bg-[#FFF8F0]/30 transition-all cursor-pointer"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-full bg-[#FFCDA2]/20 flex items-center justify-center font-serif font-bold text-[#2D2D2D]">
                                        {pt.name[0]}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-bold text-[#2D2D2D]">{pt.name}</span>
                                            <span className="px-2 py-0.5 rounded-full bg-[#F5F2EF] text-[10px] font-bold text-[#B8A99A]">{pt.id}</span>
                                        </div>
                                        <div className="flex items-center gap-3 mt-1">
                                            <span className="text-[10px] text-[#B8A99A] font-medium uppercase">{pt.ward}</span>
                                            {pt.alerts.length > 0 && (
                                                <span className="flex items-center gap-1 text-[10px] font-bold text-[#FF9B85]">
                                                    <AlertTriangle size={10} />
                                                    {pt.alerts.length} Alert{pt.alerts.length > 1 ? 's' : ''}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6">
                                    <div className="text-right flex flex-col items-end gap-1">
                                        <span className={cn(
                                            "text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest",
                                            pt.priority === "Critical" || pt.priority === "Emergency" ? "bg-[#FF9B85]/10 text-[#FF9B85]" : "bg-[#B8A99A]/10 text-[#B8A99A]"
                                        )}>
                                            {pt.priority}
                                        </span>
                                        <span className="text-[10px] text-[#B8A99A] font-medium uppercase flex items-center gap-1">
                                            <Clock size={10} /> 12m ago
                                        </span>
                                    </div>
                                    <ChevronRight className="text-[#B8A99A]/30 group-hover:text-[#2D2D2D] group-hover:translate-x-1 transition-all" size={20} />
                                </div>
                            </div>
                        ))}
                    </div>

                    <button className="w-full mt-6 py-4 rounded-2xl bg-[#FDFCFB] border border-dashed border-[#B8A99A]/20 text-[#B8A99A] text-xs font-bold hover:bg-[#FFF8F0] hover:text-[#2D2D2D] transition-all">
                        View All Active Admissions
                    </button>
                </div>

                {/* ADR Monitoring & Pharmacovigilance */}
                <div className="bg-[#FFF8F0]/30 rounded-[32px] border border-[#FFCDA2]/20 p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-10 w-10 rounded-xl bg-[#2D2D2D] text-white flex items-center justify-center">
                            <History size={20} />
                        </div>
                        <div>
                            <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">ADR Monitoring</h3>
                            <p className="text-[10px] text-[#B8A99A] font-medium uppercase tracking-widest">Pharmacovigilance Dashboard</p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-6 bg-white rounded-2xl shadow-sm border border-[#B8A99A]/10">
                        <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-full bg-[#FF9B85]/10 flex items-center justify-center text-[#FF9B85]">
                                <AlertTriangle size={18} />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-[#2D2D2D]">Unreported ADR Suspected</p>
                                <p className="text-xs text-[#B8A99A]">New rash reported for P-102 (Vancomycin started 2h ago)</p>
                            </div>
                        </div>
                        <button className="px-6 h-10 bg-[#FF9B85] text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#FF856A] transition-all shadow-lg active:scale-95">
                            Launch ADR Investigation
                        </button>
                    </div>
                </div>
            </div>

            {/* Dose Calculator & Insights (Sidebar Column) */}
            <div className="space-y-8">
                {/* Dose Optimizer Tool */}
                <div className="bg-[#2D2D2D] rounded-[32px] p-8 text-white shadow-xl">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="h-10 w-10 rounded-xl bg-[#FFCDA2] text-[#2D2D2D] flex items-center justify-center">
                            <Calculator size={20} />
                        </div>
                        <div>
                            <h3 className="text-xl font-serif font-bold">Dose Optimizer</h3>
                            <p className="text-[10px] text-[#B8A99A] font-medium uppercase tracking-widest">Renal & Weight Adjustments</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">Patient Weight (kg)</label>
                            <input
                                type="number"
                                value={calcInputs.wt}
                                onChange={(e) => setCalcInputs({ ...calcInputs, wt: e.target.value })}
                                className="w-full h-12 bg-white/10 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFCDA2] transition-all"
                                placeholder="e.g. 75"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">Age (years)</label>
                            <input
                                type="number"
                                value={calcInputs.age}
                                onChange={(e) => setCalcInputs({ ...calcInputs, age: e.target.value })}
                                className="w-full h-12 bg-white/10 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFCDA2] transition-all"
                                placeholder="e.g. 65"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">Serum Creatinine (mg/dL)</label>
                            <input
                                type="number"
                                value={calcInputs.creatinine}
                                onChange={(e) => setCalcInputs({ ...calcInputs, creatinine: e.target.value })}
                                className="w-full h-12 bg-white/10 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFCDA2] transition-all"
                                placeholder="e.g. 1.2"
                            />
                        </div>

                        <button
                            onClick={calculateCrCl}
                            className="w-full h-14 bg-[#FFCDA2] text-[#2D2D2D] rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#FFB97D] transition-all active:scale-95 shadow-lg mt-4"
                        >
                            Calculate CrCl (mL/min)
                        </button>

                        {crClResult !== null && (
                            <div className="mt-8 p-6 rounded-[24px] bg-white text-[#2D2D2D] animate-in zoom-in-95 duration-300">
                                <div className="text-center">
                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Calculated Clearance</p>
                                    <p className="text-5xl font-serif font-bold text-[#FF9B85] my-2">{crClResult}</p>
                                    <p className="text-xs font-bold text-[#B8A99A]">CrCl (Cockcroft-Gault)</p>
                                </div>
                                <div className="mt-6 pt-6 border-t border-[#B8A99A]/10 space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-6 w-6 rounded-full bg-[#FF9B85]/10 flex items-center justify-center text-[#FF9B85]">
                                            <AlertTriangle size={14} />
                                        </div>
                                        <p className="text-[10px] font-bold">Adjust Vancomycin: 500mg q24h</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="h-6 w-6 rounded-full bg-[#7FB685]/10 flex items-center justify-center text-[#7FB685]">
                                            <CheckCircle2 size={14} />
                                        </div>
                                        <p className="text-[10px] font-bold text-[#B8A99A]">Enoxaparin Prophylaxis: OK</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Stewardship Insights */}
                <div className="p-8 rounded-[32px] bg-[#FFF8F0] border border-[#FFCDA2]/20 space-y-6">
                    <h4 className="text-xs font-black text-[#2D2D2D] uppercase tracking-widest">Stewardship Alerts</h4>
                    <div className="space-y-4">
                        <div className="p-4 bg-white rounded-2xl shadow-sm border border-[#B8A99A]/10 flex items-start gap-3">
                            <Info size={16} className="text-[#FFCDA2] mt-0.5" />
                            <div>
                                <p className="text-xs font-bold text-[#2D2D2D]">IV-to-PO Candidate</p>
                                <p className="text-[10px] text-[#B8A99A] mt-1">P-101 (Levofloxacin) is tolerating clear fluids. Suggest switch.</p>
                            </div>
                        </div>
                    </div>
                    <button className="text-xs font-black text-[#FF9B85] uppercase tracking-widest flex items-center gap-2 group">
                        Enter AMS Portal <ArrowRight size={14} className="group-hover:translate-x-1 transition-all" />
                    </button>
                </div>
            </div>
        </div>
    )
}
