"use client"

import { useState } from "react"
import {
    Users,
    Clock,
    Bed,
    DollarSign,
    Download,
    Calendar,
    ChevronDown,
    TrendingUp,
    TrendingDown,
    ArrowUpRight,
    Filter,
    Printer,
    FileSpreadsheet,
    FileText,
    MoreHorizontal,
    Flame,
    BrainCircuit,
    Zap
} from "lucide-react"
import { cn } from "@/lib/utils"
import { EmergencyBanner } from "@/components/emergency/EmergencyBanner"
import { getTopDoctors } from "@/lib/data/seed-helpers"
import { PatientVolumeChart, DepartmentPerformanceChart, RevenueBreakdownChart } from "@/components/analytics/Visualizations"

// --- Mock Data ---

const PATIENT_VOLUME_DATA = [
    { day: "Mon", count: 120 },
    { day: "Tue", count: 150 },
    { day: "Wed", count: 180 },
    { day: "Thu", count: 140 },
    { day: "Fri", count: 210 },
    { day: "Sat", count: 130 },
    { day: "Sun", count: 110 },
]

const DEPT_PERFORMANCE = [
    { name: "Emergency", value: 85, color: "bg-[#FF9B85]" },
    { name: "Cardiology", value: 72, color: "bg-[#FFCDA2]" },
    { name: "Pediatrics", value: 64, color: "bg-[#FFCDA2]" },
    { name: "Radiology", value: 58, color: "bg-[#FFCDA2]" },
    { name: "Pharmacy", value: 92, color: "bg-[#FF9B85]" },
]

const REVENUE_BREAKDOWN = [
    { name: "OPD", amount: 45000, percentage: 45, color: "bg-[#FF9B85]" },
    { name: "IPD", amount: 32000, percentage: 32, color: "bg-[#FFCDA2]" },
    { name: "Pharmacy", amount: 15000, percentage: 15, color: "bg-charcoal/20" },
    { name: "Others", amount: 8000, percentage: 8, color: "bg-charcoal/10" },
]

// --- Components ---

