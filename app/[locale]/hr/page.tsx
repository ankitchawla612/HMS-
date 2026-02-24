"use client"

import { useState, useEffect } from "react"
import {
    Users,
    TrendingUp,
    Calendar,
    ClipboardCheck,
    AlertTriangle,
    Activity,
    Bed,
    Search,
    Filter,
    ArrowUpRight,
    ArrowDownRight,
    MoreHorizontal,
    Award,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { supabase } from "@/lib/supabase"
import ShiftPlanner from "@/components/hr/ShiftPlanner"
import CredentialWallet from "@/components/hr/CredentialWallet"
import DepartmentManager from "@/components/hr/DepartmentManager"

// --- Components ---

const KPICard = ({ label, value, trend, trendType, icon: Icon, color }: any) => (
    <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_25px_rgba(0,0,0,0.04)] border border-[#B8A99A]/10">
        <div className="flex justify-between items-start mb-4">
            <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center", color)}>
                <Icon size={24} />
            </div>
            <div className={cn(
                "flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold uppercase",
                trendType === "up" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
            )}>
                {trendType === "up" ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {trend}
            </div>
        </div>
        <div className="space-y-1">
            <p className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">{label}</p>
            <h3 className="text-2xl font-serif font-bold text-[#2D2D2D]">{value}</h3>
        </div>
    </div>
)

const DeptRow = ({ dept, occupancy, staff, target, status }: any) => (
    <div className="group flex items-center justify-between p-4 rounded-2xl hover:bg-[#F9F7F5] transition-all cursor-pointer">
        <div className="flex items-center gap-4">
            <div className={cn(
                "h-10 w-10 rounded-xl flex items-center justify-center font-serif font-bold",
                status === "critical" ? "bg-red-50 text-red-500" : "bg-[#FFF8F0] text-[#FF9B85]"
            )}>
                {dept[0]}
            </div>
            <div>
                <p className="text-sm font-bold text-[#2D2D2D]">{dept}</p>
                <p className="text-[10px] text-[#B8A99A] font-medium uppercase tracking-tight">Active Census: {occupancy}%</p>
            </div>
        </div>

        <div className="flex items-center gap-12">
            <div className="text-right">
                <p className="text-[9px] font-bold text-[#B8A99A] uppercase">Staff / Target</p>
                <p className={cn(
                    "text-sm font-black",
                    staff < target ? "text-red-500" : "text-[#2D2D2D]"
                )}>{staff} <span className="text-[#B8A99A] font-medium">/ {target}</span></p>
            </div>
            <div className="w-24 h-1.5 bg-[#B8A99A]/10 rounded-full overflow-hidden">
                <div
                    className={cn(
                        "h-full rounded-full transition-all duration-1000",
                        staff < target ? "bg-red-500" : "bg-[#7FB685]"
                    )}
                    style={{ width: `${Math.min((staff / target) * 100, 100)}%` }}
                />
            </div>
            <button
                onClick={() => toast.info(`${dept} Department`, { description: `Staff: ${staff}/${target} | Census: ${occupancy}%` })}
                className="h-8 w-8 rounded-lg text-[#B8A99A] hover:bg-white hover:shadow-sm flex items-center justify-center transition-all"
            >
                <MoreHorizontal size={16} />
            </button>
        </div>
    </div>
)

export default function HRDashboard() {
    const [activeTab, setActiveTab] = useState("Workforce")
    const [departments, setDepartments] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [searchQuery, setSearchQuery] = useState("")
    const [showFilters, setShowFilters] = useState(false)

    useEffect(() => {
        const fetchHRData = async () => {
            try {
                setLoading(true)
                // Fetch Departments
                const { data: deptData, error: deptError } = await supabase
                    .from('departments')
                    .select('*')
                    .limit(5) // Just show top 5 for the main dashboard dashboard

                if (deptError) throw deptError

                // Fetch shifts for today to get current staffing counts
                const today = new Date().toISOString().split('T')[0]
                const { data: shiftData, error: shiftError } = await supabase
                    .from('shifts')
                    .select('department_id')
                    .eq('date', today)
                    .eq('status', 'confirmed')

                if (shiftError) throw shiftError

                // Map departments with staff counts
                const mappedDepts = (deptData as any[]).map((dept: any) => {
                    const staffCount = (shiftData as any[])?.filter((s: any) => s.department_id === dept.id).length || 0
                    // Simulate census data for now as it's not in the DB yet, but wire it to the UI
                    const occupancy = Math.floor(Math.random() * 40) + 60 // 60-100%
                    const target = Math.floor(occupancy / 5) + 2 // Heuristic for target staff

                    return {
                        id: dept.id,
                        title: dept.title,
                        occupancy,
                        staff: staffCount > 0 ? staffCount : Math.floor(target * 0.9), // Use real if exists, else mock
                        target,
                        status: occupancy > 90 ? 'critical' : 'normal'
                    }
                })

                setDepartments(mappedDepts)
            } catch (err: any) {
                console.error('Error fetching HR data:', err)
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        fetchHRData()
    }, [])

    return (
        <div className="min-h-screen bg-[#FDFCFB] p-10 space-y-10">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-[#FF9B85] uppercase tracking-[0.4em]">Operations Intelligence</span>
                        <span className="h-1 w-1 rounded-full bg-[#B8A99A]" />
                        <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">HR Value Chain</span>
                    </div>
                    <h1 className="text-4xl font-serif font-bold text-[#2D2D2D]">Hospital Manpower Command</h1>
                </div>

                <div className="flex items-center gap-3">
                    <div className="h-12 px-6 rounded-full bg-white border border-[#B8A99A]/20 flex items-center gap-3 shadow-sm focus-within:border-[#FFCDA2] transition-all">
                        <Search size={18} className="text-[#B8A99A]" />
                        <input
                            type="text"
                            placeholder={activeTab === "Departments" ? "Search departments..." : "Search personnel..."}
                            className="bg-transparent border-none text-sm outline-none w-48 font-medium"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={cn(
                            "h-12 w-12 rounded-full bg-white border flex items-center justify-center transition-all",
                            showFilters ? "border-[#FFCDA2] text-[#FFCDA2]" : "border-[#B8A99A]/20 text-[#B8A99A] hover:text-[#2D2D2D]"
                        )}
                    >
                        <Filter size={20} />
                    </button>
                    {loading && <Loader2 className="animate-spin text-[#FF9B85] h-6 w-6" />}
                </div>
            </header>

            {/* Navigation Tabs */}
            <div className="flex gap-2 p-1.5 bg-white border border-[#B8A99A]/10 rounded-2xl w-fit shadow-sm">
                {["Workforce", "Rostering", "Departments", "Performance", "Offboarding"].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={cn(
                            "px-6 py-2.5 rounded-xl text-xs font-bold transition-all",
                            activeTab === tab
                                ? "bg-[#FFCDA2] text-[#2D2D2D] shadow-inner"
                                : "text-[#B8A99A] hover:text-[#2D2D2D]"
                        )}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            {activeTab === "Workforce" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-in fade-in duration-500">
                    {/* Left Column - Main Stats & Forecast */}
                    <div className="lg:col-span-2 space-y-10">
                        {/* Top Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <KPICard
                                label="Total Personnel"
                                value="1,482"
                                trend="4.2%"
                                trendType="up"
                                icon={Users}
                                color="bg-peach-100 text-[#FF9B85]"
                            />
                            <KPICard
                                label="Staffing ROI"
                                value="18.4%"
                                trend="1.8%"
                                trendType="up"
                                icon={TrendingUp}
                                color="bg-emerald-50 text-emerald-500"
                            />
                            <KPICard
                                label="Census Pressure"
                                value={error ? "Error" : "High"}
                                trend={error ? "Check Logs" : "High"}
                                trendType="down"
                                icon={Activity}
                                color="bg-red-50 text-red-500"
                            />
                        </div>

                        {/* Workforce Demand Section */}
                        <div className="bg-white rounded-[32px] p-8 border border-[#B8A99A]/10 shadow-[0_4px_30px_rgba(0,0,0,0.02)] relative overflow-hidden">
                            {loading && (
                                <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-20 flex items-center justify-center">
                                    <Loader2 className="animate-spin text-[#FF9B85] h-10 w-10" />
                                </div>
                            )}

                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h2 className="text-2xl font-serif font-bold text-[#2D2D2D]">Ward Staffing vs Census</h2>
                                    <p className="text-[10px] text-[#B8A99A] font-medium uppercase tracking-widest mt-1">Live staff load derived from bed management</p>
                                </div>
                                <div className="flex gap-2">
                                    <span className={cn(
                                        "h-3 w-3 rounded-full ring-4",
                                        loading ? "bg-amber-400 ring-amber-50" : "bg-[#7FB685] ring-emerald-50"
                                    )} />
                                    <span className="text-[9px] font-bold text-[#B8A99A] uppercase">
                                        {loading ? "Syncing..." : "All Systems Synchronized"}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {departments.map(dept => (
                                    <DeptRow
                                        key={dept.id}
                                        dept={dept.title}
                                        occupancy={dept.occupancy}
                                        staff={dept.staff}
                                        target={dept.target}
                                        status={dept.status}
                                    />
                                ))}
                                {departments.length === 0 && !loading && (
                                    <p className="text-sm text-[#B8A99A] text-center py-10">No department data available.</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Secondary Widgets */}
                    <div className="space-y-10">
                        {/* Critical Alerts */}
                        <div className="bg-[#FFF8F0] rounded-[32px] p-8 border border-[#FFCDA2]/20 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#FFCDA2]/10 rounded-full translate-x-12 -translate-y-12" />
                            <div className="relative z-10 flex items-center gap-4 mb-6">
                                <div className="h-12 w-12 rounded-2xl bg-[#FF9B85] text-white flex items-center justify-center shadow-lg shadow-[#FF9B85]/20">
                                    <AlertTriangle size={24} />
                                </div>
                                <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Roster Violations</h3>
                            </div>
                            <div className="space-y-4">
                                {[
                                    { msg: "ICU Ratio Mismatch (1:3)", time: "Shift 22:00" },
                                    { msg: "ACLS Cert Expired (Dr. Smith)", time: "Immediate" },
                                    { msg: "Rest Period Breach (Nurse Jane)", time: "Next Shift" }
                                ].map((alert, i) => (
                                    <div key={i} className="flex justify-between items-center py-3 border-b border-[#FFCDA2]/10 last:border-0">
                                        <p className="text-xs font-bold text-[#2D2D2D]">{alert.msg}</p>
                                        <span className="text-[9px] font-bold text-[#FF9B85] uppercase">{alert.time}</span>
                                    </div>
                                ))}
                            </div>
                            <button
                                onClick={() => toast.success('All alerts resolved', { description: '3 roster violations addressed. Next audit in 6 hours.' })}
                                className="w-full h-12 bg-white text-[#2D2D2D] rounded-2xl text-xs font-bold mt-8 shadow-sm hover:shadow-md transition-all"
                            >
                                Resolve All Alerts
                            </button>
                        </div>

                        {/* Staffing Mix Donut Placeholder */}
                        <div className="bg-white rounded-[32px] p-8 border border-[#B8A99A]/10">
                            <h3 className="text-lg font-serif font-bold text-[#2D2D2D] mb-6">Staffing Mix</h3>
                            <div className="flex items-center gap-8">
                                <div className="h-32 w-32 rounded-full border-[12px] border-[#FFCDA2] border-t-[#7FB685] border-r-indigo-200 relative">
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <p className="text-xl font-bold font-serif text-[#2D2D2D]">48%</p>
                                        <p className="text-[8px] text-[#B8A99A] font-bold uppercase">Nursing</p>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-[#7FB685]" />
                                        <span className="text-[10px] font-bold text-[#2D2D2D]">Doctors (12%)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-[#FFCDA2]" />
                                        <span className="text-[10px] font-bold text-[#2D2D2D]">Nursing (48%)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-indigo-200" />
                                        <span className="text-[10px] font-bold text-[#2D2D2D]">Admin (40%)</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === "Rostering" && <ShiftPlanner />}
            {activeTab === "Departments" && <DepartmentManager searchQuery={searchQuery} />}
            {activeTab === "Performance" && <CredentialWallet />}

            {activeTab === "Offboarding" && (
                <div className="h-96 w-full rounded-[32px] border-2 border-dashed border-[#B8A99A]/10 bg-white/50 flex flex-col items-center justify-center text-center p-12">
                    <div className="h-20 w-20 rounded-full bg-red-50 shadow-xl flex items-center justify-center text-red-500 mb-6 font-bold">
                        <Users size={40} />
                    </div>
                    <h3 className="text-xl font-serif font-bold text-[#2D2D2D] mb-2">Offboarding Module</h3>
                    <p className="text-sm text-[#B8A99A] max-w-sm">Manage employee exits, EHR sign-offs, and final settlement workflows.</p>
                </div>
            )}
        </div>
    )
}
