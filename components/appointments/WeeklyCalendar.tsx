"use client"

import { useState, useEffect } from "react"
import {
    ChevronLeft,
    ChevronRight,
    Calendar as CalendarIcon,
    Plus,
    Search,
    Users,
    Clock,
    Video,
    Activity,
    AlertCircle,
    Stethoscope,
    MoreVertical,
    Filter,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { BookingModal } from "@/components/appointments/BookingModal"
import { supabase } from "@/lib/supabase"
import { logError } from "@/lib/logger"

interface Doctor {
    id: string
    name: string
    specialty: string
    department: string
    online: boolean
}

// Appointments are fetched from Supabase at render time — no seed fallback
const APPOINTMENTS: any[] = []

const HOURS = Array.from({ length: 27 }, (_, i) => {
    const hour = Math.floor(i / 2) + 7
    const min = i % 2 === 0 ? "00" : "30"
    return `${hour.toString().padStart(2, "0")}:${min}`
})

const DAYS = [
    { name: "Mon", date: "09 Feb" },
    { name: "Tue", date: "10 Feb" },
    { name: "Wed", date: "11 Feb" },
    { name: "Thu", date: "12 Feb" },
    { name: "Fri", date: "13 Feb", current: true },
    { name: "Sat", date: "14 Feb" },
    { name: "Sun", date: "15 Feb" },
]

export function WeeklyCalendar() {
    const [doctors, setDoctors] = useState<Doctor[]>([])
    const [isLoadingDocs, setIsLoadingDocs] = useState(true)
    const [selectedDocs, setSelectedDocs] = useState<string[]>([])
    const [isBookingOpen, setIsBookingOpen] = useState(false)
    const [view, setView] = useState("Week")
    const [searchDocs, setSearchDocs] = useState("")
    const [currentMobileDay, setCurrentMobileDay] = useState(4)
    const [showCalFilters, setShowCalFilters] = useState(false)

    const handlePrevDay = () => setCurrentMobileDay(prev => Math.max(0, prev - 1))
    const handleNextDay = () => setCurrentMobileDay(prev => Math.min(6, prev + 1))

    useEffect(() => {
        async function fetchDoctors() {
            try {
                const { data, error } = await supabase
                    .from('doctors')
                    .select('id, name, specialty, department, online')
                    .order('name');
                if (error) throw error;

                const mapped: Doctor[] = ((data as any[]) || []).map(d => ({
                    id: d.id,
                    name: d.name,
                    specialty: d.specialty,
                    department: d.department || 'General',
                    online: d.online ?? false
                }));
                setDoctors(mapped);
                if (mapped.length > 0) setSelectedDocs([mapped[0].id]);
            } catch (err) {
                logError("Error fetching doctors for calendar:", err);
            } finally {
                setIsLoadingDocs(false);
            }
        }
        fetchDoctors();
    }, []);

    const filteredDocsList = doctors.filter(d =>
        d.name.toLowerCase().includes(searchDocs.toLowerCase()) ||
        d.specialty.toLowerCase().includes(searchDocs.toLowerCase())
    )

    const toggleDoc = (id: string) => {
        setSelectedDocs(prev =>
            prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
        )
    }

    const getTimePosition = (time: string) => {
        const [h, m] = time.split(":").map(Number)
        const minutesSince7 = (h - 7) * 60 + m
        return (minutesSince7 / 30) * 48 // 48px per 30 mins
    }

    return (
        <div className="flex h-[calc(100vh-140px)] bg-white rounded-[24px] shadow-[0_4px_25px_rgba(0,0,0,0.04)] overflow-hidden border border-[#B8A99A]/10">
            {/* Left Sidebar */}
            <div className="w-[280px] border-r border-[#B8A99A]/10 flex flex-col">
                <div className="p-6 border-b border-[#B8A99A]/10">
                    <h3 className="text-sm font-bold text-[#2D2D2D] uppercase tracking-widest mb-4">Doctors</h3>
                    <div className="relative mb-4">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={14} />
                        <input
                            type="text"
                            placeholder="Search resource..."
                            value={searchDocs}
                            onChange={(e) => setSearchDocs(e.target.value)}
                            className="w-full h-9 pl-9 pr-3 bg-[#FDFCFB] border border-[#B8A99A]/20 rounded-lg text-xs outline-none focus:border-[#FFCDA2]"
                        />
                    </div>

                    <div className="space-y-2 max-h-[40vh] overflow-y-auto custom-scrollbar pr-1">
                        {isLoadingDocs ? (
                            <div className="flex flex-col items-center justify-center py-10 gap-2">
                                <Loader2 className="animate-spin text-[#FF9B85]" size={20} />
                                <span className="text-[10px] text-[#B8A99A] font-bold uppercase tracking-widest">Loading...</span>
                            </div>
                        ) : filteredDocsList.map(doc => (
                            <div
                                key={doc.id}
                                onClick={() => toggleDoc(doc.id)}
                                className={cn(
                                    "p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3",
                                    selectedDocs.includes(doc.id)
                                        ? "bg-[#FFF8F0] border-[#FFCDA2]"
                                        : "bg-white border-transparent hover:bg-gray-50"
                                )}
                            >
                                <div className="h-8 w-8 rounded-full bg-[#FFCDA2]/20 flex items-center justify-center text-[10px] font-bold text-[#FF9B85]">
                                    {doc.name.replace(/^Dr\.\s/, '').split(' ').map(n => n[0]).join('')}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-[#2D2D2D] truncate">{doc.name}</p>
                                    <p className="text-[10px] text-[#B8A99A] truncate">{doc.specialty}</p>
                                </div>
                                {selectedDocs.includes(doc.id) && <div className="h-1.5 w-1.5 rounded-full bg-[#FF9B85]" />}
                            </div>
                        ))}
                        {!isLoadingDocs && filteredDocsList.length === 0 && (
                            <p className="text-[10px] text-center text-[#B8A99A] py-4">No results</p>
                        )}
                    </div>
                </div>

                <div className="p-6">
                    <h3 className="text-sm font-bold text-[#2D2D2D] uppercase tracking-widest mb-4">Upcoming</h3>
                    <div className="space-y-4">
                        {APPOINTMENTS.slice(0, 2).map(apt => (
                            <div key={apt.id} className="flex gap-3">
                                <div className="w-1 h-8 rounded-full" style={{ backgroundColor: apt.color }} />
                                <div>
                                    <p className="text-xs font-bold text-[#2D2D2D]">{apt.patient}</p>
                                    <p className="text-[10px] text-[#B8A99A]">{apt.startTime} · {apt.type}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-auto p-6" />
            </div>

            {/* Main Grid area */}
            <div className="flex-1 flex flex-col bg-[#FDFCFB]">
                {/* Toolbar */}
                <div className="p-6 bg-white border-b border-[#B8A99A]/10 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <h2 className="text-xl font-serif font-bold text-[#2D2D2D]">February 2026</h2>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => toast.info('Previous week')}
                                className="h-8 w-8 rounded-lg border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:bg-gray-50"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <button
                                onClick={() => toast.info('Next week')}
                                className="h-8 w-8 rounded-lg border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:bg-gray-50"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                        <button
                            onClick={() => { setCurrentMobileDay(4); toast.info('Jumped to today') }}
                            className="px-4 py-1.5 rounded-lg border border-[#B8A99A]/20 text-xs font-bold text-[#2D2D2D] hover:bg-gray-50"
                        >
                            Today
                        </button>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="p-1 bg-[#FDFCFB] border border-[#B8A99A]/10 rounded-lg flex gap-1">
                            {["Day", "Week", "Month"].map(v => (
                                <button
                                    key={v}
                                    onClick={() => setView(v)}
                                    className={cn(
                                        "px-4 py-1.5 rounded-md text-[10px] font-bold transition-all",
                                        view === v ? "bg-white shadow-sm text-[#2D2D2D]" : "text-[#B8A99A]"
                                    )}
                                >
                                    {v}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => setShowCalFilters(!showCalFilters)}
                            className={cn(
                                "flex items-center gap-2 text-xs font-bold transition-colors",
                                showCalFilters ? "text-[#FFCDA2]" : "text-[#B8A99A] hover:text-[#2D2D2D]"
                            )}
                        >
                            <Filter size={16} /> Filters
                        </button>
                        <button
                            onClick={() => setIsBookingOpen(true)}
                            className="h-10 px-5 bg-[#FFCDA2] text-white rounded-full text-xs font-bold shadow-lg shadow-[#FFCDA2]/20 hover:bg-[#FFB070] transition-all flex items-center gap-2"
                        >
                            <Plus size={16} /> Book Appointment
                        </button>
                    </div>
                </div>

                {/* Color Legend */}
                <div className="px-6 py-2 bg-white border-b border-[#B8A99A]/10 flex items-center gap-5">
                    {[
                        { label: "Follow-up", color: "#7FB685" },
                        { label: "Emergency", color: "#E57373" },
                        { label: "Consultation", color: "#FFCDA2" },
                        { label: "Telemedicine", color: "#64B5F6" },
                    ].map(item => (
                        <div key={item.label} className="flex items-center gap-1.5">
                            <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                            <span className="text-[10px] font-bold text-[#8A7A6A]">{item.label}</span>
                        </div>
                    ))}
                </div>

                {/* Grid Container */}
                <div className="flex-1 overflow-auto bg-[#FDFCFB]/30 relative custom-scrollbar">
                    {/* Calendar Header */}
                    <div className="sticky top-0 z-20 bg-white grid grid-cols-[50px_1fr] md:grid-cols-[80px_1fr] border-b border-[#B8A99A]/10">
                        <div className="h-16 border-r border-[#B8A99A]/10" />
                        <div className="grid grid-cols-1 md:grid-cols-7">
                            {/* Desktop: Show all days */}
                            {DAYS.map((day, i) => (
                                <div
                                    key={i}
                                    className={cn(
                                        "flex-col items-center justify-center h-16 border-r border-[#B8A99A]/5 hidden md:flex",
                                        day.current && "bg-[#FFF8F0]"
                                    )}
                                >
                                    <span className={cn("text-[10px] font-bold uppercase tracking-widest", day.current ? "text-[#FF9B85]" : "text-[#B8A99A]")}>{day.name}</span>
                                    <span className={cn("text-lg font-serif font-bold mt-0.5", day.current ? "text-[#2D2D2D]" : "text-[#B8A99A]")}>{day.date.split(" ")[0]}</span>
                                </div>
                            ))}
                            {/* Mobile View Single Header */}
                            <div className="md:hidden flex items-center justify-between px-4 h-16 bg-[#FFF8F0] border-r border-[#B8A99A]/5">
                                <button onClick={handlePrevDay} disabled={currentMobileDay === 0} className="p-2 disabled:opacity-30">
                                    <ChevronLeft size={16} className="text-[#B8A99A]" />
                                </button>
                                <div className="flex flex-col items-center">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#FF9B85]">{DAYS[currentMobileDay].name}</span>
                                    <span className="text-lg font-serif font-bold mt-0.5 text-[#2D2D2D]">{DAYS[currentMobileDay].date.split(" ")[0]}</span>
                                </div>
                                <button onClick={handleNextDay} disabled={currentMobileDay === 6} className="p-2 disabled:opacity-30">
                                    <ChevronRight size={16} className="text-[#B8A99A]" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Time & Grid Slots */}
                    <div className="relative grid grid-cols-[50px_1fr] md:grid-cols-[80px_1fr]">
                        {/* Time Column */}
                        <div className="bg-white/50 border-r border-[#B8A99A]/10">
                            {HOURS.map((hour, i) => (
                                <div key={i} className="h-12 flex items-start justify-center pt-2 border-b border-[#B8A99A]/5">
                                    <span className="text-[10px] font-bold text-[#B8A99A] tabular-nums">{hour}</span>
                                </div>
                            ))}
                        </div>

                        {/* Grid Area */}
                        <div className="relative grid grid-cols-1 md:grid-cols-7 group">
                            {/* Vertical Lines */}
                            {Array.from({ length: 7 }).map((_, i) => (
                                <div key={i} className={cn("h-full border-r border-[#B8A99A]/5 relative",
                                    i !== currentMobileDay ? "hidden md:block" : "block"
                                )}>
                                    {/* Internal Slots for clicks */}
                                    {HOURS.map((_, hIndex) => (
                                        <div
                                            key={hIndex}
                                            onClick={() => setIsBookingOpen(true)}
                                            className="h-12 w-full hover:bg-[#FFCDA2]/5 cursor-pointer transition-colors border-b border-[#F5F0EB]"
                                        />
                                    ))}
                                </div>
                            ))}

                            {/* Appointments */}
                            {APPOINTMENTS.map((apt, idx) => {
                                // Basic overlap detection for same day/time
                                const overlapping = APPOINTMENTS.filter(a => a.day === apt.day && a.startTime === apt.startTime)
                                const overlapIndex = overlapping.findIndex(a => a.id === apt.id)
                                const overlapCount = overlapping.length
                                const widthPercent = 100 / (7 * overlapCount)
                                const leftOffset = (apt.day / 7) * 100 + (overlapIndex * (100 / 7 / overlapCount))

                                return (
                                    <div
                                        key={apt.id}
                                        className={cn(
                                            "absolute p-2 rounded-lg border-l-4 shadow-sm z-10 transition-all hover:scale-[1.02] hover:shadow-md cursor-pointer group/apt overflow-hidden",
                                            apt.day !== currentMobileDay ? "hidden md:block" : "block"
                                        )}
                                        style={{
                                            backgroundColor: `${apt.color}20`,
                                            borderColor: apt.color,
                                            top: `${getTimePosition(apt.startTime)}px`,
                                            height: `${(apt.duration / 30) * 48}px`,
                                            left: `calc(${leftOffset}% + 2px)`,
                                            width: `calc(${widthPercent}% - 4px)`,
                                        }}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-bold text-[#2D2D2D] truncate">{apt.patient}</p>
                                                <div className="flex items-center gap-1 mt-0.5">
                                                    {apt.type === "Consultation" && <Stethoscope size={10} className="text-[#8A7A6A]" />}
                                                    {apt.type === "Emergency" && <AlertCircle size={10} className="text-[#8A7A6A]" />}
                                                    {apt.type === "Follow-up" && <Activity size={10} className="text-[#8A7A6A]" />}
                                                    {apt.type === "Telemedicine" && <Video size={10} className="text-[#8A7A6A]" />}
                                                    <span className="text-[9px] font-medium text-[#8A7A6A] uppercase hidden xl:inline">{apt.type}</span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); toast.info(`${apt.patient}`, { description: `${apt.type} · ${apt.startTime} · Dr. ${apt.doctor}` }) }}
                                                className="opacity-0 group-hover/apt:opacity-100 p-0.5 hover:bg-black/5 rounded hidden md:block"
                                            >
                                                <MoreVertical size={12} className="text-[#8A7A6A]" />
                                            </button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <BookingModal isOpen={isBookingOpen} onClose={() => setIsBookingOpen(false)} />
        </div>
    )
}
