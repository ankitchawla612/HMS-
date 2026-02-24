"use client"

import { useState, useEffect } from "react"
import {
    BedDouble,
    Activity,
    Users,
    AlertCircle,
    Clock,
    CheckCircle2,
    Building2,
    ArrowUpRight,
    Search,
    Filter,
    ChevronDown,
    X
} from "lucide-react"
import { cn } from "@/lib/utils"
import { BedOccupancyChart } from "@/components/dashboard/BedOccupancyChart"
import { DepartmentBoard } from "@/components/department/DepartmentBoard"
import { Dialog } from "@/components/ui/Dialog"
import { supabase } from "@/lib/supabase"
import { getDeptInpatients, getDeptDoctors, getDeptNurses } from "@/lib/data/seed-helpers"

export default function IPDDashboard() {
    const [stats, setStats] = useState({
        totalBeds: 150,
        occupiedBeds: 98,
        availableBeds: 52,
        criticalCases: 12
    })
    const [showWardFilter, setShowWardFilter] = useState(false)
    const [selectedWardType, setSelectedWardType] = useState('All')
    const [isFindBedOpen, setIsFindBedOpen] = useState(false)
    const [bedSearchQuery, setBedSearchQuery] = useState('')

    const wardTypes = ['All', 'General', 'Critical', 'Private', 'Specialized']

    const allWards = [
        { name: 'General Ward A', occupied: 45, total: 50, type: 'General' },
        { name: 'General Ward B', occupied: 32, total: 40, type: 'General' },
        { name: 'ICU Complex', occupied: 12, total: 15, type: 'Critical' },
        { name: 'Private Suites', occupied: 8, total: 20, type: 'Private' },
        { name: 'Pediatric Ward', occupied: 15, total: 25, type: 'Specialized' },
    ]

    const filteredWards = selectedWardType === 'All'
        ? allWards
        : allWards.filter(w => w.type === selectedWardType)

    const availableBedResults = allWards
        .filter(w => w.total - w.occupied > 0)
        .filter(w => !bedSearchQuery || w.name.toLowerCase().includes(bedSearchQuery.toLowerCase()))

    // Mock config for the patient board - in real app would fetch from DB
    const [boardConfig, setBoardConfig] = useState<any>({
        mainView: {
            type: "list",
            title: "Admitted Patients",
            data: []
        }
    })

    useEffect(() => {
        const fetchAdmissions = async () => {
            const patients = getDeptInpatients('internal_medicine', 5)
            const doctors = getDeptDoctors('internal_medicine', 5)
            const nurses = getDeptNurses('internal_medicine', 5)

            const diagnoses = ["Post-op Recovery", "Pneumonia", "Observation", "Fracture", "Appendicitis"]
            const statuses = ["Stable", "Critical", "Ready for Discharge", "Stable", "Post-op"]
            const times = ["2d 4h", "5d 12h", "1d 2h", "3d 8h", "12h"]

            const admissions = patients.map((p, i) => ({
                id: `IPD-${String(i + 1).padStart(3, '0')}`,
                patient: p.name,
                diagnosis: diagnoses[i],
                doctor: doctors[i % doctors.length].name,
                status: statuses[i],
                time: times[i],
                staff: nurses[i % nurses.length].name
            }))

            setBoardConfig({
                mainView: {
                    type: "list",
                    title: "Active Admissions",
                    data: admissions
                }
            })
        }

        fetchAdmissions()
    }, [])

    return (
        <div className="min-h-screen bg-[#FDFCFB] p-6 lg:p-8 space-y-8">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="h-10 w-10 rounded-xl bg-[#E6E6FA] text-[#483D8B] flex items-center justify-center shadow-sm">
                            <BedDouble size={20} />
                        </div>
                        <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Inpatient Command</h1>
                    </div>
                    <p className="text-[#B8A99A] font-medium max-w-xl">
                        Real-time ward management, bed occupancy tracking, and patient flow control.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <button
                            onClick={() => setShowWardFilter(!showWardFilter)}
                            className={cn(
                                "flex items-center gap-2 px-4 py-2 bg-white border rounded-xl text-sm font-bold text-[#2D2D2D] transition-colors shadow-sm",
                                showWardFilter ? "border-[#FFCDA2]" : "border-[#B8A99A]/20 hover:bg-gray-50"
                            )}
                        >
                            <Filter size={16} className={showWardFilter ? "text-[#FFCDA2]" : "text-[#B8A99A]"} />
                            Filter Wards
                            {selectedWardType !== 'All' && (
                                <span className="ml-1 px-2 py-0.5 bg-[#FFCDA2] text-white text-[10px] font-bold rounded-full">{selectedWardType}</span>
                            )}
                            <ChevronDown size={14} />
                        </button>
                        {showWardFilter && (
                            <div className="absolute top-full right-0 mt-1 w-44 bg-white border border-[#B8A99A]/20 rounded-xl shadow-lg z-20 py-1">
                                {wardTypes.map(type => (
                                    <button
                                        key={type}
                                        onClick={() => { setSelectedWardType(type); setShowWardFilter(false) }}
                                        className={cn(
                                            "w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-[#FFF8F0] transition-colors",
                                            selectedWardType === type ? "text-[#FFCDA2] bg-[#FFF8F0]" : "text-[#2D2D2D]"
                                        )}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <button
                        onClick={() => setIsFindBedOpen(true)}
                        className="flex items-center gap-2 px-6 py-2 bg-[#2D2D2D] text-white rounded-xl text-sm font-bold shadow-lg hover:bg-black transition-all hover:scale-[1.02]"
                    >
                        <Search size={16} />
                        Find Bed
                    </button>
                </div>
            </header>

            {/* KPI Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    label="Total Beds"
                    value={stats.totalBeds}
                    icon={Building2}
                    trend="+12 New"
                    color="text-charcoal"
                    bg="bg-gray-50"
                />
                <StatCard
                    label="Occupancy Rate"
                    value={`${Math.round((stats.occupiedBeds / stats.totalBeds) * 100)}%`}
                    icon={Activity}
                    trend="High Load"
                    color="text-blue-600"
                    bg="bg-blue-50"
                />
                <StatCard
                    label="Available Beds"
                    value={stats.availableBeds}
                    icon={CheckCircle2}
                    trend="General Ward"
                    color="text-green-600"
                    bg="bg-green-50"
                />
                <StatCard
                    label="Critical / ICU"
                    value={stats.criticalCases}
                    icon={AlertCircle}
                    trend="2 Blocked"
                    color="text-red-600"
                    bg="bg-red-50"
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid lg:grid-cols-3 gap-8">
                {/* Left Col: Bed Chart & Ward Status */}
                <div className="space-y-6">
                    <section className="bg-white rounded-[32px] p-6 shadow-sm border border-[#B8A99A]/10">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-[#2D2D2D]">Bed Occupancy</h3>
                            <span className="text-[10px] font-black uppercase tracking-widest text-[#B8A99A] bg-[#FDFCFB] px-3 py-1 rounded-full border border-[#B8A99A]/10">Live</span>
                        </div>
                        <div className="flex justify-center py-4">
                            <BedOccupancyChart hideTitle={true} standalone={false} size={180} />
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h3 className="text-sm font-black text-[#B8A99A] uppercase tracking-widest px-2">Ward Status</h3>
                        <div className="space-y-3">
                            {filteredWards.map(ward => (
                                <WardCard key={ward.name} name={ward.name} occupied={ward.occupied} total={ward.total} type={ward.type} />
                            ))}
                            {filteredWards.length === 0 && (
                                <p className="text-sm text-[#B8A99A] text-center py-4">No wards match the selected filter.</p>
                            )}
                        </div>
                    </section>
                </div>

                {/* Right Col: Patient Board */}
                <div className="lg:col-span-2">
                    <DepartmentBoard config={boardConfig} />
                </div>
            </div>

            {/* Find Bed Dialog */}
            <Dialog
                isOpen={isFindBedOpen}
                onClose={() => { setIsFindBedOpen(false); setBedSearchQuery('') }}
                title="Find Available Bed"
                description="Search for available beds across wards."
                size="md"
            >
                <div className="space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={16} />
                        <input
                            type="text"
                            placeholder="Search by ward name..."
                            value={bedSearchQuery}
                            onChange={e => setBedSearchQuery(e.target.value)}
                            className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#FDFCFB] border border-[#B8A99A]/20 text-sm outline-none focus:border-[#FFCDA2] transition-all"
                            autoFocus
                        />
                    </div>
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                        {availableBedResults.map(ward => (
                            <div key={ward.name} className="flex items-center justify-between p-3 rounded-xl bg-[#FDFCFB] border border-[#B8A99A]/10 hover:border-[#FFCDA2] transition-colors">
                                <div>
                                    <p className="text-sm font-bold text-[#2D2D2D]">{ward.name}</p>
                                    <p className="text-[10px] text-[#B8A99A] font-medium">{ward.type}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-bold text-green-600">{ward.total - ward.occupied}</p>
                                    <p className="text-[10px] text-[#B8A99A]">available</p>
                                </div>
                            </div>
                        ))}
                        {availableBedResults.length === 0 && (
                            <p className="text-sm text-[#B8A99A] text-center py-6">No available beds found.</p>
                        )}
                    </div>
                    <div className="flex justify-end pt-4 border-t border-[#E2D9D0]">
                        <button onClick={() => { setIsFindBedOpen(false); setBedSearchQuery('') }} className="px-4 py-2 rounded-xl text-sm font-bold text-[#5C5C5C] hover:bg-[#F5F2F0]">Close</button>
                    </div>
                </div>
            </Dialog>
        </div>
    )
}

function StatCard({ label, value, icon: Icon, trend, color, bg }: any) {
    return (
        <div className="bg-white p-5 rounded-[24px] border border-[#B8A99A]/10 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-md transition-all group">
            <div className="flex items-start justify-between mb-4">
                <div className={`h-10 w-10 rounded-xl ${bg} ${color} flex items-center justify-center transition-transform group-hover:scale-110`}>
                    <Icon size={20} />
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold text-[#B8A99A] bg-[#FDFCFB] px-2 py-1 rounded-lg border border-[#B8A99A]/10">
                    {trend} <ArrowUpRight size={12} />
                </div>
            </div>
            <div>
                <p className="text-3xl font-bold text-[#2D2D2D] mb-1">{value}</p>
                <p className="text-xs font-medium text-[#B8A99A] uppercase tracking-wider">{label}</p>
            </div>
        </div>
    )
}

function WardCard({ name, occupied, total, type }: any) {
    const percentage = Math.round((occupied / total) * 100)
    const isCritical = percentage > 85

    return (
        <div className="bg-white p-4 rounded-2xl border border-[#B8A99A]/10 hover:border-[#FFCDA2] transition-colors cursor-pointer group">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-gray-50 flex items-center justify-center text-[#B8A99A] font-bold text-xs group-hover:bg-[#FFCDA2] group-hover:text-white transition-colors">
                        {name.substring(0, 1)}
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-[#2D2D2D]">{name}</h4>
                        <p className="text-[10px] text-[#B8A99A] font-medium">{type}</p>
                    </div>
                </div>
                <div className={`text-xs font-bold ${isCritical ? 'text-red-500' : 'text-[#2D2D2D]'}`}>
                    {occupied}/{total}
                </div>
            </div>
            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-1000 ${isCritical ? 'bg-red-500' : 'bg-[#2D2D2D]'}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    )
}
