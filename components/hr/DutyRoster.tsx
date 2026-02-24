"use client"

import { useState, useEffect } from "react"
import {
    Clock,
    User,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Plus,
    CheckCircle2,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ResponsiveTable } from "@/components/ui/ResponsiveTable"
import { supabase } from "@/lib/supabase"

interface Shift {
    doctor_id: string;
    date: string;
    shift_type: string;
}

interface RosterStaff {
    id: string;
    name: string;
    role: string;
    shifts: string[];
}

const ShiftCell = ({ type }: { type: string }) => (
    <div className={cn(
        "h-12 w-full flex items-center justify-center text-[10px] font-black rounded-xl transition-all border border-transparent cursor-pointer",
        type === "M" ? "bg-[#FFF8F0] text-[#FF9B85] border-[#FFCDA2]/20 hover:border-[#FFCDA2]" :
            type === "N" ? "bg-[#2D2D2D] text-white hover:bg-black" :
                "bg-[#B8A99A]/5 text-[#B8A99A] border-dashed border-[#B8A99A]/20"
    )}>
        {type || "OFF"}
    </div>
)

export default function DutyRoster() {
    const [rosterData, setRosterData] = useState<RosterStaff[]>([])
    const [loading, setLoading] = useState(true)
    const [currentWeekStart, setCurrentWeekStart] = useState(new Date())

    useEffect(() => {
        const fetchRoster = async () => {
            try {
                setLoading(true)

                // Get all staff (doctors/nurses)
                const { data: staffProfiles, error: pError } = await supabase
                    .from('profiles')
                    .select('id, full_name, role')

                if (pError) throw pError

                // Get shifts for the current week
                const start = new Date(currentWeekStart)
                start.setHours(0, 0, 0, 0)
                const end = new Date(start)
                end.setDate(end.getDate() + 7)

                const { data: shifts, error: sError } = await supabase
                    .from('staff_shifts')
                    .select('*')
                    .gte('start_time', start.toISOString())
                    .lt('start_time', end.toISOString())

                if (sError) throw sError

                const typedShifts = (shifts || []) as any[]

                const effStaff = (staffProfiles && staffProfiles.length > 0) ? staffProfiles : []

                // Construct roster grid [Staff][DayIndex]
                const mappedRoster: RosterStaff[] = effStaff.map((person: any) => {
                    const docShifts = new Array(7).fill("OFF")
                    
                    typedShifts?.filter(s => s.staff_id === person.id).forEach(s => {
                        const dayDiff = Math.floor((new Date(s.start_time).getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
                        if (dayDiff >= 0 && dayDiff < 7) {
                            // Map generic shift_type to UI indicators (M=Morning, E=Evening, N=Night, O=On-Call)
                            const initial = s.shift_type.charAt(0).toUpperCase()
                            docShifts[dayDiff] = initial
                        }
                    })
                    
                    return {
                        id: person.id,
                        name: person.full_name || 'Unknown',
                        role: person.role || 'Staff',
                        shifts: docShifts
                    }
                })

                setRosterData(mappedRoster)
            } catch (err) {
                console.error("Error fetching roster:", err)
            } finally {
                setLoading(false)
            }
        }

        fetchRoster()
    }, [currentWeekStart])

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(currentWeekStart)
        d.setDate(d.getDate() + i)
        return d.getDate()
    })

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Roster Controls */}
            <div className="flex flex-wrap items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="bg-white border border-[#B8A99A]/20 rounded-xl p-1 flex">
                        <button className="h-9 px-4 rounded-lg bg-[#FFCDA2] text-[#2D2D2D] text-xs font-bold shadow-sm">Week</button>
                        <button className="h-9 px-4 rounded-lg text-[#B8A99A] text-xs font-bold">Month</button>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => {
                                const prev = new Date(currentWeekStart)
                                prev.setDate(prev.getDate() - 7)
                                setCurrentWeekStart(prev)
                            }}
                            className="h-9 w-9 rounded-xl border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:bg-white transition-all"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <span className="text-sm font-bold text-[#2D2D2D] px-2">
                            {currentWeekStart.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} —
                            {new Date(new Date(currentWeekStart).setDate(currentWeekStart.getDate() + 6)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                        </span>
                        <button
                            onClick={() => {
                                const next = new Date(currentWeekStart)
                                next.setDate(next.getDate() + 7)
                                setCurrentWeekStart(next)
                            }}
                            className="h-9 w-9 rounded-xl border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:bg-white transition-all"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex -space-x-3">
                        {rosterData.slice(0, 4).map((staff, i) => (
                            <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-[#B8A99A]/20 flex items-center justify-center text-[9px] font-bold text-[#2D2D2D]">
                                {staff.name.split(' ').map((n: string) => n[0]).join('')}
                            </div>
                        ))}
                        {rosterData.length > 4 && (
                            <div className="h-8 w-8 rounded-full border-2 border-white bg-[#FFCDA2] flex items-center justify-center text-[9px] font-bold text-[#2D2D2D]">
                                +{rosterData.length - 4}
                            </div>
                        )}
                    </div>
                    <button className="h-10 px-6 bg-[#2D2D2D] text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-black/10">
                        <Plus size={16} /> Auto-Generate Roster
                    </button>
                </div>
            </div>

            {/* Roster Grid */}
            <div className="bg-white rounded-[32px] border border-[#B8A99A]/10 shadow-[0_4px_30px_rgba(0,0,0,0.02)] overflow-hidden relative">
                {loading && (
                    <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-20 flex items-center justify-center">
                        <Loader2 className="animate-spin text-[#FF9B85] h-10 w-10" />
                    </div>
                )}

                <div className="overflow-x-auto">
                    <ResponsiveTable
                        data={rosterData}
                        keyField="id"
                        columns={[
                            {
                                header: "Staff Member",
                                className: "p-6 min-w-[240px]",
                                cell: (staff: RosterStaff) => (
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-full bg-[#FFF8F0] border border-[#FFCDA2]/20 flex items-center justify-center text-xs font-bold text-[#FF9B85]">
                                            {staff.name.split(' ').map((n: string) => n[0]).join('')}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-[#2D2D2D]">{staff.name}</p>
                                            <p className="text-[10px] text-[#B8A99A] font-medium uppercase tracking-tight">{staff.role}</p>
                                        </div>
                                    </div>
                                )
                            },
                            ...days.map((day, i) => ({
                                header: (
                                    <div className="text-center">
                                        <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">{day}</p>
                                        <p className={cn(
                                            "text-lg font-serif font-bold mt-0.5",
                                            i === new Date().getDay() - 1 ? "text-[#FF9B85]" : "text-[#2D2D2D]"
                                        )}>{dates[i]}</p>
                                    </div>
                                ),
                                className: "p-4 text-center min-w-[80px]",
                                cell: (staff: RosterStaff) => (
                                    <ShiftCell type={staff.shifts[i]} />
                                )
                            }))
                        ]}
                        renderMobileItem={(staff: RosterStaff) => (
                            <div className="bg-white p-5 rounded-2xl border border-[#B8A99A]/10 shadow-sm mb-4">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="h-12 w-12 rounded-full bg-[#FFF8F0] border border-[#FFCDA2]/20 flex items-center justify-center text-sm font-bold text-[#FF9B85]">
                                        {staff.name.split(' ').map((n: string) => n[0]).join('')}
                                    </div>
                                    <div>
                                        <p className="text-lg font-bold text-[#2D2D2D]">{staff.name}</p>
                                        <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-widest">{staff.role}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-7 gap-1">
                                    {staff.shifts.map((shift: string, idx: number) => (
                                        <div key={idx} className="flex flex-col items-center gap-1">
                                            <span className="text-[8px] font-bold text-[#B8A99A]">{days[idx][0]}</span>
                                            <ShiftCell type={shift} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    />
                </div>

                {/* Footer / Summary */}
                <div className="p-6 bg-[#FDFCFB]/50 border-t border-[#B8A99A]/10 flex flex-wrap items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded bg-[#FFF8F0] border border-[#FFCDA2]/20" />
                            <span className="text-[10px] font-bold text-[#B8A99A] uppercase">Morning (08:00 - 20:00)</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded bg-[#2D2D2D]" />
                            <span className="text-[10px] font-bold text-[#B8A99A] uppercase">Night (20:00 - 08:00)</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-widest">
                            <CheckCircle2 size={12} /> Target Ratios Met
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-amber-100 transition-all">
                            <AlertCircle size={12} /> 0 Violations Detected
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
