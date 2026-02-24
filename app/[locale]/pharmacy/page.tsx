"use client"

import { useState } from "react"
import {
    Activity,
    Package,
    FlaskConical,
    BarChart3,
    Plus,
    Search
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import PharmacyInventory from "@/components/inventory/PharmacyInventory"
import ClinicalDashboard from "@/components/pharmacy/ClinicalDashboard"
import DrugTherapyOptimizer from "@/components/pharmacy/DrugTherapyOptimizer"
import CompoundingQueue from "@/components/pharmacy/CompoundingQueue"
import PharmacyAnalytics from "@/components/pharmacy/PharmacyAnalytics"

const TABS = [
    { id: "clinical", name: "Clinical Dashboard", icon: Activity },
    { id: "inventory", name: "Inventory", icon: Package },
    { id: "manufacturing", name: "Manufacturing", icon: FlaskConical },
    { id: "analytics", name: "Analytics", icon: BarChart3 },
]

export default function PharmacyPage() {
    const [activeTab, setActiveTab] = useState("clinical")

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-serif font-bold text-[#2D2D2D]">Pharmacy Command Center</h1>
                    <p className="text-[#B8A99A] mt-1 text-sm font-medium uppercase tracking-[0.1em]">Clinical Intelligence & Supply Chain</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B8A99A] group-focus-within:text-[#FF9B85] transition-colors" />
                        <input
                            type="text"
                            placeholder="Global Drug/Patient Search..."
                            className="bg-white border border-[#B8A99A]/10 rounded-2xl pl-11 pr-4 h-12 text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[#FFCDA2]/50 shadow-sm"
                        />
                    </div>
                    <button
                        onClick={() => toast.info('New Prescription', { description: 'Prescription workflow coming soon. Use the Clinical Dashboard to review drug interactions.' })}
                        className="h-12 px-6 bg-[#2D2D2D] text-white rounded-2xl flex items-center gap-2 hover:bg-black transition-all shadow-lg active:scale-95"
                    >
                        <Plus size={18} />
                        <span className="text-sm font-bold">New Prescription</span>
                    </button>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex items-center gap-2 bg-[#FDFCFB]/50 p-1 rounded-[20px] border border-[#B8A99A]/10 w-fit">
                {TABS.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                            "flex items-center gap-2 px-6 h-11 rounded-[16px] text-sm font-bold transition-all",
                            activeTab === tab.id
                                ? "bg-[#FFCDA2] text-[#2D2D2D] shadow-sm"
                                : "text-[#B8A99A] hover:text-[#2D2D2D] hover:bg-white"
                        )}
                    >
                        <tab.icon size={18} />
                        {tab.name}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="min-h-[600px]">
                {activeTab === "clinical" && (
                    <div className="space-y-8">
                        <ClinicalDashboard />
                        <DrugTherapyOptimizer />
                    </div>
                )}

                {activeTab === "inventory" && (
                    <div className="animate-in slide-in-from-bottom-4 duration-500">
                        <PharmacyInventory />
                    </div>
                )}

                {activeTab === "manufacturing" && (
                    <div className="animate-in slide-in-from-bottom-4 duration-500">
                        <CompoundingQueue />
                    </div>
                )}

                {activeTab === "analytics" && (
                    <div className="animate-in slide-in-from-bottom-4 duration-500">
                        <PharmacyAnalytics />
                    </div>
                )}
            </div>
        </div>
    )
}