const KPICard = ({ label, value, subtext, trend, trendDir, icon: Icon, children }: any) => (
    <div className="bg-white p-8 rounded-[40px] border border-[#B8A99A]/10 shadow-sm group hover:border-[#FFCDA2] transition-all relative overflow-hidden hms-card-elevated">
        <div className="flex justify-between items-start mb-6">
            <div className="h-14 w-14 rounded-2xl bg-gray-50 flex items-center justify-center text-[#B8A99A] group-hover:bg-[#FFCDA2] group-hover:text-white transition-all shadow-sm">
                <Icon size={24} />
            </div>
            {trend && (
                <div className={cn(
                    "flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border",
                    trendDir === "up" ? "text-green-600 bg-green-50 border-green-100" : "text-coral-600 bg-coral-50 border-coral-100"
                )}>
                    {trendDir === "up" ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {trend}
                </div>
            )}
        </div>
        <div className="space-y-1">
            <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">{label}</p>
            <h3 className="text-3xl font-serif font-black text-charcoal">{value}</h3>
            <p className="text-[11px] font-medium text-[#B8A99A]">{subtext}</p>
        </div>
        <div className="mt-6 h-12 w-full flex items-end gap-1">
            {children}
        </div>
    </div>
)

const Sparkline = ({ data }: { data: number[] }) => {
    const max = Math.max(...data)
    return (
        <div className="flex items-end gap-[2px] h-full w-full">
            {data.map((v, i) => (
                <div
                    key={i}
                    style={{ height: `${(v / max) * 100}%` }}
                    className="flex-1 bg-[#FFCDA2]/30 rounded-t-sm group-hover:bg-[#FFCDA2] transition-all"
                />
            ))}
        </div>
    )
}

export function AnalyticsDashboard() {
    const [timeRange, setTimeRange] = useState("This Month")

    const ranges = ["Today", "This Week", "This Month", "This Quarter"]

    return (
        <div className="flex flex-col h-full bg-[#FDFCFB] p-10 overflow-y-auto scrollbar-hide">

            {/* Header Area */}
            <div className="flex items-center justify-between mb-12">
                <div>
                    <h1 className="text-4xl font-serif font-black text-charcoal mb-2">Hospital Intelligence</h1>
                    <p className="text-[#B8A99A] font-medium">Real-time clinical and operational analytics.</p>
                </div>

                <div className="flex items-center gap-4 bg-white p-2 rounded-[24px] border border-[#B8A99A]/15 shadow-sm">
                    {ranges.map(r => (
                        <button
                            key={r}
                            onClick={() => setTimeRange(r)}
                            className={cn(
                                "px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all hms-btn-interactive",
                                timeRange === r ? "bg-[#FFCDA2] text-white shadow-lg shadow-[#FFCDA2]/20" : "text-[#B8A99A] hover:text-charcoal"
                            )}
                        >
                            {r}
                        </button>
                    ))}
                    <div className="w-[1px] h-6 bg-[#B8A99A]/20 mx-2" />
                    <button className="h-10 w-10 flex items-center justify-center text-[#B8A99A] hover:text-charcoal transition-all">
                        <Calendar size={18} />
                    </button>
                </div>

                <div className="flex items-center gap-3">
                    <button className="h-14 px-8 rounded-2xl bg-charcoal text-white text-[11px] font-black uppercase tracking-widest flex items-center gap-3 hover:bg-[#3D3D3D] transition-all shadow-xl shadow-black/10 hms-btn-interactive">
                        <ArrowUpRight size={18} /> Export <ChevronDown size={14} />
                    </button>
                </div>
            </div>

            <EmergencyBanner />

            {/* KPI Row */}
            <div className="grid grid-cols-4 gap-8 mb-12">
                <KPICard label="Patient Footfall" value="12,482" subtext="Across all departments" trend="+12.2%" trendDir="up" icon={Users}>
                    <Sparkline data={[40, 60, 45, 90, 65, 80, 55, 70, 85, 100]} />
                </KPICard>
                <KPICard label="Avg Wait Time" value="18m" subtext="Target: <15m" trend="-4.5%" trendDir="up" icon={Clock}>
                    <div className="flex gap-1 items-center bg-amber-50 px-3 py-1 rounded-lg text-amber-600 text-[10px] font-black mb-1 border border-amber-100">
                        <Zap size={10} className="fill-amber-600" /> Above Target Threshold
                    </div>
                </KPICard>
                <KPICard label="Bed Occupancy" value="84%" subtext="Ready for admission" trend="+2.1%" trendDir="up" icon={Bed}>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#FF9B85] w-[84%] rounded-full shadow-lg" />
                    </div>
                </KPICard>
                <KPICard label="Total Revenue" value="$420.5K" subtext="Clinical settlements" trend="+8.2%" trendDir="up" icon={DollarSign}>
                    <div className="flex items-end h-full w-full gap-1">
                        <div className="flex-1 bg-[#FFCDA2]/40 rounded-t h-[60%]" />
                        <div className="flex-1 bg-[#FFCDA2] rounded-t h-[90%]" />
                        <div className="flex-1 bg-[#FFCDA2]/40 rounded-t h-[75%]" />
                    </div>
                </KPICard>
            </div>

            {/* Main Charts Grid */}
            <div className="grid grid-cols-12 gap-8 mb-12">

                {/* Patient Volume Trend */}
                <div className="col-span-8 bg-white p-10 rounded-[40px] border border-[#B8A99A]/10 shadow-sm flex flex-col">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h3 className="text-xl font-serif font-black text-charcoal">Patient Volume Trend</h3>
                            <p className="text-[11px] font-medium text-[#B8A99A]">Daily volume fluctuations over {timeRange.toLowerCase()}</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex bg-gray-50 p-1 rounded-xl">
                                <button className="px-4 py-2 bg-white rounded-lg text-[10px] font-black uppercase tracking-widest text-charcoal shadow-sm">Daily</button>
                                <button className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-[#B8A99A]">Weekly</button>
                            </div>
                            <button className="h-11 w-11 rounded-xl border border-[#B8A99A]/15 flex items-center justify-center text-[#B8A99A]">
                                <Filter size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 relative h-[300px] mt-4">
                        <PatientVolumeChart data={PATIENT_VOLUME_DATA} />
                    </div>
                </div>

                {/* Dept Performance */}
                <div className="col-span-4 bg-white p-10 rounded-[40px] border border-[#B8A99A]/10 shadow-sm flex flex-col">
                    <h3 className="text-xl font-serif font-black text-charcoal mb-8">Dept. Performance</h3>
                    <div className="flex-1 h-[250px] mt-4">
                        <DepartmentPerformanceChart data={DEPT_PERFORMANCE} />
                    </div>
                    <div className="mt-8 pt-6 border-t border-[#B8A99A]/10">
                        <button className="w-full text-center text-[10px] font-black uppercase tracking-[0.2em] text-[#B8A99A] hover:text-charcoal transition-all">View All Departments</button>
                    </div>
                </div>

                {/* Revenue Breakdown */}
                <div className="col-span-5 bg-white p-10 rounded-[40px] border border-[#B8A99A]/10 shadow-sm flex flex-col">
                    <h3 className="text-xl font-serif font-black text-charcoal mb-4">Revenue Breakdown</h3>
                    <p className="text-[11px] font-medium text-[#B8A99A] mb-10">Quarterly income distribution</p>

                    <div className="flex-1 h-[300px]">
                        <RevenueBreakdownChart data={REVENUE_BREAKDOWN} />
                    </div>
                </div>

                {/* Appointment Stacked Chart */}
                <div className="col-span-7 bg-white p-10 rounded-[40px] border border-[#B8A99A]/10 shadow-sm flex flex-col">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h3 className="text-xl font-serif font-black text-charcoal">Appointment Analytics</h3>
                            <p className="text-[11px] font-medium text-[#B8A99A]">Completion vs Cancellations</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-[#FF9B85]" />
                                <span className="text-[10px] font-black uppercase text-[#B8A99A]">Done</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-amber-200" />
                                <span className="text-[10px] font-black uppercase text-[#B8A99A]">No-show</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 flex items-end justify-between px-4 pb-4 border-b border-[#B8A99A]/10">
                        {[65, 80, 45, 90, 70, 85, 60].map((v, i) => (
                            <div key={i} className="w-12 flex flex-col items-center gap-4 group">
                                <div className="w-full relative flex flex-col justify-end gap-1">
                                    <div className="w-full bg-amber-100 rounded-t-lg transition-all group-hover:bg-amber-200" style={{ height: `${v * 0.3}px` }} />
                                    <div className="w-full bg-[#FF9B85] rounded-t-lg transition-all" style={{ height: `${v * 1.5}px` }} />
                                </div>
                                <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">{PATIENT_VOLUME_DATA[i].day}</span>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-12 gap-8">

                {/* Top Doctors Table */}
                <div className="col-span-8 bg-white p-10 rounded-[40px] border border-[#B8A99A]/10 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-xl font-serif font-black text-charcoal">Leading Practitioners</h3>
                        <button className="text-[10px] font-black uppercase tracking-widest text-[#FF9B85]">Top Performers</button>
                    </div>
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-[#B8A99A]/10 text-left">
                                <th className="py-4 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Doctor</th>
                                <th className="py-4 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest text-center">Patients</th>
                                <th className="py-4 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest text-center">Satisfaction</th>
                                <th className="py-4 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest text-right">Revenue Share</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(() => {
                                const topDocs = getTopDoctors(3)
                                const shares = ["22%", "18%", "15%"]
                                const patientCounts = [124, 89, 156]
                                return topDocs.map((d, i) => ({ name: d.name, dept: d.department, patients: patientCounts[i], score: d.rating, share: shares[i] }))
                            })().map((doc, i) => (
                                <tr key={i} className="border-b border-[#B8A99A]/5 last:border-0 hover:bg-gray-50/50 transition-all group">
                                    <td className="py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-peach-50 border border-peach-100 flex items-center justify-center text-[10px] font-black text-[#FF9B85]">
                                                {doc.name.split(' ')[1].charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-charcoal">{doc.name}</p>
                                                <p className="text-[10px] font-medium text-[#B8A99A]">{doc.dept}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-5 text-center text-xs font-mono font-black text-[#B8A99A]">{doc.patients}</td>
                                    <td className="py-5 text-center">
                                        <div className="flex items-center justify-center gap-1.5">
                                            <span className="text-xs font-black text-charcoal">{doc.score}</span>
                                            <div className="flex gap-0.5">
                                                {[1, 2, 3, 4, 5].map(s => <div key={s} className={cn("h-1 w-3 rounded-full", s <= 4 ? "bg-amber-400" : "bg-gray-200")} />)}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-5 text-right text-xs font-mono font-black text-charcoal">{doc.share}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* AI Quick Insights */}
                <div className="col-span-4 space-y-6">
                    <div className="bg-charcoal p-10 rounded-[40px] text-white shadow-xl shadow-black/10 relative overflow-hidden group">
                        <div className="absolute -right-6 -top-6 h-32 w-32 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-all" />
                        <div className="flex items-center gap-3 mb-6">
                            <Flame size={20} className="text-[#FF9B85]" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#FF9B85]">Peak Alert</span>
                        </div>
                        <h4 className="text-xl font-serif font-black mb-4">Monday Peak Detected</h4>
                        <p className="text-xs leading-relaxed text-white/80 mb-8 font-medium">Busiest hours between 10 AM - 2 PM. Recommend increasing Emergency staff by 2 units for the upcoming week.</p>
                        <button className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-white hover:text-[#FFCDA2] transition-colors">
                            Optimize Schedule <ArrowUpRight size={14} />
                        </button>
                    </div>

                    <div className="bg-white p-10 rounded-[40px] border border-[#B8A99A]/10 shadow-sm group">
                        <div className="flex items-center gap-3 mb-6">
                            <BrainCircuit size={20} className="text-[#B8A99A] group-hover:text-[#FFCDA2] transition-colors" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#B8A99A]">AI Observation</span>
                        </div>
                        <p className="text-xs leading-relaxed text-charcoal/70 font-medium">Radiology revenue is up 15% but equipment utilization is at 94%. High risk of downtime if maintenance is deferred.</p>
                        <div className="mt-6 flex items-center justify-between">
                            <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Confidence: 98%</span>
                            <button className="h-10 w-10 rounded-full bg-gray-50 flex items-center justify-center text-charcoal hover:bg-gray-100 transition-all border border-[#B8A99A]/10">
                                <ChevronDown size={18} />
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}
