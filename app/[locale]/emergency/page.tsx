"use client"

import { useState } from "react"
import {
    ShieldAlert,
    Activity,
    Clock,
    Users,
    Search,
    Plus,
    ChevronRight,
    TrendingUp,
    AlertCircle,
    Map
} from "lucide-react"
import { cn } from "@/lib/utils"
import TriageBoard from "@/components/emergency/TriageBoard"

const ED_ZONES = [
    { name: "Resuscitation (Resus)", zones: "1-4", active: 3, capacity: 4, waiting: 1, alert: "High Pressure", color: "bg-red-500" },
    { name: "Majors", zones: "5-24", active: 18, capacity: 20, waiting: 5, alert: "Steady", color: "bg-[#FFCDA2]" },
    { name: "Minors / Fast Track", zones: "25-40", active: 8, capacity: 16, waiting: 2, alert: "Optimal", color: "bg-[#7FB685]" },
    { name: "Ambulance Offload", zones: "Bay A-F", active: 4, capacity: 6, waiting: 0, alert: "Steady", color: "bg-blue-400" },
]

const ALERTS = [
    { type: "Breach", msg: "Door-to-Doc > 30m in Resus Bed 2", time: "2m ago", priority: "High" },
    { type: "Protocol", msg: "Stroke Door-to-CT clock at 22m", time: "Live", priority: "Critical" },
    { type: "Boarding", msg: "Boarder in ED > 6h waiting for ICU", time: "12m ago", priority: "Medium" },
]

export default function EmergencyPage() {
    const [selectedZone, setSelectedZone] = useState<string | null>(null)

    return (
        <div className="min-h-screen bg-[#FDFCFB] p-8">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="p-2 bg-[#FF9B85]/10 rounded-lg text-[#FF9B85]">
                            <ShieldAlert size={20} />
                        </div>
                        <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Emergency Command Center</h1>
                    </div>
                    <p className="text-sm text-[#B8A99A] font-medium tracking-wide uppercase">Real-Time Patient Flow & Triage Control</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B8A99A]" />
                        <input
                            type="text"
                            placeholder="Find Patient or Bed..."
                            className="h-12 bg-white border border-[#B8A99A]/10 rounded-2xl pl-11 pr-4 text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[#FFCDA2]"
                        />
                    </div>
                    <button className="h-12 px-6 bg-[#2D2D2D] text-white rounded-2xl flex items-center gap-2 hover:bg-black transition-all shadow-lg active:scale-95">
                        <Plus size={18} />
                        <span className="text-sm font-bold text-nowrap">New Triage</span>
                    </button>
                </div>
            </header>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {[
                    { label: "Triage Mix", value: "34% High Acuity", sub: "ESI 1 & 2 Focus", icon: ShieldAlert, color: "text-red-500", bg: "bg-red-50" },
                    { label: "Avg Wait Time", value: "24m", sub: "Door-to-Doctor", icon: Clock, color: "text-[#FF9B85]", bg: "bg-[#FF9B85]/10" },
                    { label: "ED Boarders", value: "8 Patients", sub: "Waiting for Wards", icon: Users, color: "text-[#B8A99A]", bg: "bg-[#B8A99A]/10" },
                    { label: "Census Pressure", value: "Extremely High", sub: "92% Capacity", icon: TrendingUp, color: "text-[#FFCDA2]", bg: "bg-[#FFCDA2]/10" },
                ].map((kpi, i) => (
                    <div key={i} className="bg-white p-6 rounded-[32px] border border-[#B8A99A]/10 shadow-[0_4px_24px_rgba(0,0,0,0.02)] group hover:shadow-md transition-all">
                        <div className="flex items-center justify-between mb-4">
                            <div className={cn("p-3 rounded-2xl", kpi.bg)}>
                                <kpi.icon size={22} className={kpi.color} />
                            </div>
                            <Activity size={16} className="text-[#B8A99A]/30" />
                        </div>
                        <h4 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">{kpi.label}</h4>
                        <p className="text-xl font-serif font-black text-[#2D2D2D]">{kpi.value}</p>
                        <p className="text-[10px] text-[#B8A99A] mt-1 font-medium italic">{kpi.sub}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Main Flow Board (Kanban) */}
                <div className="lg:col-span-3 h-full">
                    <TriageBoard />
                </div>

                {/* Intelligence & Alerts Sidebar */}
                <div className="space-y-8">
                    {/* Real-time Monitor Alerts */}
                    <div className="bg-[#2D2D2D] rounded-[40px] p-8 text-white shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF9B85]/10 rounded-full -translate-y-16 translate-x-16 blur-3xl" />

                        <div className="flex items-center gap-3 mb-6">
                            <AlertCircle className="text-[#FF9B85]" size={20} />
                            <h3 className="text-lg font-serif font-bold">Flow Breaches</h3>
                        </div>

                        <div className="space-y-6">
                            {ALERTS.map((alert, i) => (
                                <div key={i} className="group cursor-pointer">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className={cn(
                                            "text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter",
                                            alert.priority === "Critical" ? "bg-red-500 text-white" : "bg-white/10 text-white/70"
                                        )}>
                                            {alert.type}
                                        </span>
                                        <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">{alert.time}</span>
                                    </div>
                                    <p className="text-sm font-medium leading-snug group-hover:text-[#FF9B85] transition-colors">{alert.msg}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 pt-8 border-t border-white/10 flex items-center justify-between">
                            <div>
                                <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[3px] mb-1">Triage ROI</h4>
                                <p className="text-2xl font-serif font-black">94.2%</p>
                            </div>
                            <div className="h-10 w-24 flex items-end gap-1">
                                {[30, 45, 35, 60, 55, 75, 65].map((h, i) => (
                                    <div key={i} className="flex-1 bg-[#FF9B85]/30 rounded-t-sm" style={{ height: `${h}%` }} />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Quick Link Card */}
                    <div className="bg-[#FF9B85]/20 rounded-[40px] p-8 border border-[#FF9B85]/20">
                        <h4 className="text-xs font-black text-[#2D2D2D] uppercase tracking-widest mb-4">Disposition Routing</h4>
                        <div className="space-y-3">
                            {[
                                { label: "Request ICU Admit", count: 2 },
                                { label: "OT Emergency List", count: 1 },
                                { label: "Ward Bed Requests", count: 14 }
                            ].map((item, i) => (
                                <button key={i} className="w-full h-12 bg-white rounded-2xl border border-[#FF9B85]/10 flex items-center justify-between px-6 hover:shadow-md active:scale-95 transition-all">
                                    <span className="text-xs font-bold text-[#2D2D2D]">{item.label}</span>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-black bg-[#FF9B85]/10 text-[#FF9B85] px-2 py-0.5 rounded-full">{item.count}</span>
                                        <ChevronRight size={14} className="text-[#FF9B85]" />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
