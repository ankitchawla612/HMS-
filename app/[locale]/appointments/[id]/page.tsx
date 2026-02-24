"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Calendar, Clock, MapPin, User, Stethoscope, FileText, XCircle, CheckCircle, AlertTriangle, Play } from "lucide-react"
import { useSupabaseRecord } from "@/hooks/useSupabaseLookup"
import { routes } from "@/lib/navigation"
import { cn } from "@/lib/utils"

export default function AppointmentDetailPage() {
    const router = useRouter()
    const { id } = useParams()

    // Data lookups from Supabase
    const { data: appointment, isLoading: aptLoading } = useSupabaseRecord('appointments', id)
    const { data: doctor } = useSupabaseRecord('doctors', appointment?.doctor_id)
    const { data: patient } = useSupabaseRecord('patients', appointment?.patient_id)

    if (!appointment || !doctor || !patient) {
        return (
            <div className="p-8 text-center bg-[#FDFCFB] min-h-screen flex flex-col items-center justify-center">
                <Calendar size={48} className="text-[#B8A99A] mb-4" />
                <h2 className="text-xl font-bold text-charcoal">Appointment not found</h2>
                <button onClick={() => router.back()} className="mt-4 text-[#B8A99A] hover:text-[#2D2D2D] font-bold text-sm">
                    ← Return to Schedule
                </button>
            </div>
        )
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'scheduled': return 'bg-[#82E0AA]/10 text-[#27AE60]'
            case 'in-progress': return 'bg-[#F5B041]/10 text-[#D35400]'
            case 'completed': return 'bg-[#B8A99A]/10 text-[#2D2D2D]'
            case 'cancelled': return 'bg-[#E74C3C]/10 text-[#C0392B]'
            case 'no-show': return 'bg-gray-100 text-gray-600'
            case 'emergency': return 'bg-red-100 text-red-600'
            default: return 'bg-gray-100 text-gray-600'
        }
    }

    return (
        <div className="min-h-screen bg-[#FDFCFB] p-8">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => {
                                const from = new URLSearchParams(window.location.search).get('from')
                                if (from === 'patient') router.push(routes.patientChart(appointment.patientId))
                                else if (from === 'doctor') router.push(routes.doctorProfile(appointment.doctorId))
                                else router.push(routes.appointments())
                            }}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#B8A99A]/10 hover:bg-gray-50 text-sm font-bold text-[#B8A99A] hover:text-[#2D2D2D] transition-colors shadow-sm"
                        >
                            <ArrowLeft size={16} />
                            <span>Back to {
                                new URLSearchParams(window.location.search).get('from') === 'patient' ? 'Patient' :
                                    new URLSearchParams(window.location.search).get('from') === 'doctor' ? 'Doctor' :
                                        'Schedule'
                            }</span>
                        </button>
                        <div className="h-8 w-px bg-[#B8A99A]/20" />
                        <div>
                            <h1 className="text-2xl font-black text-charcoal">Appointment Details</h1>
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                                <span className={cn("px-2 py-0.5 rounded-full", getStatusColor(appointment.status))}>
                                    {appointment.status}
                                </span>
                                <span className="text-[#B8A99A] ml-2">#{appointment.id}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
                            <>
                                <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#B8A99A]/10 hover:border-red-200 hover:bg-red-50 text-sm font-bold text-[#B8A99A] hover:text-red-600 transition-all shadow-sm">
                                    <XCircle size={16} />
                                    Cancel
                                </button>
                                <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#B8A99A]/10 hover:border-[#B8A99A]/30 text-sm font-bold text-charcoal transition-all shadow-sm">
                                    <Calendar size={16} className="text-[#B8A99A]" />
                                    Reschedule
                                </button>
                                <Link
                                    href={routes.opdEncounter(appointment.id)}
                                    className="flex items-center gap-2 px-6 py-2 rounded-xl bg-[#2D2D2D] text-white hover:bg-black text-sm font-bold transition-all shadow-lg hover:shadow-xl"
                                >
                                    <Play size={16} className="text-[#FFCDA2]" fill="currentColor" />
                                    Start Encounter
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Time & Location */}
                    <div className="bg-white rounded-[24px] p-8 border border-[#B8A99A]/10 shadow-sm space-y-6">
                        <div className="flex items-start gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-[#FFF8F0] text-[#FFCDA2] flex items-center justify-center shadow-inner">
                                <Calendar size={24} />
                            </div>
                            <div>
                                <p className="text-xs font-black text-[#B8A99A] uppercase tracking-widest mb-1">Date & Time</p>
                                <p className="text-xl font-bold text-charcoal">{appointment.date}</p>
                                <p className="text-lg font-medium text-[#B8A99A]">{appointment.startTime} ({appointment.duration} mins)</p>
                            </div>
                        </div>

                        <div className="h-px bg-[#B8A99A]/10" />

                        <div className="flex items-start gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-gray-50 text-[#B8A99A] flex items-center justify-center shadow-inner">
                                <MapPin size={24} />
                            </div>
                            <div>
                                <p className="text-xs font-black text-[#B8A99A] uppercase tracking-widest mb-1">Location</p>
                                <p className="text-lg font-bold text-charcoal">{doctor.department} Dept.</p>
                                <p className="text-sm font-medium text-[#B8A99A]">Room 304, West Wing</p>
                            </div>
                        </div>

                        <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                            <p className="text-xs font-black text-[#B8A99A] uppercase tracking-widest mb-2">Reason for Visit</p>
                            <p className="text-sm font-medium text-charcoal">{appointment.notes || "Routine Checkup"}</p>
                        </div>
                    </div>

                    {/* Participants */}
                    <div className="space-y-6">
                        {/* Patient Card */}
                        <Link href={routes.patientChart(patient.id)} className="block group">
                            <div className="bg-white rounded-[24px] p-6 border border-[#B8A99A]/10 shadow-sm hover:border-[#FFCDA2] transition-all relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-5">
                                    <User size={80} />
                                </div>
                                <div className="relative z-10">
                                    <p className="text-xs font-black text-[#B8A99A] uppercase tracking-widest mb-4">Patient</p>
                                    <div className="flex items-center gap-4">
                                        <div className="h-14 w-14 rounded-full bg-charcoal text-white flex items-center justify-center text-xl font-bold shadow-md">
                                            {patient.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-charcoal group-hover:text-[#FFCDA2] transition-colors">{patient.name}</h3>
                                            <p className="text-xs font-medium text-[#B8A99A]">ID: {patient.id} • {patient.gender}, {patient.age}y</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>

                        {/* Doctor Card */}
                        <Link href={routes.doctorProfile(doctor.id)} className="block group">
                            <div className="bg-white rounded-[24px] p-6 border border-[#B8A99A]/10 shadow-sm hover:border-[#FFCDA2] transition-all relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-5">
                                    <Stethoscope size={80} />
                                </div>
                                <div className="relative z-10">
                                    <p className="text-xs font-black text-[#B8A99A] uppercase tracking-widest mb-4">Provider</p>
                                    <div className="flex items-center gap-4">
                                        <div className="h-14 w-14 rounded-full bg-white border border-[#B8A99A]/20 flex items-center justify-center text-2xl shadow-sm">
                                            👨‍⚕️
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-charcoal group-hover:text-[#FFCDA2] transition-colors">{doctor.name}</h3>
                                            <p className="text-xs font-medium text-[#B8A99A]">{doctor.specialty}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </div>
                </div>

                {/* Notes Section */}
                <div className="bg-white rounded-[24px] p-8 border border-[#B8A99A]/10 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                        <FileText size={20} className="text-[#B8A99A]" />
                        <h3 className="text-sm font-black text-charcoal uppercase tracking-widest">Pre-Visit Notes</h3>
                    </div>
                    <textarea
                        className="w-full h-32 p-4 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-[#FFCDA2] outline-none text-sm text-charcoal transition-all placeholder:text-[#B8A99A]/50"
                        placeholder="Add notes for the clinical team..."
                    />
                    <div className="flex justify-end mt-2">
                        <button className="text-xs font-bold text-[#B8A99A] hover:text-[#2D2D2D]">Save Note</button>
                    </div>
                </div>
            </div>
        </div>
    )
}
