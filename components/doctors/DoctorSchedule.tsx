"use client"

import { useState } from "react"
import {
    Calendar as CalendarIcon,
    Clock,
    User,
    Plus,
    ChevronLeft,
    ChevronRight,
    Settings,
    Power,
    MoreVertical,
    Coffee,
    Plane,
    AlertCircle,
    Copy,
    PlusCircle,
    LayoutGrid,
    CalendarDays
} from "lucide-react"
import { cn } from "@/lib/utils"
import { getDeptPatients, getDeptDoctors } from "@/lib/data/seed-helpers"

// --- Types ---
interface AppointmentSlot {
    id: string
    title: string
    time: string
    duration: string
    type: "booked" | "break" | "leave" | "emergency" | "available"
    patient?: string
}

interface DayAvailability {
    day: string
    enabled: boolean
    start: string
    end: string
    breaks: string[]
}

// --- Mock Data (seed-backed) ---
const _schedPts = getDeptPatients('cardiology', 3)
const MOCK_APPOINTMENTS: AppointmentSlot[] = [
    { id: "1", title: "Monthly Consultation", patient: _schedPts[0]?.name, time: "09:00 AM", duration: "45m", type: "booked" },
    { id: "2", title: "Break", time: "11:00 AM", duration: "30m", type: "break" },
    { id: "3", title: "Follow-up", patient: _schedPts[1]?.name, time: "11:30 AM", duration: "30m", type: "booked" },
    { id: "4", title: "Emergency Surgery", patient: _schedPts[2]?.name, time: "01:00 PM", duration: "2h", type: "emergency" },
    { id: "5", title: "Clinical Rounds", time: "03:30 PM", duration: "1h", type: "booked" },
    { id: "6", title: "Available", time: "04:30 PM", duration: "30m", type: "available" },
]

const MOCK_LEAVE_REQUESTS = [
    { id: "l1", type: "Annual Leave", date: "Mar 12 - Mar 15", status: "Pending" },
    { id: "l2", type: "Medical Conf", date: "Apr 05", status: "Approved" },
]

