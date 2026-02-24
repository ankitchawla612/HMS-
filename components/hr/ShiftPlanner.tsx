"use client"

import { useState, useEffect } from "react"
import {
    Calendar as CalendarIcon,
    User,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Plus,
    Save,
    Loader2,
    Clock,
    X
} from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"

import { toast } from "sonner"

interface StaffProfile {
    id: string;
    full_name: string;
    role: string;
}

interface Shift {
    id?: string;
    staff_id: string;
    start_time: string;
    end_time: string;
    shift_type: 'Morning' | 'Evening' | 'Night' | 'On-Call';
    status: 'Draft' | 'Published';
}

const SHIFT_TYPES = [
    { id: 'Morning', label: 'Morning', time: '08:00 - 16:00', color: 'bg-[#FFF8F0] text-[#FF9B85] border-[#FFCDA2]' },
    { id: 'Evening', label: 'Evening', time: '16:00 - 00:00', color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
    { id: 'Night', label: 'Night', time: '00:00 - 08:00', color: 'bg-[#2D2D2D] text-white border-black' },
    { id: 'On-Call', label: 'On-Call', time: '24 Hours', color: 'bg-amber-50 text-amber-600 border-amber-200' },
]

export default function ShiftPlanner() {
    const [staff, setStaff] = useState<StaffProfile[]>([])
    const [shifts, setShifts] = useState<Shift[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [currentWeekStart, setCurrentWeekStart] = useState(new Date())

    // Drag & Drop State
    const [draggedShift, setDraggedShift] = useState<{ type: string } | null>(null)

    useEffect(() => {
        // Find Monday of current week
        const d = new Date()
        const day = d.getDay()
        const diff = d.getDate() - day + (day === 0 ? -6 : 1) // adjust when day is sunday
        d.setDate(diff)
        d.setHours(0, 0, 0, 0)
        setCurrentWeekStart(d)
    }, [])

    useEffect(() => {
        fetchData()
    }, [currentWeekStart])

    const fetchData = async () => {
        setLoading(true)
        try {
            // Fetch Staff
            const { data: staffData, error: staffErr } = await supabase
                .from('profiles')
                .select('id, full_name, role')
                .in('role', ['Doctor', 'Nurse', 'Admin']) // Get relevant staff

            if (staffErr) throw staffErr

            // Map to enforce non-null strings
            const formattedStaff: StaffProfile[] = ((staffData as any[]) || []).map((s: any) => ({
                id: s.id,
                full_name: s.full_name || 'Unknown',
                role: s.role || 'Staff'
            }))

            setStaff(formattedStaff)

            // Fetch Shifts for the week
            const start = new Date(currentWeekStart)
            const end = new Date(start)
            end.setDate(end.getDate() + 7)

            const { data: shiftData, error: shiftErr } = await supabase
                .from('staff_shifts')
                .select('*')
                .gte('start_time', start.toISOString())
                .lt('start_time', end.toISOString())

            if (shiftErr) throw shiftErr

            // Cast shift types
            const formattedShifts: Shift[] = ((shiftData as any[]) || []).map((s: any) => ({
                id: s.id,
                staff_id: s.staff_id,
                start_time: s.start_time,
                end_time: s.end_time,
                shift_type: s.shift_type as 'Morning' | 'Evening' | 'Night' | 'On-Call',
                status: s.status as 'Draft' | 'Published'
            }))

            setShifts(formattedShifts)

        } catch (error) {
            console.error("Error fetching planner data:", error)
            toast.error("Failed to load shift data")
        } finally {
            setLoading(false)
        }
    }

    const saveShifts = async () => {
        setSaving(true)
        try {
            const { data: sessionData } = await supabase.auth.getSession()
            const user = sessionData?.session?.user
            if (!user) throw new Error("Not authenticated")

            const { data: profile } = await supabase
                .from('profiles')
                .select('hospital_id')
                .eq('id', user.id)
                .single()

            if (!(profile as any)?.hospital_id) throw new Error("No hospital assigned")

            const hospitalId = (profile as any).hospital_id;

            // Format shifts for insertion
            const shiftsToSave = shifts.filter(s => !s.id).map(s => ({
                hospital_id: hospitalId,
                staff_id: s.staff_id,
                start_time: s.start_time,
                end_time: s.end_time,
                shift_type: s.shift_type,
                status: s.status
            }))

            if (shiftsToSave.length > 0) {
                const { error } = await supabase
                    .from('staff_shifts')
                    .insert(shiftsToSave as any)

                if (error) throw error
                toast.success("Shifts saved successfully")
                fetchData() // Reload to get IDs
            } else {
                toast.info("No new shifts to save")
            }

        } catch (error) {
            console.error("Error saving shifts:", error)
            toast.error("Failed to save shifts")
        } finally {
            setSaving(false)
        }
    }

    const handleDrop = (staffId: string, dayIndex: number) => {
        if (!draggedShift) return

        const shiftDate = new Date(currentWeekStart)
        shiftDate.setDate(shiftDate.getDate() + dayIndex)

        const type = draggedShift.type as 'Morning' | 'Evening' | 'Night' | 'On-Call'

        const startTime = new Date(shiftDate)
        const endTime = new Date(shiftDate)

        if (type === 'Morning') {
            startTime.setHours(8, 0, 0, 0)
            endTime.setHours(16, 0, 0, 0)
        } else if (type === 'Evening') {
            startTime.setHours(16, 0, 0, 0)
            endTime.setHours(0, 0, 0, 0)
            endTime.setDate(endTime.getDate() + 1)
        } else if (type === 'Night') {
            startTime.setHours(0, 0, 0, 0)
            endTime.setHours(8, 0, 0, 0)
        } else {
            // On-Call
            startTime.setHours(8, 0, 0, 0)
            endTime.setHours(8, 0, 0, 0)
            endTime.setDate(endTime.getDate() + 1)
        }

        const newShift: Shift = {
            staff_id: staffId,
            start_time: startTime.toISOString(),
            end_time: endTime.toISOString(),
            shift_type: type,
            status: 'Draft'
        }

        setShifts([...shifts, newShift])
        setDraggedShift(null)
    }

    const removeShift = async (shift: Shift, index: number) => {
        if (shift.id) {
            // Delete from DB if it exists
            try {
                const { error } = await supabase.from('staff_shifts').delete().eq('id', shift.id)
                if (error) throw error
                toast.success("Shift removed")
            } catch (err) {
                console.error("Delete error:", err)
                toast.error("Failed to remove shift")
                return
            }
        }

        // Remove from UI state
        const newShifts = [...shifts]
        newShifts.splice(index, 1)
        setShifts(newShifts)
    }

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(currentWeekStart)
        d.setDate(d.getDate() + i)
        return d
    })

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold font-serif text-[#2D2D2D]">Shift Planner</h2>
                    <p className="text-sm text-[#B8A99A]">Drag and drop shifts to assign schedules</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-white rounded-xl border border-[#B8A99A]/20 p-1">
                        <button
                            onClick={() => {
                                const prev = new Date(currentWeekStart)
                                prev.setDate(prev.getDate() - 7)
                                setCurrentWeekStart(prev)
                            }}
                            className="h-8 w-8 rounded-lg flex items-center justify-center text-[#B8A99A] hover:bg-gray-50"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <span className="text-sm font-bold text-[#2D2D2D] px-2">
                            {dates[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {dates[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        <button
                            onClick={() => {
                                const next = new Date(currentWeekStart)
                                next.setDate(next.getDate() + 7)
                                setCurrentWeekStart(next)
                            }}
                            className="h-8 w-8 rounded-lg flex items-center justify-center text-[#B8A99A] hover:bg-gray-50"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>

                    <button
                        onClick={saveShifts}
                        disabled={saving}
                        className="bg-[#2D2D2D] hover:bg-black text-white rounded-xl px-4 py-2 flex items-center text-sm font-medium transition-colors disabled:opacity-50"
                    >
                        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Save Changes
                    </button>
                </div>
            </div>

            {/* Shift Palette */}
            <div className="bg-white p-4 rounded-2xl border border-[#B8A99A]/20 flex flex-wrap gap-4 shadow-sm">
                <span className="text-sm font-bold text-[#2D2D2D] flex items-center mr-2">Shift Types:</span>
                {SHIFT_TYPES.map(type => (
                    <div
                        key={type.id}
                        draggable
                        onDragStart={(e) => {
                            e.dataTransfer.setData('shiftType', type.id)
                            setDraggedShift({ type: type.id })
                        }}
                        onDragEnd={() => setDraggedShift(null)}
                        className={cn(
                            "px-4 py-2 rounded-xl border cursor-grab active:cursor-grabbing flex flex-col gap-1 transition-transform hover:-translate-y-1 shadow-sm",
                            type.color
                        )}
                    >
                        <span className="text-xs font-black uppercase tracking-wider">{type.label}</span>
                        <span className="text-[10px] font-medium opacity-80">{type.time}</span>
                    </div>
                ))}
            </div>

            {/* Grid */}
            <div className="bg-white rounded-[24px] border border-[#B8A99A]/20 shadow-sm overflow-hidden relative">
                {loading && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex items-center justify-center">
                        <Loader2 className="w-8 h-8 animate-spin text-[#FF9B85]" />
                    </div>
                )}

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-[#B8A99A]/10 bg-gray-50/50">
                                <th className="p-4 font-bold text-sm text-[#B8A99A] sticky left-0 bg-white/95 backdrop-blur z-20 w-48 border-r border-[#B8A99A]/10">
                                    Staff Member
                                </th>
                                {dates.map((date, i) => (
                                    <th key={i} className="p-4 text-center border-l border-[#B8A99A]/10 min-w-[120px]">
                                        <div className="text-[10px] font-black uppercase text-[#B8A99A] tracking-wider">{days[i]}</div>
                                        <div className={cn(
                                            "text-lg font-serif font-bold",
                                            date.toDateString() === new Date().toDateString() ? "text-[#FF9B85]" : "text-[#2D2D2D]"
                                        )}>
                                            {date.getDate()}
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {staff.map((person) => (
                                <tr key={person.id} className="border-b border-[#B8A99A]/5 hover:bg-gray-50/50 transition-colors">
                                    <td className="p-4 sticky left-0 bg-white/95 backdrop-blur z-10 border-r border-[#B8A99A]/10">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-[#FFF8F0] border border-[#FFCDA2]/30 flex items-center justify-center text-xs font-bold text-[#FF9B85] shrink-0">
                                                {person.full_name?.split(' ').map(n => n[0]).join('') || 'U'}
                                            </div>
                                            <div className="overflow-hidden">
                                                <div className="text-sm font-bold text-[#2D2D2D] truncate">{person.full_name}</div>
                                                <div className="text-[10px] text-[#B8A99A] uppercase tracking-wider font-medium">{person.role}</div>
                                            </div>
                                        </div>
                                    </td>

                                    {dates.map((date, i) => {
                                        // Find shifts for this person on this day
                                        const dayShifts = shifts.map((s, idx) => ({ ...s, originalIndex: idx })).filter(s => {
                                            if (s.staff_id !== person.id) return false
                                            const shiftDate = new Date(s.start_time)
                                            return shiftDate.getDate() === date.getDate() && shiftDate.getMonth() === date.getMonth()
                                        })

                                        return (
                                            <td
                                                key={i}
                                                className="p-2 border-l border-[#B8A99A]/10 relative min-h-[80px]"
                                                onDragOver={(e) => {
                                                    e.preventDefault()
                                                    e.currentTarget.classList.add('bg-gray-100/50')
                                                }}
                                                onDragLeave={(e) => {
                                                    e.currentTarget.classList.remove('bg-gray-100/50')
                                                }}
                                                onDrop={(e) => {
                                                    e.preventDefault()
                                                    e.currentTarget.classList.remove('bg-gray-100/50')
                                                    handleDrop(person.id, i)
                                                }}
                                            >
                                                <div className="flex flex-col gap-2 min-h-[60px] p-1">
                                                    {dayShifts.map((s) => {
                                                        const typeDef = SHIFT_TYPES.find(t => t.id === s.shift_type)
                                                        return (
                                                            <div
                                                                key={s.id || s.originalIndex}
                                                                className={cn(
                                                                    "relative group px-2 py-1.5 rounded-lg border text-xs font-bold flex flex-col transition-all",
                                                                    typeDef?.color || "bg-gray-100",
                                                                    s.status === 'Draft' ? "opacity-70 border-dashed" : "shadow-sm"
                                                                )}
                                                            >
                                                                <div className="flex items-center justify-between">
                                                                    <span className="uppercase tracking-wider">{s.shift_type.charAt(0)}</span>
                                                                    {s.status === 'Draft' && <span className="text-[8px] bg-white/50 px-1 rounded">Draft</span>}
                                                                </div>

                                                                {/* Delete overlay */}
                                                                <button
                                                                    onClick={() => removeShift(s, s.originalIndex)}
                                                                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity transform scale-75 hover:scale-100"
                                                                >
                                                                    <X size={12} />
                                                                </button>
                                                            </div>
                                                        )
                                                    })}
                                                    {dayShifts.length === 0 && (
                                                        <div className="h-full flex items-center justify-center text-[10px] text-[#B8A99A]/50 uppercase font-black tracking-widest pointer-events-none">
                                                            Drop Free
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        )
                                    })}
                                </tr>
                            ))}
                            {staff.length === 0 && !loading && (
                                <tr>
                                    <td colSpan={8} className="p-8 text-center text-[#B8A99A]">
                                        No staff profiles found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
} 
