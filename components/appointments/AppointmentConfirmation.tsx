"use client"

import { useState } from "react"
import {
    Check,
    Calendar,
    Clock,
    MapPin,
    Navigation,
    Copy,
    Bell,
    ChevronRight,
    Stethoscope,
    QrCode,
    Share2,
    Trash2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { getDeptDoctors } from "@/lib/data/seed-helpers"

const _confirmDoc = getDeptDoctors('cardiology', 1)[0]

interface AppointmentConfirmationProps {
    confirmationNumber?: string
    doctor?: {
        name: string
        specialty: string
        avatar?: string
    }
    appointment?: {
        date: string
        time: string
        location: string
        type: string
    }
}

export function AppointmentConfirmation({
    confirmationNumber = "HMS-BK-772910",
    doctor = {
        name: _confirmDoc?.name || "Doctor",
        specialty: _confirmDoc?.specialty || "Cardiologist",
    },
    appointment = {
        date: "Friday, 13 Feb 2026",
        time: "10:00 AM - 10:45 AM",
        location: "Block B, Room 402, 4th Floor",
        type: "Consultation"
    }
}: AppointmentConfirmationProps) {
    const [reminders, setReminders] = useState(true)

    return (
        <div className="w-full max-w-[400px] bg-[#FDFCFB] rounded-[32px] shadow-[0_10px_50px_rgba(0,0,0,0.06)] overflow-hidden border border-[#B8A99A]/10 relative">
            {/* Top Gradient Decoration */}
            <div className="h-32 bg-gradient-to-b from-[#FFCDA2]/20 to-transparent absolute top-0 left-0 right-0" />

            <div className="relative pt-12 pb-8 px-8 flex flex-col items-center">
                {/* Success Icon */}
                <div className="h-20 w-20 rounded-full bg-white shadow-xl shadow-[#FFCDA2]/20 flex items-center justify-center mb-6 border-4 border-[#FDFCFB]">
                    <div className="h-14 w-14 rounded-full bg-[#FFCDA2] flex items-center justify-center text-white ring-8 ring-[#FFCDA2]/10 transition-transform scale-110">
                        <Check size={28} strokeWidth={3} />
                    </div>
                </div>

                {/* Title */}
                <h1 className="text-2xl font-serif font-bold text-[#2D2D2D] text-center mb-2">Appointment Confirmed!</h1>
                <div className="flex items-center gap-2 mb-8 group cursor-pointer">
                    <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-[0.2em]">Conf ID:</span>
                    <code className="text-xs font-mono font-bold text-[#FF9B85] bg-[#FFF8F0] px-2 py-0.5 rounded transition-all group-hover:bg-[#FFCDA2] group-hover:text-white">
                        {confirmationNumber}
                    </code>
                </div>

                {/* Details Section */}
                <div className="w-full space-y-6">
                    {/* Doctor Row */}
                    <div className="flex items-center gap-4 py-4 border-y border-[#B8A99A]/10">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#FFCDA2] to-[#FF9B85] flex items-center justify-center text-white text-sm font-bold shadow-md">
                            {doctor.avatar || doctor.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-bold text-[#2D2D2D]">{doctor.name}</p>
                            <p className="text-[10px] text-[#B8A99A] font-medium uppercase tracking-tight">{doctor.specialty}</p>
                        </div>
                        <div className="h-8 w-8 rounded-full bg-gray-50 flex items-center justify-center text-[#B8A99A]">
                            <Stethoscope size={16} />
                        </div>
                    </div>

                    {/* Time & Date */}
                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 h-6 w-6 rounded-lg bg-[#FFCDA2]/10 flex items-center justify-center text-[#FF9B85]">
                                <Calendar size={14} />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-[#2D2D2D]">{appointment.date}</p>
                                <p className="text-[10px] text-[#B8A99A] font-medium">Selected Date</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 h-6 w-6 rounded-lg bg-[#FFCDA2]/10 flex items-center justify-center text-[#FF9B85]">
                                <Clock size={14} />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-[#2D2D2D]">{appointment.time}</p>
                                <p className="text-[10px] text-[#B8A99A] font-medium">Time Slot (45 mins)</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 h-6 w-6 rounded-lg bg-[#FFCDA2]/10 flex items-center justify-center text-[#FF9B85]">
                                <MapPin size={14} />
                            </div>
                            <div className="flex-1">
                                <p className="text-xs font-bold text-[#2D2D2D] leading-tight">{appointment.location}</p>
                                <p className="text-[10px] text-[#B8A99A] font-medium">Hospital Location</p>
                            </div>
                            <button className="flex items-center gap-1 text-[10px] font-bold text-[#FF9B85] hover:underline uppercase tracking-tight">
                                <Navigation size={12} /> Map
                            </button>
                        </div>
                    </div>

                    {/* Appointment Type Pill */}
                    <div className="pt-2">
                        <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#FFF8F0] border border-[#FFCDA2]/30 text-[10px] font-bold text-[#FF9B85] uppercase tracking-wider">
                            {appointment.type} Appointment
                        </span>
                    </div>

                    {/* QR Code Section */}
                    <div className="p-6 bg-white rounded-3xl border border-[#B8A99A]/10 border-dashed flex items-center gap-6">
                        <div className="h-16 w-16 bg-white border border-[#B8A99A]/10 p-1.5 rounded-xl shadow-inner flex items-center justify-center">
                            <QrCode size={40} className="text-[#2D2D2D]" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-bold text-[#2D2D2D]">Fast Check-in</p>
                            <p className="text-[10px] text-[#B8A99A] leading-tight mt-0.5">Show this barcode at the reception to bypass the queue.</p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-3 pt-2">
                        <button className="w-full h-11 bg-[#FFCDA2] text-white rounded-full text-xs font-bold shadow-lg shadow-[#FFCDA2]/20 hover:bg-[#FFB070] transition-all flex items-center justify-center gap-2">
                            <Calendar size={16} /> Add to Calendar
                        </button>
                        <div className="flex items-center justify-between px-2">
                            <button className="text-[10px] font-bold text-[#B8A99A] hover:text-[#FF9B85] transition-colors uppercase tracking-widest flex items-center gap-1">
                                <Share2 size={12} /> Share Info
                            </button>
                            <button className="text-[10px] font-bold text-[#B8A99A] hover:text-[#2D2D2D] transition-colors uppercase tracking-widest">
                                Reschedule
                            </button>
                        </div>
                    </div>

                    {/* Footer - Reminders */}
                    <div className="pt-6 border-t border-[#B8A99A]/10">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-[#FDFCFB] border border-[#B8A99A]/15 flex items-center justify-center text-[#B8A99A]">
                                    <Bell size={14} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold text-[#2D2D2D]">Reminders Active</p>
                                    <p className="text-[9px] text-[#B8A99A]">via SMS and Email</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setReminders(!reminders)}
                                className={cn(
                                    "w-10 h-5 rounded-full relative transition-all duration-300",
                                    reminders ? "bg-[#FFCDA2]" : "bg-gray-200"
                                )}
                            >
                                <div className={cn(
                                    "absolute top-1 w-3 h-3 rounded-full bg-white transition-all shadow-sm",
                                    reminders ? "left-6" : "left-1"
                                )} />
                            </button>
                        </div>

                        <button className="w-full text-center text-[10px] font-bold text-[#B8A99A] hover:text-red-400 transition-colors uppercase tracking-[0.15em] flex items-center justify-center gap-2 py-2">
                            <Trash2 size={12} /> Cancel Appointment
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