export function DoctorSchedule() {
    const [activeTab, setActiveTab] = useState<"week" | "month">("week")
    const [availability, setAvailability] = useState<DayAvailability[]>([
        { day: "Monday", enabled: true, start: "09:00 AM", end: "05:00 PM", breaks: ["12:00 PM"] },
        { day: "Tuesday", enabled: true, start: "09:00 AM", end: "05:00 PM", breaks: ["12:00 PM"] },
        { day: "Wednesday", enabled: true, start: "09:00 AM", end: "01:00 PM", breaks: [] },
        { day: "Thursday", enabled: true, start: "09:00 AM", end: "05:00 PM", breaks: ["12:00 PM"] },
        { day: "Friday", enabled: true, start: "09:00 AM", end: "05:00 PM", breaks: ["12:00 PM"] },
        { day: "Saturday", enabled: false, start: "10:00 AM", end: "02:00 PM", breaks: [] },
        { day: "Sunday", enabled: false, start: "Off", end: "Off", breaks: [] },
    ])

    return (
        <div className="flex flex-col lg:flex-row gap-8 p-8 bg-[#FDFCFB]/50 min-h-screen">

            {/* --- Left Column (40%) --- */}
            <div className="w-full lg:w-[40%] space-y-6">
                {/* Profile Summary Card */}
                <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_25px_rgba(0,0,0,0.04)] border border-[#B8A99A]/10 flex items-center gap-4">
                    <div className="h-14 w-14 rounded-full bg-gradient-to-br from-[#FFCDA2] to-[#FF9B85] flex items-center justify-center text-white text-xl font-serif font-bold">
                        {getDeptDoctors('cardiology', 1)[0]?.name.split(' ').map((n: string) => n[0]).join('')}
                    </div>
                    <div className="flex-1">
                        <h2 className="text-lg font-serif font-bold text-[#2D2D2D]">{getDeptDoctors('cardiology', 1)[0]?.name}</h2>
                        <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-tight">{getDeptDoctors('cardiology', 1)[0]?.specialty} • Room 402</p>
                    </div>
                    <button className="h-10 w-10 rounded-full border border-[#B8A99A]/15 flex items-center justify-center text-[#B8A99A] hover:text-[#2D2D2D] transition-colors">
                        <Settings size={18} />
                    </button>
                </div>

                {/* Weekly Availability Editor */}
                <div className="bg-white rounded-[24px] p-8 shadow-[0_4px_25px_rgba(0,0,0,0.04)] border border-[#B8A99A]/10">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Weekly Availability</h3>
                        <button className="text-[10px] font-bold text-[#FF9B85] uppercase tracking-wider hover:underline">Edit All Slots</button>
                    </div>

                    <div className="space-y-4">
                        {availability.map((day, idx) => (
                            <div key={day.day} className="flex items-center gap-4 group">
                                <div className="w-20 text-xs font-bold text-[#2D2D2D]">{day.day}</div>
                                <div className="flex-1 flex items-center gap-3">
                                    <div className="flex-1 h-10 px-4 rounded-xl bg-[#FDFCFB] border border-[#B8A99A]/10 flex items-center justify-between group-hover:border-[#FFCDA2]/30 transition-all">
                                        <span className={cn("text-[11px] font-medium", day.enabled ? "text-[#2D2D2D]" : "text-[#B8A99A]")}>
                                            {day.enabled ? `${day.start} - ${day.end}` : "Unavailable / Off"}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            {day.breaks.length > 0 && <Coffee size={12} className="text-[#B8A99A]" />}
                                            <ChevronRight size={14} className="text-[#B8A99A]" />
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {
                                            const newAvail = [...availability]
                                            newAvail[idx].enabled = !newAvail[idx].enabled
                                            setAvailability(newAvail)
                                        }}
                                        className={cn(
                                            "h-10 w-10 rounded-xl flex items-center justify-center transition-all",
                                            day.enabled ? "bg-[#FFCDA2]/10 text-[#FF9B85]" : "bg-gray-100 text-[#B8A99A]"
                                        )}
                                    >
                                        <Power size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Leave Requests */}
                <div className="bg-white rounded-[24px] p-8 shadow-[0_4px_25px_rgba(0,0,0,0.04)] border border-[#B8A99A]/10">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Leave Requests</h3>
                        <button className="h-10 px-4 rounded-full bg-[#FFCDA2] text-white text-[10px] font-bold shadow-md shadow-[#FFCDA2]/20 hover:bg-[#FFB070] transition-all flex items-center gap-2">
                            <Plus size={14} /> Request Leave
                        </button>
                    </div>

                    <div className="space-y-3">
                        {MOCK_LEAVE_REQUESTS.map(req => (
                            <div key={req.id} className="p-4 rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/10 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-lg bg-[#B8A99A]/10 flex items-center justify-center text-[#B8A99A]">
                                        <Plane size={14} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-[#2D2D2D]">{req.type}</p>
                                        <p className="text-[10px] text-[#B8A99A]">{req.date}</p>
                                    </div>
                                </div>
                                <span className={cn(
                                    "px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider",
                                    req.status === "Approved" ? "bg-green-50 text-green-600" : "bg-orange-50 text-orange-600"
                                )}>
                                    {req.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* --- Right Column (60%) --- */}
            <div className="w-full lg:w-[60%] flex flex-col space-y-6">
                {/* Calendar Toolbar */}
                <div className="bg-white rounded-[24px] p-4 shadow-[0_4px_25px_rgba(0,0,0,0.04)] border border-[#B8A99A]/10 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                            <button className="p-2 rounded-full hover:bg-gray-50 text-[#B8A99A]"><ChevronLeft size={18} /></button>
                            <h4 className="text-sm font-serif font-bold text-[#2D2D2D] px-2">February 13 - 19, 2026</h4>
                            <button className="p-2 rounded-full hover:bg-gray-50 text-[#B8A99A]"><ChevronRight size={18} /></button>
                        </div>
                        <button className="px-4 py-1.5 rounded-full bg-[#FDFCFB] border border-[#B8A99A]/10 text-[10px] font-bold text-[#2D2D2D]">Today</button>
                    </div>

                    <div className="flex items-center gap-1 p-1 bg-[#FDFCFB] border border-[#B8A99A]/10 rounded-full">
                        <button
                            onClick={() => setActiveTab("week")}
                            className={cn(
                                "px-4 py-1.5 rounded-full text-[10px] font-bold transition-all",
                                activeTab === "week" ? "bg-[#FFCDA2] text-white" : "text-[#B8A99A]"
                            )}
                        >Week</button>
                        <button
                            onClick={() => setActiveTab("month")}
                            className={cn(
                                "px-4 py-1.5 rounded-full text-[10px] font-bold transition-all",
                                activeTab === "month" ? "bg-[#FFCDA2] text-white" : "text-[#B8A99A]"
                            )}
                        >Month</button>
                    </div>
                </div>

                {/* Schedule Grid */}
                <div className="flex-1 bg-white rounded-[24px] shadow-[0_4px_25px_rgba(0,0,0,0.04)] border border-[#B8A99A]/10 overflow-hidden flex flex-col">
                    {/* Legend */}
                    <div className="px-8 py-4 border-b border-[#B8A99A]/10 flex flex-wrap gap-6 bg-[#FDFCFB]">
                        <div className="flex items-center gap-2"><div className="h-3 w-3 rounded bg-[#FFCDA2]/20 border border-[#FFCDA2]" /> <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-wider">Available</span></div>
                        <div className="flex items-center gap-2"><div className="h-3 w-3 rounded bg-[#FFCDA2]" /> <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-wider">Booked</span></div>
                        <div className="flex items-center gap-2"><div className="h-3 w-3 rounded bg-gray-50 border border-dashed border-[#B8A99A]/30" /> <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-wider">Break</span></div>
                        <div className="flex items-center gap-2"><div className="h-3 w-3 rounded bg-[#FF9B85] outline outline-1 outline-offset-1 outline-[#FF9B85]" /> <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-wider">Emergency Only</span></div>
                    </div>

                    <div className="flex-1 overflow-auto relative">
                        {/* Timeline sidebar */}
                        <div className="absolute top-0 left-0 w-20 h-full border-r border-[#B8A99A]/5 flex flex-col pt-4">
                            {Array.from({ length: 12 }).map((_, i) => (
                                <div key={i} className="h-20 px-4 text-[9px] font-bold text-[#B8A99A] uppercase text-right leading-none">
                                    {i + 8}:00 AM
                                </div>
                            ))}
                        </div>

                        {/* Grid Content */}
                        <div className="ml-20 min-w-[600px] h-full relative">
                            {/* Day headers */}
                            <div className="h-10 border-b border-[#B8A99A]/5 flex sticky top-0 bg-white/80 backdrop-blur-md z-10">
                                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => (
                                    <div key={day} className={cn(
                                        "flex-1 flex flex-col items-center justify-center border-r border-[#B8A99A]/5 last:border-0",
                                        i === 4 && "bg-[#FFCDA2]/5" // Highlight today (Fri Feb 13)
                                    )}>
                                        <span className="text-[10px] font-black text-[#2D2D2D] uppercase tracking-widest">{day}</span>
                                        <span className="text-[10px] font-medium text-[#B8A99A]">{13 + (i - 4)} Feb</span>
                                    </div>
                                ))}
                            </div>

                            {/* Grid body */}
                            <div className="flex relative">
                                {/* Horizontal grid lines */}
                                <div className="absolute inset-0 z-0">
                                    {Array.from({ length: 24 }).map((_, i) => (
                                        <div key={i} className="h-10 border-b border-[#B8A99A]/5" />
                                    ))}
                                </div>

                                {/* Vertical columns */}
                                {Array.from({ length: 7 }).map((_, col) => (
                                    <div key={col} className={cn(
                                        "flex-1 border-r border-[#B8A99A]/5 last:border-0 relative h-[960px]",
                                        col === 4 && "bg-[#FFCDA2]/5" // Friday highlight
                                    )}>
                                        {/* Render appointments for Friday (col 4) */}
                                        {col === 4 && MOCK_APPOINTMENTS.map((app, idx) => (
                                            <div
                                                key={app.id}
                                                style={{
                                                    top: `${(idx * 80) + 40}px`, // Simplified for mock
                                                    height: app.duration === "30m" ? "40px" : app.duration === "45m" ? "60px" : app.duration === "1h" ? "80px" : "120px"
                                                }}
                                                className={cn(
                                                    "absolute left-1 right-1 rounded-xl p-3 border-l-4 shadow-sm transition-all hover:scale-[1.02] cursor-pointer z-10",
                                                    app.type === "booked" && "bg-[#FFCDA2] border-[#FF9B85] text-white",
                                                    app.type === "break" && "bg-[#FDFCFB] border-[#B8A99A]/30 text-[#B8A99A] border-dashed border-2",
                                                    app.type === "emergency" && "bg-white border-[#FF9B85] text-[#FF9B85] shadow-[#FF9B85]/10",
                                                    app.type === "available" && "bg-[#FFF8F0] border-[#FFCDA2]/30 text-[#FF9B85] border-dashed border-2"
                                                )}
                                            >
                                                <div className="flex items-center justify-between mb-0.5">
                                                    <p className="text-[10px] font-bold leading-tight">{app.title}</p>
                                                    <span className="text-[8px] font-black opacity-70 uppercase tracking-tighter">{app.time}</span>
                                                </div>
                                                {app.patient && <p className="text-[8px] font-medium opacity-90">{app.patient}</p>}
                                            </div>
                                        ))}

                                        {/* Current Time Indicator on Friday */}
                                        {col === 4 && (
                                            <div className="absolute top-[280px] left-[-8px] right-[-8px] z-20 pointer-events-none">
                                                <div className="h-px bg-[#FF9B85] w-full" />
                                                <div className="h-3 w-3 rounded-full bg-[#FF9B85] shadow-lg absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2" />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating Action Button */}
            <div className="fixed bottom-10 right-10 flex flex-col items-end gap-3 z-50">
                <div className="flex flex-col items-end gap-2 group-hover:opacity-100 opacity-0 transition-all invisible group-hover:visible translate-y-4 group-hover:translate-y-0">
                    <button className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl shadow-xl border border-[#B8A99A]/10 text-xs font-bold text-[#2D2D2D] hover:bg-[#FDFCFB]">
                        Copy Week <Copy size={16} className="text-[#B8A99A]" />
                    </button>
                    <button className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl shadow-xl border border-[#B8A99A]/10 text-xs font-bold text-[#2D2D2D] hover:bg-[#FDFCFB]">
                        Block Slot <AlertCircle size={16} className="text-[#B8A99A]" />
                    </button>
                </div>
                <button className="h-16 w-16 bg-gradient-to-br from-[#FFCDA2] to-[#FF9B85] rounded-[24px] shadow-2xl shadow-[#FFCDA2]/40 flex items-center justify-center text-white transform hover:rotate-90 transition-all">
                    <Plus size={32} strokeWidth={2.5} />
                </button>
            </div>
        </div>
    )
}
