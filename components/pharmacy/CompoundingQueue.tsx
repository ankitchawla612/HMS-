"use client"

import { useState } from "react"
import {
    FlaskConical,
    Clock,
    AlertCircle,
    CheckCircle2,
    ChevronRight,
    Thermometer,
    Droplets,
    ShieldAlert,
    History
} from "lucide-react"
import { cn } from "@/lib/utils"

import { getDeptPatients } from "@/lib/data/seed-helpers"

const PATIENTS = getDeptPatients('oncology', 3)
const COMPOUNDING_QUEUE = [
    { id: "IV-501", patient: PATIENTS[0]?.name || "Patient A", items: ["Vancomycin 1g", "NS 250ml"], status: "In-Progress", startTime: "10:15", type: "Admixture" },
    { id: "TPN-202", patient: PATIENTS[1]?.name || "Patient B", items: ["Neonatal TPN", "Lipids"], status: "Waiting", startTime: "10:45", type: "TPN" },
    { id: "CH-303", patient: PATIENTS[2]?.name || "Patient C", items: ["5-FU 2400mg", "Oxaliplatin"], status: "Quality Check", startTime: "09:30", type: "Chemo" },
]

export default function CompoundingQueue() {
    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Aseptic Suite Monitoring */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: "Cleanroom Temp", value: "19.2°C", icon: Thermometer, status: "Normal" },
                    { label: "Humidity", value: "45%", icon: Droplets, status: "Normal" },
                    { label: "Pressure Diff", value: "+12 Pa", icon: ShieldAlert, status: "Warning" },
                ].map((stat, i) => (
                    <div key={i} className="bg-white rounded-[24px] border border-[#B8A99A]/10 p-6 shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-xl bg-[#FDFCFB] flex items-center justify-center text-[#B8A99A]">
                                <stat.icon size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest leading-none">{stat.label}</p>
                                <p className="text-lg font-bold text-[#2D2D2D] mt-1">{stat.value}</p>
                            </div>
                        </div>
                        <span className={cn(
                            "text-[8px] font-black px-2 py-0.5 rounded-full uppercase",
                            stat.status === "Warning" ? "bg-[#FF9B85]/10 text-[#FF9B85]" : "bg-[#7FB685]/10 text-[#7FB685]"
                        )}>
                            {stat.status}
                        </span>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Main Queue */}
                <div className="lg:col-span-3 space-y-6">
                    <div className="bg-white rounded-[32px] border border-[#B8A99A]/10 p-8 shadow-[0_4px_30px_rgba(0,0,0,0.02)]">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-[#2D2D2D] text-white flex items-center justify-center">
                                    <FlaskConical size={24} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-serif font-bold text-[#2D2D2D]">Technical Services Queue</h2>
                                    <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-widest mt-1">Sterile & Extemporaneous Batches</p>
                                </div>
                            </div>
                            <button className="h-10 px-6 bg-[#FFCDA2] text-[#2D2D2D] rounded-xl text-xs font-bold hover:bg-[#FFB97D] transition-all">
                                New Batch Order
                            </button>
                        </div>

                        <div className="space-y-4">
                            {COMPOUNDING_QUEUE.map((item, i) => (
                                <div key={i} className="p-6 rounded-3xl border border-[#B8A99A]/5 bg-[#FDFCFB]/50 hover:bg-white hover:shadow-lg transition-all group flex items-center justify-between">
                                    <div className="flex items-center gap-6">
                                        <div className="flex flex-col items-center gap-1">
                                            <span className="text-[10px] font-black text-[#B8A99A] uppercase">{item.startTime}</span>
                                            <div className={cn(
                                                "h-12 w-12 rounded-full flex items-center justify-center font-bold text-lg",
                                                item.type === "Chemo" ? "bg-[#FF9B85]/20 text-[#FF9B85]" : "bg-[#FFCDA2]/20 text-[#2D2D2D]"
                                            )}>
                                                {item.type[0]}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-bold text-[#2D2D2D]">{item.patient}</span>
                                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-[#B8A99A]/10 text-[#B8A99A] font-bold uppercase">{item.id}</span>
                                            </div>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {item.items.map((ing, j) => (
                                                    <span key={j} className="text-[10px] font-medium text-[#B8A99A] bg-white px-2 py-1 rounded-lg border border-[#B8A99A]/5">{ing}</span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-8">
                                        <div className="flex flex-col items-end gap-1">
                                            <span className={cn(
                                                "text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest",
                                                item.status === "In-Progress" ? "bg-[#FFCDA2] text-[#2D2D2D]" :
                                                    item.status === "Quality Check" ? "bg-[#7FB685] text-white" : "bg-[#B8A99A]/10 text-[#B8A99A]"
                                            )}>
                                                {item.status}
                                            </span>
                                            {item.status === "Quality Check" && (
                                                <span className="text-[10px] text-[#7FB685] font-bold flex items-center gap-1">
                                                    <CheckCircle2 size={10} /> Pharmacist Approval Pending
                                                </span>
                                            )}
                                        </div>
                                        <button className="h-10 w-10 rounded-full bg-white shadow-sm border border-[#B8A99A]/10 flex items-center justify-center text-[#B8A99A] group-hover:text-[#2D2D2D] transition-all">
                                            <ChevronRight size={20} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sidebar - Checklists & Safety */}
                <div className="space-y-8">
                    <div className="bg-[#2D2D2D] rounded-[32px] p-8 text-white shadow-xl">
                        <div className="flex items-center gap-3 mb-6">
                            <Clock size={20} className="text-[#FFCDA2]" />
                            <h3 className="text-lg font-serif font-bold">Aseptic Checklist</h3>
                        </div>
                        <ul className="space-y-4">
                            {[
                                "Personal Protective Equipment",
                                "Hand Hygiene Protocol",
                                "Workstation Sanitization",
                                "Formula Verification",
                                "Label Accuracy Check",
                            ].map((task, i) => (
                                <li key={task} className="flex items-center gap-3">
                                    <div className="h-5 w-5 rounded-md border-2 border-white/20 flex items-center justify-center shrink-0">
                                        {i < 3 && <CheckCircle2 size={12} className="text-[#7FB685]" />}
                                    </div>
                                    <span className={cn("text-xs font-medium", i < 3 ? "text-white/50 line-through" : "text-white")}>{task}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-[#FFF8F0] border border-[#FFCDA2]/20 rounded-[32px] p-8">
                        <div className="flex items-center gap-3 mb-4">
                            <AlertCircle size={20} className="text-[#FF9B85]" />
                            <h4 className="text-xs font-black text-[#2D2D2D] uppercase tracking-widest">Stability Warning</h4>
                        </div>
                        <p className="text-[10px] text-[#B8A99A] leading-relaxed">
                            <strong>Note:</strong> 5-FU is stable for 48 hours at room temperature. Check expiry on IV bags immediately after compounding.
                        </p>
                        <button className="mt-6 w-full h-12 rounded-xl border border-[#B8A99A]/20 text-[10px] font-black text-[#2D2D2D] uppercase tracking-widest hover:bg-white transition-all">
                            View Stability Matrix
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
