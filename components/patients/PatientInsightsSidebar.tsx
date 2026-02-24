"use client"

import { useState, useEffect } from "react"
import {
    Activity,
    AlertTriangle,
    Users,
    ChevronLeft,
    ChevronRight,
    TrendingUp,
    Clock,
    Zap,
    HeartPulse,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
import { getDeptPatients } from "@/lib/data/seed-helpers"

export function PatientInsightsSidebar() {
    const [isOpen, setIsOpen] = useState(false)
    const [stats, setStats] = useState<any>({ Inpatient: 0, Outpatient: 0, Emergency: 0, Total: 0 })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchStats() {
            try {
                setLoading(true)
                const { data, error } = await supabase
                    .from('patients' as any)
                    .select('type')

                if (error) throw error

                const counts = (data as any[]).reduce((acc: any, curr: any) => {
                    acc[curr.type] = (acc[curr.type] || 0) + 1
                    acc.Total += 1
                    return acc
                }, { Inpatient: 0, Outpatient: 0, Emergency: 0, Total: 0 })

                setStats(counts)
            } catch (err) {
                console.error("Error fetching census stats:", err)
            } finally {
                setLoading(false)
            }
        }
        fetchStats()
    }, [])

    return (
        <div className={cn(
            "fixed right-0 top-0 h-full z-40 transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]",
            isOpen ? "w-[420px]" : "w-0"
        )}>
            {/* The Tab Handle */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "absolute left-[-48px] top-1/2 -translate-y-1/2 h-48 w-12 bg-[#2D2D2D] text-[#FFCDA2] rounded-l-[24px] shadow-2xl flex flex-col items-center justify-center gap-6 group hover:bg-black transition-all",
                    !isOpen && "left-[-40px] opacity-90 hover:left-[-48px] hover:opacity-100"
                )}
            >
                <div className="flex flex-col items-center gap-1">
                    <div className={cn("transition-transform duration-500", isOpen ? "" : "rotate-180")}>
                        <ChevronRight size={20} />
                    </div>
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] [writing-mode:vertical-lr] rotate-180">
                    Insights
                </span>
                <div className="h-2 w-2 rounded-full bg-coral-500 animate-pulse" />
            </button>

            {/* Sidebar Content */}
            <div className="w-[420px] h-full bg-white border-l border-[#B8A99A]/10 shadow-[-10px_0_40px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col">

                {/* Header */}
                <div className="p-10 bg-[#FDFCFB]/80 border-b border-[#B8A99A]/10">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="h-10 w-10 rounded-xl bg-charcoal text-[#FFCDA2] flex items-center justify-center shadow-lg">
                            <Activity size={20} />
                        </div>
                        <h2 className="text-xl font-serif font-bold text-[#2D2D2D]">Clinical Command</h2>
                    </div>
                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Real-time Patient Census & Intelligence</p>
                </div>

                <div className="flex-1 overflow-y-auto p-10 space-y-12 scrollbar-hide">

                    {/* Live Census Section */}
                    <section className="space-y-6">
                        <div className="flex justify-between items-end">
                            <h3 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest flex items-center gap-2">
                                <Users size={14} className="text-[#FF9B85]" /> Current Census
                            </h3>
                            {loading && <Loader2 className="animate-spin text-[#FFCDA2]" size={14} />}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { label: "Inpatient", value: stats.Inpatient, color: "text-blue-500", bg: "bg-blue-50" },
                                { label: "Outpatient", value: stats.Outpatient, color: "text-emerald-500", bg: "bg-emerald-50" },
                                { label: "Emergency", value: stats.Emergency, color: "text-coral-500", bg: "bg-coral-50" },
                                { label: "Total Active", value: stats.Total, color: "text-amber-500", bg: "bg-amber-50" }
                            ].map((item) => (
                                <div key={item.label} className={cn("p-6 rounded-3xl border border-[#B8A99A]/10 transition-all hover:border-[#FFCDA2] group", item.bg)}>
                                    <p className="text-[8px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">{item.label}</p>
                                    <p className={cn("text-3xl font-black transition-transform group-hover:scale-110", item.color)}>{item.value}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* High Priority Alerts */}
                    <section className="space-y-6">
                        <h3 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest flex items-center gap-2">
                            <AlertTriangle size={14} className="text-red-500" /> High-Risk Alerts
                        </h3>
                        <div className="space-y-4">
                            {(() => {
                                const alertPts = getDeptPatients('emergency', 3)
                                const tags = ["TACHYCARDIA", "HYPOTENSION", "O2 DESATURATION"]
                                const times = ["2m ago", "14m ago", "28m ago"]
                                const levels: string[] = ["critical", "warning", "critical"]
                                return alertPts.map((p, i) => ({ name: p.name, tag: tags[i], time: times[i], level: levels[i] }))
                            })().map((alert, i) => (
                                <div key={i} className="bg-white p-5 rounded-[24px] border border-[#B8A99A]/10 flex items-center gap-4 group cursor-pointer hover:shadow-md transition-all">
                                    <div className={cn(
                                        "h-10 w-10 rounded-full flex items-center justify-center",
                                        alert.level === "critical" ? "bg-red-50 text-red-500" : "bg-amber-50 text-amber-500"
                                    )}>
                                        <HeartPulse size={18} className={alert.level === "critical" ? "animate-pulse" : ""} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-bold text-[#2D2D2D]">{alert.name}</p>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className={cn(
                                                "text-[8px] font-black px-1.5 py-0.5 rounded",
                                                alert.level === "critical" ? "bg-red-500 text-white" : "bg-amber-500 text-white"
                                            )}>{alert.tag}</span>
                                            <span className="text-[8px] font-bold text-[#B8A99A] flex items-center gap-1">
                                                <Clock size={8} /> {alert.time}
                                            </span>
                                        </div>
                                    </div>
                                    <ChevronRight size={16} className="text-[#B8A99A] group-hover:translate-x-1 transition-transform" />
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* System Trends */}
                    <section className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Efficiency Trends</h3>
                            <TrendingUp size={14} className="text-emerald-500" />
                        </div>
                        <div className="p-8 rounded-[32px] bg-charcoal text-white relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12 group-hover:rotate-0 transition-transform">
                                <Zap size={80} />
                            </div>
                            <p className="text-[8px] font-black text-white/50 uppercase tracking-widest mb-1">Avg. Wait Time (ED)</p>
                            <h4 className="text-4xl font-black text-[#FFCDA2] mb-4">18<span className="text-xs ml-1 text-white/50">min</span></h4>
                            <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-400">
                                <TrendingUp size={12} /> 12% faster than yesterday
                            </div>
                        </div>
                    </section>

                </div>

                {/* Footer Actions */}
                <div className="p-10 border-t border-[#B8A99A]/10 bg-[#FDFCFB]/50">
                    <button className="h-14 w-full rounded-2xl bg-white border border-[#B8A99A]/20 text-[#2D2D2D] text-sm font-bold flex items-center justify-center gap-3 hover:bg-white/80 hover:shadow-inner transition-all">
                        Generate System Census Report
                    </button>
                </div>
            </div>
        </div>
    )
}
