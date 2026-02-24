"use client"

import { useState, useEffect } from "react"
import {
    X,
    Search,
    UserPlus,
    Calendar as CalendarIcon,
    Clock,
    ChevronLeft,
    ChevronRight,
    Check,
    Stethoscope,
    Activity,
    AlertCircle,
    Video,
    ChevronDown,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
// import { PATIENTS } from "@/lib/data/seed" // Removed
import { createAppointment, searchPatients } from "@/lib/data/supabase-queries"
import { toast } from "sonner"
import { useFocusTrap } from "@/hooks/useFocusTrap"

interface Doctor {
    id: string
    name: string
    department: string
    online: boolean
}

interface BookingModalProps {
    isOpen: boolean
    onClose: () => void
}

const TIMES = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM"]

const APPOINTMENT_TYPES = [
    { id: "consult", label: "Consultation", sub: "Standard checkup", icon: Stethoscope },
    { id: "follow", label: "Follow-up", sub: "Routine review", icon: Activity },
    { id: "emergency", label: "Emergency", sub: "Urgent care", icon: AlertCircle },
    { id: "tele", label: "Telemedicine", sub: "Online video call", icon: Video },
]

export function BookingModal({ isOpen, onClose }: BookingModalProps) {
    const [doctors, setDoctors] = useState<Doctor[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [selectedDept, setSelectedDept] = useState("")
    const [selectedDoctor, setSelectedDoctor] = useState("")
    const [selectedTime, setSelectedTime] = useState("10:00 AM")
    const [selectedType, setSelectedType] = useState("consult")
    const [visible, setVisible] = useState(false)

    // Recurring State
    const [isRecurring, setIsRecurring] = useState(false)
    const [recurrenceFreq, setRecurrenceFreq] = useState("Weekly")
    const [recurrenceEnd, setRecurrenceEnd] = useState("")

    // Patient Search State
    const [searchQuery, setSearchQuery] = useState("")
    const [searchResults, setSearchResults] = useState<any[]>([])
    const [selectedPatient, setSelectedPatient] = useState<any>(null)
    const [isSearching, setIsSearching] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [notes, setNotes] = useState("")
    const containerRef = useFocusTrap(isOpen)

    useEffect(() => {
        async function fetchDoctors() {
            try {
                const { data, error } = await supabase
                    .from('doctors')
                    .select('id, name, department, online')
                    .order('name');
                if (error) throw error;

                const mapped: Doctor[] = ((data as any[]) || []).map(d => ({
                    id: d.id,
                    name: d.name,
                    department: d.department || 'General',
                    online: d.online ?? false
                }));
                setDoctors(mapped);

                if (mapped.length > 0) {
                    setSelectedDept(mapped[0].department);
                    setSelectedDoctor(mapped[0].id);
                }
            } catch (err) {
                console.error("Error fetching doctors for booking:", err);
            } finally {
                setIsLoading(false);
            }
        }

        if (isOpen) {
            fetchDoctors();
            document.body.style.overflow = "hidden"
            setTimeout(() => setVisible(true), 10)
        } else {
            setVisible(false)
            document.body.style.overflow = "unset"
        }
    }, [isOpen])

    const departmentList = Array.from(new Set(doctors.map(d => d.department))).sort().map(dept => ({
        id: dept.toLowerCase().replace(/\s+/g, '-'),
        name: dept,
        icon: Activity,
    }))

    const filteredDoctors = doctors.filter(d =>
        d.department.toLowerCase().replace(/\s+/g, '-') === selectedDept ||
        d.department === selectedDept
    )

    // Search Patients
    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchQuery.length > 2) {
                setIsSearching(true)
                try {
                    const results = await searchPatients(searchQuery)
                    setSearchResults(results || [])
                } catch (error) {
                    console.error(error)
                } finally {
                    setIsSearching(false)
                }
            } else {
                setSearchResults([])
            }
        }, 300)

        return () => clearTimeout(delayDebounceFn)
    }, [searchQuery])

    const handleBookAppointment = async () => {
        if (!selectedPatient || !selectedDoctor) {
            toast.error("Please select a patient and a doctor")
            return
        }

        setIsSubmitting(true)
        try {
            // Calculate scheduled_time based on selected date (mocking date for now) and time
            // For now, let's just use the selected time string and a mock date
            // In a real app, you'd parse the date and time properly.

            await createAppointment({
                patient_id: selectedPatient.id,
                doctor_id: selectedDoctor,
                department: selectedDept,
                date: new Date().toISOString().split('T')[0], // Mock: Today
                time: selectedTime,
                type: selectedType,
                status: 'scheduled',
                notes: notes,
                booking_channel: 'Reception',
                created_at: new Date().toISOString(),
                is_recurring: isRecurring,
                recurrence_rule: isRecurring ? JSON.stringify({ freq: recurrenceFreq, endDate: recurrenceEnd || null, count: 10 }) : null
            })

            toast.success("Appointment booked successfully")
            onClose()
            // Reset
            setSelectedPatient(null)
            setNotes("")
            setSearchQuery("")
        } catch (error) {
            console.error(error)
            toast.error("Failed to book appointment")
        } finally {
            setIsSubmitting(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Overlay */}
            <div
                className={cn(
                    "absolute inset-0 bg-[#2D2D2D]/40 backdrop-blur-sm transition-opacity duration-300",
                    visible ? "opacity-100" : "opacity-0"
                )}
                onClick={onClose}
            />

            {/* Modal */}
            <div
                ref={containerRef}
                className={cn(
                    "relative w-full max-w-[560px] bg-white rounded-[24px] shadow-2xl transition-all duration-300 transform",
                    visible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-4"
                )}
            >
                {/* Header */}
                <div className="p-6 border-b border-[#B8A99A]/10 flex items-center justify-between">
                    <h2 className="text-2xl font-serif font-bold text-[#2D2D2D]" id="booking-modal-title">Book Appointment</h2>
                    <button
                        onClick={onClose}
                        aria-label="Close booking modal"
                        className="h-10 w-10 rounded-full flex items-center justify-center text-muted hover:bg-gray-50 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div
                    className="p-6 max-h-[70vh] overflow-y-auto space-y-8 custom-scrollbar"
                    role="form"
                    aria-labelledby="booking-modal-title"
                >

                    {/* 1. Patient Selection */}
                    <div className="space-y-3">
                        <label htmlFor="patient-search" className="text-[10px] font-bold text-muted uppercase tracking-widest">Select Patient</label>
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
                            <input
                                id="patient-search"
                                type="text"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value)
                                    if (e.target.value === "") setSelectedPatient(null)
                                }}
                                placeholder="Search by name..."
                                className="w-full h-11 pl-11 pr-4 bg-[#FDFCFB] border border-[#B8A99A]/20 rounded-full text-sm outline-none focus:border-[#FFCDA2] transition-all"
                            />
                            {isSearching && <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-[#FFCDA2]" size={16} />}
                        </div>

                        {/* Search Results / Selected Patient */}
                        {selectedPatient ? (
                            <div className="flex items-center justify-between p-3 bg-[#FFF8F0] border border-[#FFCDA2] rounded-xl animate-in fade-in slide-in-from-top-2">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-full bg-[#FFCDA2] flex items-center justify-center text-white font-bold text-xs">
                                        {selectedPatient.full_name[0]}
                                    </div>
                                    <div>
                                        <div className="text-sm font-bold text-[#2D2D2D]">{selectedPatient.full_name}</div>
                                        <div className="text-[10px] text-muted">{selectedPatient.age} yrs • {selectedPatient.gender} • {selectedPatient.phone}</div>
                                    </div>
                                </div>
                                <button onClick={() => { setSelectedPatient(null); setSearchQuery("") }} className="p-1 hover:bg-[#FFCDA2]/20 rounded-full text-[#B8A99A] transition-colors">
                                    <X size={14} />
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {searchResults.length > 0 && (
                                    <div className="absolute z-10 w-full max-w-[512px] bg-white border border-[#E2D9D0] rounded-xl shadow-lg overflow-hidden">
                                        {searchResults.map(patient => (
                                            <div
                                                key={patient.id}
                                                onClick={() => {
                                                    setSelectedPatient(patient)
                                                    setSearchQuery(patient.full_name)
                                                    setSearchResults([])
                                                }}
                                                className="p-3 hover:bg-[#FFF8F0] cursor-pointer border-b border-[#FDFCFB] last:border-0 flex items-center justify-between group"
                                            >
                                                <span className="text-sm font-bold text-[#2D2D2D] group-hover:text-[#FF9B85] transition-colors">{patient.full_name}</span>
                                                <span className="text-xs text-muted">{patient.phone}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {!selectedPatient && searchQuery.length < 3 && (
                                    <div className="text-xs text-muted pl-4 pt-1">Type at least 3 characters to search</div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* 2. Department & Doctor */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-muted uppercase tracking-widest">Specialization & Doctor</label>
                            <div className="flex items-center gap-1 text-[10px] font-bold text-[#FF9B85] uppercase cursor-pointer">
                                View All <ChevronRight size={12} />
                            </div>
                        </div>

                        <div className="p-1 bg-[#FDFCFB] border border-[#B8A99A]/10 rounded-full flex gap-1 overflow-x-auto scrollbar-none">
                            {departmentList.map(dept => (
                                <button
                                    key={dept.id}
                                    onClick={() => setSelectedDept(dept.id)}
                                    className={cn(
                                        "shrink-0 px-6 py-2 text-[10px] font-bold rounded-full transition-all flex items-center justify-center gap-2",
                                        selectedDept === dept.id ? "bg-white shadow-sm text-[#2D2D2D]" : "text-muted hover:text-[#2D2D2D]"
                                    )}
                                >
                                    <dept.icon size={12} /> {dept.name}
                                </button>
                            ))}
                        </div>

                        {isLoading ? (
                            <div className="h-[120px] w-full flex items-center justify-center bg-[#FDFCFB] border border-dashed border-[#B8A99A]/20 rounded-2xl">
                                <Loader2 className="animate-spin text-[#FFCDA2]" size={24} />
                            </div>
                        ) : (
                            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
                                {filteredDoctors.map(doc => (
                                    <div
                                        key={doc.id}
                                        onClick={() => setSelectedDoctor(doc.id)}
                                        className={cn(
                                            "shrink-0 w-[180px] p-4 rounded-2xl border transition-all cursor-pointer flex flex-col items-center text-center",
                                            selectedDoctor === doc.id
                                                ? "bg-[#FFF8F0] border-[#FFCDA2] shadow-sm"
                                                : "bg-[#FDFCFB] border-[#B8A99A]/10 hover:border-[#FFCDA2]/50"
                                        )}
                                    >
                                        <div className="h-14 w-14 rounded-full bg-[#FFCDA2]/20 flex items-center justify-center mb-3">
                                            {selectedDoctor === doc.id ? (
                                                <Check className="text-[#FFCDA2]" size={20} />
                                            ) : (
                                                <div className="h-full w-full rounded-full bg-gradient-to-br from-[#FFCDA2] to-[#FF9B85] flex items-center justify-center text-white text-lg font-serif font-bold">
                                                    {doc.name.replace('Dr.', '').trim()[0]}
                                                </div>
                                            )}
                                        </div>
                                        <span className="text-sm font-bold text-[#2D2D2D] line-clamp-1">{doc.name}</span>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <div className={cn("h-1.5 w-1.5 rounded-full", doc.online ? "bg-green-500" : "bg-gray-300")} />
                                            <span className="text-[10px] font-medium text-muted">{doc.online ? "Available Today" : "Next: Thurs 10 AM"}</span>
                                        </div>
                                    </div>
                                ))}
                                {filteredDoctors.length === 0 && (
                                    <div className="w-full text-center py-8 text-muted text-xs font-bold uppercase tracking-widest">
                                        No doctors in this department
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* 3. Date & Time */}
                    <div className="space-y-4">
                        <label className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">Date & Time Slots</label>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="h-11 px-4 bg-[#FDFCFB] border border-[#B8A99A]/20 rounded-xl flex items-center justify-between text-sm text-[#2D2D2D] cursor-pointer hover:border-[#FFCDA2] transition-all">
                                <span className="font-bold flex items-center gap-2"><CalendarIcon size={16} className="text-[#B8A99A]" /> Fri, 13 Feb 2026</span>
                                <ChevronDown size={16} className="text-[#B8A99A]" />
                            </div>
                            <div className="h-11 px-4 bg-[#FDFCFB] border border-[#B8A99A]/20 rounded-xl flex items-center justify-between text-sm text-[#2D2D2D]">
                                <span className="font-bold flex items-center gap-2"><Clock size={16} className="text-[#B8A99A]" /> {selectedTime}</span>
                                <ChevronDown size={16} className="text-[#B8A99A]" />
                            </div>
                        </div>

                        <div className="grid grid-cols-5 gap-2">
                            {TIMES.map(time => (
                                <button
                                    key={time}
                                    onClick={() => setSelectedTime(time)}
                                    className={cn(
                                        "py-2 rounded-lg text-xs font-bold transition-all border",
                                        selectedTime === time
                                            ? "bg-[#FFCDA2] border-[#FFCDA2] text-white shadow-md shadow-[#FFCDA2]/20"
                                            : "bg-white border-muted-light/20 text-muted hover:border-[#FFCDA2] hover:text-[#FF9B85]"
                                    )}
                                >
                                    {time.split(" ")[0]}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 3.1 Recurring Options */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="is-recurring"
                                checked={isRecurring}
                                onChange={(e) => setIsRecurring(e.target.checked)}
                                className="accent-[#FFCDA2] h-4 w-4 rounded border-gray-300"
                            />
                            <label htmlFor="is-recurring" className="text-sm font-bold text-[#2D2D2D] cursor-pointer select-none">Make this a recurring appointment</label>
                        </div>

                        {isRecurring && (
                            <div className="grid grid-cols-2 gap-4 p-4 bg-[#FDFCFB] border border-[#FFCDA2]/30 rounded-2xl animate-in fade-in">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-muted uppercase tracking-widest">Frequency</label>
                                    <select
                                        value={recurrenceFreq}
                                        onChange={(e) => setRecurrenceFreq(e.target.value)}
                                        className="w-full h-11 px-4 bg-white border border-[#B8A99A]/20 rounded-xl text-sm font-medium text-[#2D2D2D] outline-none focus:border-[#FFCDA2] transition-colors"
                                    >
                                        <option value="Daily">Daily</option>
                                        <option value="Weekly">Weekly</option>
                                        <option value="Monthly">Monthly</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-muted uppercase tracking-widest">End Date (Optional)</label>
                                    <input
                                        type="date"
                                        value={recurrenceEnd}
                                        onChange={(e) => setRecurrenceEnd(e.target.value)}
                                        className="w-full h-11 px-4 bg-white border border-[#B8A99A]/20 rounded-xl text-sm font-medium text-[#2D2D2D] outline-none focus:border-[#FFCDA2] transition-colors"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 4. Appointment Type */}
                    <div className="space-y-4">
                        <label className="text-[10px] font-bold text-muted uppercase tracking-widest">Appointment Type</label>
                        <div className="grid grid-cols-2 gap-3">
                            {APPOINTMENT_TYPES.map(type => (
                                <div
                                    key={type.id}
                                    onClick={() => setSelectedType(type.id)}
                                    className={cn(
                                        "p-4 rounded-2xl border transition-all cursor-pointer relative",
                                        selectedType === type.id
                                            ? "bg-[#FFF8F0] border-[#FFCDA2]"
                                            : "bg-[#FDFCFB] border-[#B8A99A]/10 hover:border-[#FFCDA2]/50"
                                    )}
                                >
                                    <div className="flex items-center gap-3 mb-1">
                                        <div className={cn(
                                            "h-8 w-8 rounded-lg flex items-center justify-center transition-colors",
                                            selectedType === type.id ? "bg-[#FFCDA2] text-white" : "bg-[#FDFCFB] border border-[#B8A99A]/10 text-[#B8A99A]"
                                        )}>
                                            <type.icon size={16} />
                                        </div>
                                        <span className="text-sm font-bold text-[#2D2D2D]">{type.label}</span>
                                    </div>
                                    <p className="text-[10px] text-muted leading-tight pl-11">{type.sub}</p>
                                    {selectedType === type.id && (
                                        <div className="absolute top-4 right-4 h-5 w-5 rounded-full bg-[#FFCDA2] flex items-center justify-center">
                                            <Check size={12} className="text-white" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 5. Notes */}
                    <div className="space-y-3">
                        <label htmlFor="appointment-notes" className="text-[10px] font-bold text-muted uppercase tracking-widest">Additional Notes</label>
                        <textarea
                            id="appointment-notes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Add notes for the doctor..."
                            className="w-full h-24 p-4 bg-[#FDFCFB] border border-[#B8A99A]/20 rounded-2xl text-sm outline-none focus:border-[#FFCDA2] transition-all resize-none"
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-[#B8A99A]/10 flex items-center justify-end gap-4 bg-gray-50/50 rounded-b-[24px]">
                    <button
                        onClick={onClose}
                        className="text-sm font-bold text-muted hover:text-[#2D2D2D] transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleBookAppointment}
                        disabled={isSubmitting || !selectedPatient || !selectedDoctor}
                        className="h-11 px-8 rounded-full bg-[#FFCDA2] text-white text-sm font-bold shadow-lg shadow-[#FFCDA2]/20 hover:bg-[#FFB070] transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (
                            <Loader2 className="animate-spin" size={18} />
                        ) : (
                            <CalendarIcon size={18} />
                        )}
                        {isSubmitting ? "Booking..." : "Book Appointment"}
                    </button>
                </div>
            </div>
        </div>
    )
}
