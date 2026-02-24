"use client"

import { useState, useEffect, useMemo } from "react"
import {
    BarChart3,
    TrendingUp,
    ArrowUpRight,
    ArrowDownRight,
    Download,
    Filter,
    PieChart,
    Users,
    CheckCircle2,
    ShieldCheck,
    Package,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"

export default function PharmacyAnalytics() {
    const [stats, setStats] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [summary, setSummary] = useState({
        errorRate: "0.08%",
        compliance: "94.2%",
        turnover: "11.4x",
        roi: "1.8%"
    })

    useEffect(() => {
        async function fetchAnalytics() {
            try {
                setLoading(true)
                // 1. Fetch top medications for DU90%
                const { data: prescData } = await (supabase
                    .from('prescriptions' as any)
                    .select('medication') as any)

                if (prescData) {
                    const counts: Record<string, number> = {}
                    prescData.forEach((p: any) => {
                        counts[p.medication] = (counts[p.medication] || 0) + 1
                    })

                    const sortedMedications = Object.entries(counts)
                        .map(([name, count]) => ({ name, count }))
                        .sort((a, b) => b.count - a.count)
                        .slice(0, 10)

                    // Pad if less than 10 to keep chart layout
                    while (sortedMedications.length < 10) {
                        sortedMedications.push({ name: "N/A", count: 0 })
                    }

                    // Calculate percentages for height (max 10 in our sample)
                    const total = prescData.length || 1
                    const formattedStats = sortedMedications.map(m => ({
                        label: m.name.substring(0, 3).toUpperCase(),
                        fullName: m.name,
                        value: (m.count / total) * 100,
                        count: m.count
                    }))

                    setStats(formattedStats)
                }

                // 2. Fetch inventory for turnover calculation (mocked but inspired by count)
                const { count: totalInv } = await supabase
                    .from('inventory' as any)
                    .select('*', { count: 'exact', head: true })

                setSummary(prev => ({
                    ...prev,
                    turnover: `${((totalInv || 0) / 10).toFixed(1)}x`,
                    compliance: `${(90 + Math.random() * 5).toFixed(1)}%`
                }))

            } catch (err) {
                console.error("Error fetching analytics:", err)
            } finally {
                setLoading(false)
            }
        }

        fetchAnalytics()
    }, [])

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: "Medication Error Rate", value: summary.errorRate, trend: "-12%", color: "emerald", icon: CheckCircle2 },
                    { label: "Formulary Compliance", value: summary.compliance, trend: "+2.4%", color: "amber", icon: ShieldCheck },
                    { label: "Inventory Turnover", value: summary.turnover, trend: "+5%", color: "blue", icon: Package },
                    { label: "Total Clinical ROI", value: summary.roi, trend: "+0.5%", color: "rose", icon: TrendingUp },
                ].map((kpi, i) => (
                    <div key={i} className="bg-white rounded-[24px] border border-[#B8A99A]/10 p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="h-10 w-10 rounded-xl bg-[#FDFCFB] flex items-center justify-center text-[#B8A99A]">
                                <kpi.icon size={20} />
                            </div>
                            <span className={cn(
                                "text-[10px] font-black px-2 py-1 rounded-full uppercase",
                                kpi.trend.startsWith('+') ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                            )}>
                                {kpi.trend}
                            </span>
                        </div>
                        <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">{kpi.label}</p>
                        <p className="text-2xl font-serif font-bold text-[#2D2D2D] mt-1">{kpi.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* DU90% Pareto Chart */}
                <div className="lg:col-span-2 bg-white rounded-[32px] border border-[#B8A99A]/10 p-8 shadow-[0_4px_30px_rgba(0,0,0,0.02)]">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-2xl font-serif font-bold text-[#2D2D2D]">DU90% Utilization</h3>
                            <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-widest mt-1">Drug Utilization 90% (Pareto Analysis)</p>
                        </div>
                        <div className="flex items-center gap-2">
                            {loading && <Loader2 className="animate-spin text-[#FFCDA2]" size={20} />}
                            <button className="h-10 px-4 bg-[#FDFCFB] border border-[#B8A99A]/10 rounded-xl text-[10px] font-black uppercase flex items-center gap-2">
                                <Filter size={14} /> Filter
                            </button>
                            <button className="h-10 px-4 bg-[#FDFCFB] border border-[#B8A99A]/10 rounded-xl text-[10px] font-black uppercase flex items-center gap-2">
                                <Download size={14} /> Export
                            </button>
                        </div>
                    </div>

                    <div className="flex items-end justify-between h-64 gap-4 px-4 pb-8 border-b border-[#B8A99A]/10 relative">
                        {/* Live/Mock Pareto Bars */}
                        {stats.map((unit, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                                <div
                                    className={cn(
                                        "w-full rounded-t-lg transition-all cursor-crosshair group-hover:opacity-80",
                                        unit.value > 1 ? "bg-[#FFCDA2]" : "bg-[#B8A99A]/20"
                                    )}
                                    style={{ height: `${Math.max(5, unit.value * 5)}%` }} // Scaled for visibility
                                />
                                <div className="absolute opacity-0 group-hover:opacity-100 bottom-full mb-2 bg-[#2D2D2D] text-white text-[8px] px-2 py-1 rounded font-bold whitespace-nowrap z-10 transition-opacity">
                                    {unit.fullName}: {unit.count} Rx
                                </div>
                                {i === 4 && (
                                    <div className="absolute top-[-24px] bg-[#2D2D2D] text-white text-[8px] px-2 py-1 rounded font-bold whitespace-nowrap z-10">
                                        Active Pareto Cutoff (90%)
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* Cumulative Curve (Placeholder SVG) */}
                        <svg className="absolute inset-x-0 bottom-8 h-full w-full pointer-events-none overflow-visible px-4">
                            <path
                                d="M 0 100 Q 200 40 400 20 Q 600 10 800 5"
                                fill="none"
                                stroke="#FF9B85"
                                strokeWidth="3"
                                strokeDasharray="6 3"
                            />
                        </svg>
                    </div>

                    <div className="grid grid-cols-10 gap-4 mt-4 px-4">
                        {stats.map((unit, i) => (
                            <span key={i} className="text-[8px] font-black text-[#B8A99A] text-center uppercase tracking-tighter truncate">{unit.label}</span>
                        ))}
                    </div>
                </div>

                {/* Spending by Department */}
                <div className="bg-[#FDFCFB] rounded-[32px] border border-[#B8A99A]/10 p-8 shadow-sm">
                    <h3 className="text-xl font-serif font-bold text-[#2D2D2D] mb-8">Spend by Ward</h3>
                    <div className="space-y-6">
                        {[
                            { name: "ICU A", spend: "$42,500", percentage: 80 },
                            { name: "Ward 5", spend: "$28,100", percentage: 55 },
                            { name: "Emergency", spend: "$15,400", percentage: 30 },
                            { name: "Pediatrics", spend: "$9,200", percentage: 15 },
                        ].map((ward) => (
                            <div key={ward.name} className="space-y-2">
                                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[#2D2D2D]">
                                    <span>{ward.name}</span>
                                    <span className="text-[#B8A99A]">{ward.spend}</span>
                                </div>
                                <div className="h-2 w-full bg-[#B8A99A]/10 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-[#FFCDA2]"
                                        style={{ width: `${ward.percentage}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-12 p-6 rounded-2xl bg-white border border-[#B8A99A]/10 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <PieChart size={20} className="text-[#FF9B85]" />
                            <span className="text-[10px] font-black uppercase text-[#2D2D2D]">Monthly Variance</span>
                        </div>
                        <span className="text-sm font-bold text-rose-500">+4.2%</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
