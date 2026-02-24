"use client"

import { useState } from "react"
import {
    ShieldCheck,
    Search,
    Zap,
    AlertCircle,
    Leaf,
    ArrowRight,
    Info,
    CheckCircle2
} from "lucide-react"
import { cn } from "@/lib/utils"

const INTERACTIONS = [
    { drugs: ["Aspirin", "Warfarin"], severity: "Contraindicated", effect: "Potentiated Anticoagulation (Bleeding Risk)" },
    { drugs: ["Simvastatin", "Amlodipine"], severity: "Moderate", effect: "Increased Simvastatin concentration" },
    { drugs: ["Metformin", "Contrast Dye"], severity: "Severe", effect: "Risk of Lactic Acidosis" },
]

const FORMULARY = [
    { name: "Levofloxacin", category: "Fluoroquinolone", cost: "$$$", switchable: true, alternative: "Ciprofloxacin (Green Alternative)" },
    { name: "Meropenem", category: "Carbapenem", cost: "$$$$$", switchable: false, alternative: "Requires AMS Approval" },
    { name: "Pantoprazole", category: "PPI", cost: "$", switchable: true, alternative: "Omeprazole (Cost Save)" },
]

export default function DrugTherapyOptimizer() {
    const [selectedDrugs, setSelectedDrugs] = useState<string[]>([])
    const [searchQuery, setSearchQuery] = useState("")

    const checkInteraction = () => {
        // Mock logic
        return INTERACTIONS.filter(inter =>
            selectedDrugs.every(drug => inter.drugs.includes(drug))
        )
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
            {/* Interaction Checker */}
            <div className="bg-white rounded-[40px] border border-[#B8A99A]/10 p-10 shadow-[0_4px_40px_rgba(0,0,0,0.03)] flex flex-col justify-between">
                <div>
                    <div className="flex items-center gap-4 mb-10">
                        <div className="h-14 w-14 rounded-2xl bg-[#FF9B85]/10 text-[#FF9B85] flex items-center justify-center">
                            <ShieldCheck size={28} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-serif font-bold text-[#2D2D2D]">Interaction Matrix</h3>
                            <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-[0.2em] mt-1">Safety First Protocol</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="flex flex-wrap gap-2">
                            {["Aspirin", "Warfarin", "Metformin", "Simvastatin", "Amlodipine"].map(drug => (
                                <button
                                    key={drug}
                                    onClick={() => setSelectedDrugs(prev =>
                                        prev.includes(drug) ? prev.filter(d => d !== drug) : [...prev, drug]
                                    )}
                                    className={cn(
                                        "px-4 h-10 rounded-xl text-xs font-bold transition-all border",
                                        selectedDrugs.includes(drug)
                                            ? "bg-[#2D2D2D] text-white border-transparent shadow-lg scale-105"
                                            : "bg-[#FDFCFB] text-[#B8A99A] border-[#B8A99A]/10 hover:border-[#FFCDA2]"
                                    )}
                                >
                                    {drug} {selectedDrugs.includes(drug) && "×"}
                                </button>
                            ))}
                        </div>

                        {selectedDrugs.length > 1 ? (
                            <div className="mt-8 space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
                                {INTERACTIONS.find(i => selectedDrugs.includes(i.drugs[0]) && selectedDrugs.includes(i.drugs[1])) ? (
                                    <div className="p-6 rounded-3xl bg-[#FF9B85]/5 border border-[#FF9B85]/20 flex items-start gap-4">
                                        <AlertCircle className="text-[#FF9B85] mt-1" size={24} />
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-black uppercase text-[#FF9B85] tracking-widest">High Risk Interaction</span>
                                                <span className="h-1 w-1 rounded-full bg-[#B8A99A]/30" />
                                                <span className="text-[10px] font-bold text-[#B8A99A]">Contraindicated</span>
                                            </div>
                                            <p className="text-sm font-bold text-[#2D2D2D] mt-2">Potentiated Anticoagulation</p>
                                            <p className="text-xs text-[#B8A99A] mt-1 leading-relaxed">Concurrent use significantly increases bleeding risk. Suggest alternative pain management.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-6 rounded-3xl bg-[#7FB685]/5 border border-[#7FB685]/20 flex items-center gap-4">
                                        <CheckCircle2 className="text-[#7FB685]" size={24} />
                                        <p className="text-xs font-bold text-[#2D2D2D]">No known interactions found for this combination.</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="mt-8 p-12 rounded-3xl border-2 border-dashed border-[#B8A99A]/10 flex flex-col items-center justify-center text-center opacity-50">
                                <Zap size={32} className="text-[#B8A99A] mb-4" />
                                <p className="text-xs font-medium text-[#B8A99A]">Select 2 or more drugs to check for clinical interactions.</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-10 p-5 rounded-2xl bg-[#FDFCFB] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Info size={16} className="text-[#B8A99A]" />
                        <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">Database v2.4 (2026)</span>
                    </div>
                    <button className="text-xs font-black text-[#FF9B85] uppercase tracking-widest hover:underline transition-all">Report Feedback</button>
                </div>
            </div>

            {/* Formulary Browser */}
            <div className="bg-[#FDFCFB] rounded-[40px] border border-[#B8A99A]/10 p-10 flex flex-col shadow-[0_4px_30px_rgba(0,0,0,0.02)]">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-[#FFCDA2]/20 text-[#2D2D2D] flex items-center justify-center">
                            <Leaf size={28} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-serif font-bold text-[#2D2D2D]">Formulary Browser</h3>
                            <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-[0.2em] mt-1">Green Prescribing Alternatives</p>
                        </div>
                    </div>
                </div>

                <div className="relative mb-8">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B8A99A]" />
                    <input
                        type="text"
                        placeholder="Search by name, indication, or class..."
                        className="w-full h-14 bg-white border border-[#B8A99A]/10 rounded-2xl pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFCDA2]"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="flex-1 space-y-4">
                    {FORMULARY.map((drug, i) => (
                        <div
                            key={i}
                            className="p-6 bg-white rounded-3xl border border-[#B8A99A]/5 shadow-sm hover:translate-y-[-2px] transition-all group"
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex flex-col">
                                    <span className="text-sm font-bold text-[#2D2D2D]">{drug.name}</span>
                                    <span className="text-[10px] font-medium text-[#B8A99A] uppercase mt-0.5">{drug.category}</span>
                                </div>
                                <span className="text-xs font-bold text-[#FF9B85]">{drug.cost}</span>
                            </div>

                            {drug.switchable && (
                                <div className="mt-3 p-3 rounded-xl bg-[#7FB685]/5 border border-[#7FB685]/20 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Zap size={14} className="text-[#7FB685]" />
                                        <span className="text-[10px] font-bold text-[#7FB685] uppercase tracking-widest">{drug.alternative}</span>
                                    </div>
                                    <button className="h-6 px-3 bg-[#7FB685] text-white rounded-lg text-[10px] font-bold hover:scale-105 transition-all">Switch</button>
                                </div>
                            )}

                            {!drug.switchable && (
                                <div className="mt-3 p-3 rounded-xl bg-[#FF9B85]/5 border border-[#FF9B85]/20 flex items-center gap-2">
                                    <AlertCircle size={14} className="text-[#FF9B85]" />
                                    <span className="text-[10px] font-bold text-[#FF9B85] uppercase tracking-widest">{drug.alternative}</span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <button className="mt-8 flex items-center justify-center gap-3 text-xs font-black text-[#2D2D2D] uppercase tracking-widest group">
                    View Full P&T Approved List <ArrowRight size={16} className="group-hover:translate-x-1 transition-all" />
                </button>
            </div>
        </div>
    )
}
