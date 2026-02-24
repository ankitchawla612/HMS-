"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Mail, Phone, Award, Star, Clock, MapPin, Calendar, Users, Activity } from "lucide-react"
import { useSupabaseRecord, useSupabaseQuery } from "@/hooks/useSupabaseLookup"
import { routes } from "@/lib/navigation"
import { cn } from "@/lib/utils"

export default function DoctorProfilePage() {
    const router = useRouter()
    const { id } = useParams()
    const searchParams = useSearchParams()
    const from = searchParams.get('from')

    const { data: doctor, isLoading: doctorLoading } = useSupabaseRecord('doctors', id)
    const { data: doctorAppointments } = useSupabaseQuery('appointments', 'doctor_id', id)

    const todayAppointments = (doctorAppointments || []).filter((a: any) => {
        const today = new Date().toISOString().split('T')[0]
        return a.date === today
    })

    if (!doctor) {
        return (
            <div className="p-8 text-center">
                <h2 className="text-xl font-bold text-charcoal">Doctor not found</h2>
                <button onClick={() => router.back()} className="mt-4 text-[#B8A99A] hover:text-[#2D2D2D]">
                    Go Back
                </button>
            </div>
        )
    }

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            {/* Navigation Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#B8A99A]/10 hover:bg-gray-50 text-sm font-bold text-[#B8A99A] hover:text-[#2D2D2D] transition-colors"
                >
                    <ArrowLeft size={16} />
                    <span>Back {from ? `to ${from}` : ''}</span>
                </button>
                <div className="h-8 w-px bg-[#B8A99A]/20" />
                <div className="flex flex-col">
                    <h1 className="text-2xl font-black text-charcoal">Doctor Profile</h1>
                    <p className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider">
                        Directory / {doctor.department} / {doctor.name}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-8">
                {/* Left Column: Profile Card */}
                <div className="col-span-12 lg:col-span-4 space-y-6">
                    <div className="bg-white rounded-[32px] p-1 overflow-hidden shadow-sm border border-[#B8A99A]/10">
                        <div className="bg-[#2D2D2D] p-8 rounded-[28px] text-center relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <Activity size={120} className="text-white" />
                            </div>

                            <div className="relative z-10 flex flex-col items-center">
                                <div className="h-32 w-32 rounded-full bg-white/10 backdrop-blur-md border-2 border-white/20 flex items-center justify-center text-4xl mb-6 shadow-xl">
                                    👨‍⚕️
                                </div>
                                <h2 className="text-2xl font-black text-white mb-2">{doctor.name}</h2>
                                <p className="text-[#FFCDA2] font-bold uppercase tracking-wider text-sm mb-6">{doctor.specialty}</p>

                                <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/10">
                                    <div className="w-2 h-2 rounded-full bg-[#82E0AA] animate-pulse" />
                                    <span className="text-xs font-bold text-white">On Duty</span>
                                </div>
                            </div>
                        </div>

                        <div className="p-8 space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex flex-col items-center justify-center text-center">
                                    <div className="flex items-center gap-1.5 text-[#FFCDA2] mb-1">
                                        <Star size={16} fill="currentColor" />
                                        <span className="font-black text-lg text-charcoal">{doctor.rating}</span>
                                    </div>
                                    <span className="text-[10px] font-bold text-[#B8A99A] uppercase">Patient Rating</span>
                                </div>
                                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex flex-col items-center justify-center text-center">
                                    <div className="flex items-center gap-1.5 text-[#82E0AA] mb-1">
                                        <Award size={16} />
                                        <span className="font-black text-lg text-charcoal">{doctor.experience}y</span>
                                    </div>
                                    <span className="text-[10px] font-bold text-[#B8A99A] uppercase">Experience</span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-xs font-black text-[#B8A99A] uppercase tracking-widest">Contact Information</h3>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                                        <div className="h-10 w-10 rounded-full bg-[#FDFCFB] border border-[#B8A99A]/10 flex items-center justify-center text-[#B8A99A]">
                                            <Mail size={18} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-charcoal">{doctor.email}</p>
                                            <p className="text-[10px] font-medium text-[#B8A99A]">Email Address</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                                        <div className="h-10 w-10 rounded-full bg-[#FDFCFB] border border-[#B8A99A]/10 flex items-center justify-center text-[#B8A99A]">
                                            <Phone size={18} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-charcoal">{doctor.phone}</p>
                                            <p className="text-[10px] font-medium text-[#B8A99A]">Phone Number</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                                        <div className="h-10 w-10 rounded-full bg-[#FDFCFB] border border-[#B8A99A]/10 flex items-center justify-center text-[#B8A99A]">
                                            <MapPin size={18} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-charcoal">{doctor.department} Dept.</p>
                                            <p className="text-[10px] font-medium text-[#B8A99A]">Office Location</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Stats & Schedule */}
                <div className="col-span-12 lg:col-span-8 space-y-8">
                    {/* Key Metrics */}
                    <div className="grid grid-cols-3 gap-4">
                        <div className="bg-white p-6 rounded-[24px] border border-[#B8A99A]/10 shadow-sm">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 rounded-lg bg-[#EBF5FB] text-[#2E86C1]">
                                    <Users size={20} />
                                </div>
                                <span className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider">Patient Load</span>
                            </div>
                            <div className="text-3xl font-black text-charcoal mt-2">{doctor.patients}</div>
                            <div className="text-xs font-medium text-[#B8A99A] mt-1">Assigned Patients</div>
                        </div>
                        <div className="bg-white p-6 rounded-[24px] border border-[#B8A99A]/10 shadow-sm">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 rounded-lg bg-[#FEF9E7] text-[#F1C40F]">
                                    <Clock size={20} />
                                </div>
                                <span className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider">Avg Wait Time</span>
                            </div>
                            <div className="text-3xl font-black text-charcoal mt-2">12m</div>
                            <div className="text-xs font-medium text-[#B8A99A] mt-1">-15% vs Avg</div>
                        </div>
                        <div className="bg-white p-6 rounded-[24px] border border-[#B8A99A]/10 shadow-sm">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 rounded-lg bg-[#FDEDEC] text-[#E74C3C]">
                                    <Calendar size={20} />
                                </div>
                                <span className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider">Today's Visits</span>
                            </div>
                            <div className="text-3xl font-black text-charcoal mt-2">{todayAppointments.length}</div>
                            <div className="text-xs font-medium text-[#B8A99A] mt-1">Scheduled</div>
                        </div>
                    </div>

                    {/* Schedule */}
                    <div className="bg-white rounded-[32px] border border-[#B8A99A]/10 shadow-sm overflow-hidden text-black">
                        <div className="p-6 border-b border-[#B8A99A]/10 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-charcoal flex items-center gap-2">
                                <Calendar size={20} className="text-[#B8A99A]" />
                                Today's Schedule
                            </h3>
                            <button className="text-xs font-bold text-[#FFCDA2] hover:text-[#E8B58B] transition-colors">
                                View Full Calendar
                            </button>
                        </div>

                        <div className="p-2">
                            {todayAppointments.length > 0 ? (
                                <div className="space-y-1">
                                    {todayAppointments.map(apt => (
                                        <div key={apt.id} className="group flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100">
                                            <div className="w-16 flex flex-col items-center justify-center p-2 rounded-xl bg-[#FDFCFB] border border-[#B8A99A]/10 text-charcoal">
                                                <span className="text-sm font-black">{apt.time}</span>
                                            </div>

                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-sm font-bold text-charcoal">Patient P-{apt.patientId}</span>
                                                    <span className={cn(
                                                        "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                                                        apt.type === 'Follow-up' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'
                                                    )}>
                                                        {apt.type}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-[#B8A99A] line-clamp-1">{apt.reason || 'Routine Checkup'}</p>
                                            </div>

                                            <Link
                                                href={routes.patientChart(apt.patientId)}
                                                className="px-4 py-2 rounded-xl bg-white border border-[#B8A99A]/20 text-xs font-bold text-[#B8A99A] hover:bg-[#2D2D2D] hover:text-white hover:border-[#2D2D2D] transition-all opacity-0 group-hover:opacity-100"
                                            >
                                                View Chart
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-12 text-center flex flex-col items-center">
                                    <div className="h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-[#B8A99A]">
                                        <Calendar size={24} />
                                    </div>
                                    <p className="text-sm font-bold text-charcoal">No appointments today</p>
                                    <p className="text-xs text-[#B8A99A] mt-1">Check back later or view full schedule</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
