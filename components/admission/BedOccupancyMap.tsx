"use client"

import { useState, useMemo } from "react"
import {
    Home,
    User,
    MoreHorizontal,
    AlertCircle,
    CheckCircle2,
    Clock,
    Hammer,
    Plus,
    Filter,
    Search,
    ChevronRight,
    Map
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useScopedData } from "@/hooks/useScopedData"
import { assignBed } from "@/lib/data/supabase-queries"
import { toast } from "sonner"
import { useAuth } from "@/context/AuthContext"

interface BedMapProps {
    wardId?: string;
}

export function BedOccupancyMap({ wardId }: BedMapProps) {
    const { user } = useAuth()
    const { wards, beds, patients, refresh, isLoading } = useScopedData()
    const [selectedWard, setSelectedWard] = useState<string | null>(wardId || null)
    const [search, setSearch] = useState("")

    const displayBeds = useMemo(() => {
        let filtered = beds
        if (selectedWard) {
            filtered = filtered.filter(b => b.wardId === selectedWard)
        }
        if (search) {
            filtered = filtered.filter(b =>
                b.bedNumber.toLowerCase().includes(search.toLowerCase()) ||
                b.patient?.full_name?.toLowerCase().includes(search.toLowerCase())
            )
        }
        return filtered
    }, [beds, selectedWard, search])

    const stats = useMemo(() => {
        const total = displayBeds.length
        const occupied = displayBeds.filter(b => b.status === 'Occupied').length
        const available = displayBeds.filter(b => b.status === 'Available').length
        const cleaning = displayBeds.filter(b => b.status === 'Cleaning').length
        const maintenance = displayBeds.filter(b => b.status === 'Maintenance').length
        return { total, occupied, available, cleaning, maintenance }
    }, [displayBeds])

    const handleAssign = async (bed: any) => {
        if (!user) return
        toast.info(`Assigning bed ${bed.bedNumber}...`)
        // This would normally open a modal to select a patient
        // For demonstration, we'll pick a first non-admitted patient if available
        const unassignedPatient = patients.find((p: any) => p.status !== 'Admitted')
        if (!unassignedPatient) {
            toast.error("No unassigned patients found for demonstration.")
            return
        }

        try {
            await assignBed(unassignedPatient.id, bed.id, user.hospital_id as string)
            toast.success(`${unassignedPatient.name} assigned to Bed ${bed.bedNumber}`)
            refresh()
        } catch (error) {
            toast.error("Assignment failed")
        }
    }

    if (isLoading) {
        return <div className="p-8 text-center text-[#B8A99A]">Loading Bed Map...</div>
    }

    return (
        <div className="flex flex-col h-full bg-[#FDFCFB]">
            {/* Toolbar */}
            <div className="px-8 py-6 border-b border-[#B8A99A]/10 flex items-center justify-between bg-white shadow-sm z-10">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <Map size={20} className="text-[#2D2D2D]" />
                        <h2 className="text-xl font-serif font-black text-[#2D2D2D]">Ward Map</h2>
                    </div>
                    <div className="h-6 w-px bg-[#B8A99A]/20" />
                    <div className="flex gap-2">
                        <button
                            onClick={() => setSelectedWard(null)}
                            className={cn(
                                "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all",
                                !selectedWard ? "bg-[#2D2D2D] text-white" : "bg-gray-100 text-[#B8A99A] hover:bg-gray-200"
                            )}
                        >
                            All Wards
                        </button>
                        {wards.map((w: any) => (
                            <button
                                key={w.id}
                                onClick={() => setSelectedWard(w.id)}
                                className={cn(
                                    "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all",
                                    selectedWard === w.id ? "bg-[#2D2D2D] text-white" : "bg-gray-100 text-[#B8A99A] hover:bg-gray-200"
                                )}
                            >
                                {w.name}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search bed or patient..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="h-10 pl-10 pr-4 rounded-xl border border-[#B8A99A]/20 text-xs font-medium focus:border-[#FFCDA2] outline-none transition-all w-64 bg-gray-50/50"
                        />
                        <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" />
                    </div>
                    <button className="h-10 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-[10px] font-black uppercase tracking-widest text-[#2D2D2D] hover:bg-gray-50 flex items-center gap-2 shadow-sm">
                        <Filter size={14} /> Filter
                    </button>
                </div>
            </div>

            {/* Stats Bar */}
            <div className="px-8 py-3 bg-[#FDFCFB] border-b border-[#B8A99A]/10 flex items-center gap-8">
                <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    <span className="text-[10px] font-bold text-[#2D2D2D] uppercase tracking-tighter">{stats.available} Available</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    <span className="text-[10px] font-bold text-[#2D2D2D] uppercase tracking-tighter">{stats.occupied} Occupied</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    <span className="text-[10px] font-bold text-[#2D2D2D] uppercase tracking-tighter">{stats.cleaning} Cleaning</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-gray-400" />
                    <span className="text-[10px] font-bold text-[#2D2D2D] uppercase tracking-tighter">{stats.maintenance} Out of Order</span>
                </div>
            </div>

            {/* Grid Area */}
            <div className="flex-1 overflow-y-auto p-8 scrollbar-hide">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {displayBeds.map((bed: any) => (
                        <div
                            key={bed.id}
                            className={cn(
                                "group relative p-6 rounded-[32px] border-2 transition-all duration-300 overflow-hidden bg-white",
                                bed.status === 'Available' ? "border-[#F2EBE3] hover:border-green-400/50 shadow-sm hover:shadow-xl hover:shadow-green-500/10" :
                                    bed.status === 'Occupied' ? "border-blue-100 shadow-sm" :
                                        bed.status === 'Cleaning' ? "border-amber-100 shadow-sm" :
                                            "border-gray-100 opacity-60"
                            )}
                        >
                            {/* Bed Content */}
                            <div className="relative z-10 space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Home size={16} className={cn(
                                            bed.status === 'Available' ? "text-green-500" :
                                                bed.status === 'Occupied' ? "text-blue-500" :
                                                    "text-[#B8A99A]"
                                        )} />
                                        <span className="text-sm font-black text-[#2D2D2D] uppercase tracking-tighter">{bed.bedNumber}</span>
                                    </div>
                                    <button className="h-8 w-8 rounded-lg flex items-center justify-center text-[#B8A99A] hover:bg-gray-50 opacity-0 group-hover:opacity-100 transition-all">
                                        <MoreHorizontal size={14} />
                                    </button>
                                </div>

                                {bed.status === 'Occupied' ? (
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <div className="h-8 w-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                                                <User size={14} />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-[#2D2D2D] truncate w-24">{bed.patient?.full_name || 'Patient Name'}</span>
                                                <span className="text-[9px] font-medium text-[#B8A99A]">Assigned 2h ago</span>
                                            </div>
                                        </div>
                                        <div className="pt-2 flex gap-1">
                                            <div className="h-1.5 flex-1 rounded-full bg-blue-100 overflow-hidden">
                                                <div className="h-full bg-blue-500 w-[70%]" />
                                            </div>
                                        </div>
                                    </div>
                                ) : bed.status === 'Available' ? (
                                    <div className="pt-2">
                                        <button
                                            onClick={() => handleAssign(bed)}
                                            className="w-full py-2.5 rounded-2xl bg-gray-50 text-[10px] font-black uppercase tracking-widest text-[#B8A99A] hover:bg-green-500 hover:text-white transition-all shadow-sm"
                                        >
                                            Assign Patient
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-2 text-[#B8A99A]">
                                        {bed.status === 'Cleaning' ? <Clock size={20} className="mb-1" /> : <Hammer size={20} className="mb-1" />}
                                        <span className="text-[10px] font-black uppercase tracking-widest">{bed.status}</span>
                                    </div>
                                )}
                            </div>

                            {/* Status Icon Background */}
                            <div className="absolute -bottom-4 -right-4 opacity-5 group-hover:opacity-10 transition-all duration-500 rotate-12">
                                {bed.status === 'Occupied' ? <User size={80} /> : <Home size={80} />}
                            </div>
                        </div>
                    ))}

                    <button className="p-6 rounded-[32px] border-2 border-dashed border-[#B8A99A]/20 flex flex-col items-center justify-center gap-2 text-[#B8A99A] hover:bg-gray-50/50 hover:border-[#B8A99A]/40 transition-all group">
                        <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-[#FFCDA2] group-hover:text-white transition-all">
                            <Plus size={20} />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest">Add Bed</span>
                    </button>
                </div>
            </div>
        </div>
    )
}
