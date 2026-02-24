"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, User, Phone, Mail, MapPin, Calendar, Clock, Briefcase, Award } from "lucide-react"
import { useSupabaseRecord, useSupabaseQuery } from "@/hooks/useSupabaseLookup"
import { routes } from "@/lib/navigation"
import { cn } from "@/lib/utils"

export default function StaffProfilePage() {
    const router = useRouter()
    const { id } = useParams()

    // Try all tables based on ID prefix
    const { data: doctorData } = useSupabaseRecord('doctors', id?.toString().startsWith('D-') ? id : undefined)
    const { data: nurseData } = useSupabaseRecord('nurses', id?.toString().startsWith('N-') ? id : undefined)
    const { data: staffData } = useSupabaseRecord('staff', !id?.toString().startsWith('D-') && !id?.toString().startsWith('N-') ? id : undefined)

    const staffMember = doctorData || nurseData || staffData || null

    const { data: shifts } = useSupabaseQuery('staff_shifts', 'staff_id', id)

    if (!staffMember) {
        return (
            <div className="p-8 text-center bg-[#FDFCFB] min-h-screen flex flex-col items-center justify-center">
                <User size={48} className="text-[#B8A99A] mb-4" />
                <h2 className="text-xl font-bold text-charcoal">Staff member not found</h2>
                <button onClick={() => router.back()} className="mt-4 text-[#B8A99A] hover:text-[#2D2D2D] font-bold text-sm">
                    ← Return to Directory
                </button>
            </div>
        )
    }

    // Normalized fields
    const role = 'role' in staffMember ? staffMember.role : 'specialty' in staffMember ? staffMember.specialty : 'Staff'
    // @ts-ignore
    const experience = 'experience' in staffMember ? staffMember.experience : 0
    // @ts-ignore
    const status = 'status' in staffMember ? staffMember.status : 'Active'

    return (
        <div className="min-h-screen bg-[#FDFCFB] p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => {
                                const params = new URLSearchParams(window.location.search)
                                const from = params.get('from')
                                if (from === 'department') router.push(routes.department(staffMember.department))
                                else router.push(routes.hr())
                            }}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#B8A99A]/10 hover:bg-gray-50 text-sm font-bold text-[#B8A99A] hover:text-[#2D2D2D] transition-colors shadow-sm"
                        >
                            <ArrowLeft size={16} />
                            <span>Back to {new URLSearchParams(window.location.search).get('from') === 'department' ? 'Department' : 'Directory'}</span>
                        </button>
                        <div className="h-8 w-px bg-[#B8A99A]/20" />
                        <div>
                            <h1 className="text-2xl font-black text-charcoal">Staff Profile</h1>
                            <div className="flex items-center gap-2 text-xs font-bold text-[#B8A99A] uppercase tracking-wider">
                                <span>HR Records</span>
                                <span className="text-[#B8A99A]/50">•</span>
                                <span>{staffMember.id}</span>
                            </div>
                        </div>
                    </div>

                    <button className="px-4 py-2 bg-charcoal text-white rounded-xl text-sm font-bold hover:bg-black transition-all">
                        Edit Profile
                    </button>
                </div>

                <div className="grid grid-cols-12 gap-8">
                    {/* Left Column: Bio Card */}
                    <div className="col-span-12 md:col-span-5 lg:col-span-4 space-y-6">
                        <div className="bg-white rounded-[32px] overflow-hidden border border-[#B8A99A]/10 shadow-sm relative">
                            {/* Header Background */}
                            <div className="h-32 bg-[#2D2D2D] relative overflow-hidden">
                                <div className="absolute inset-0 bg-white/5" />
                                <div className="absolute top-4 right-4">
                                    <span className={cn(
                                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white backdrop-blur-md"
                                    )}>
                                        {status}
                                    </span>
                                </div>
                            </div>

                            {/* Avatar & Info */}
                            <div className="px-8 pb-8 relative">
                                <div className="h-24 w-24 rounded-full bg-white p-1 absolute -top-12 left-1/2 -translate-x-1/2 shadow-lg">
                                    <div className="h-full w-full rounded-full bg-gray-100 flex items-center justify-center text-4xl">
                                        {id?.toString().startsWith('D-') ? '👨‍⚕️' : id?.toString().startsWith('N-') ? '👩‍⚕️' : '👤'}
                                    </div>
                                </div>

                                <div className="mt-16 text-center">
                                    <h2 className="text-xl font-bold text-charcoal">{staffMember.name}</h2>
                                    <p className="text-sm font-medium text-[#B8A99A] mt-1">{role}</p>
                                    <p className="text-xs font-bold text-charcoal/60 uppercase tracking-widest mt-1">{staffMember.department}</p>

                                    <div className="grid grid-cols-2 gap-4 mt-8 text-left">
                                        <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                            <div className="flex items-center gap-2 mb-1 text-[#B8A99A]">
                                                <Briefcase size={14} />
                                                <span className="text-[10px] font-bold uppercase">Department</span>
                                            </div>
                                            <p className="text-xs font-bold text-charcoal line-clamp-1">{staffMember.department}</p>
                                        </div>
                                        <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                                            <div className="flex items-center gap-2 mb-1 text-[#B8A99A]">
                                                <Award size={14} />
                                                <span className="text-[10px] font-bold uppercase">Experience</span>
                                            </div>
                                            <p className="text-xs font-bold text-charcoal">{experience} Years</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4 mt-8 text-left">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-[#EBF5FB] text-[#2E86C1] flex items-center justify-center">
                                                <Mail size={14} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-[#B8A99A] uppercase">Email</p>
                                                <p className="text-xs font-medium text-charcoal">{staffMember.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-[#E8F8F5] text-[#1ABC9C] flex items-center justify-center">
                                                <Phone size={14} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-[#B8A99A] uppercase">Phone</p>
                                                <p className="text-xs font-medium text-charcoal">{staffMember.phone}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Schedule & Activity */}
                    <div className="col-span-12 md:col-span-7 lg:col-span-8 space-y-6">
                        {/* Weekly Schedule */}
                        <div className="bg-white rounded-[32px] p-8 border border-[#B8A99A]/10 shadow-sm">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <Calendar size={20} className="text-[#B8A99A]" />
                                    <h3 className="text-sm font-black text-charcoal uppercase tracking-widest">Recent Schedule</h3>
                                </div>
                                <span className="text-xs font-bold text-[#B8A99A]">Last 7 Days</span>
                            </div>

                            {shifts.length > 0 ? (
                                <div className="space-y-3">
                                    {shifts.map(shift => (
                                        <div key={shift.id} className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100 hover:bg-white hover:shadow-md hover:border-[#FFCDA2]/30 transition-all">
                                            <div className="flex items-center gap-4">
                                                <div className="flex flex-col items-center justify-center w-12 h-12 bg-white rounded-lg border border-[#B8A99A]/10 shadow-sm">
                                                    <span className="text-[10px] font-bold text-[#B8A99A] uppercase">{new Date(shift.date).toLocaleString('en-US', { weekday: 'short' })}</span>
                                                    <span className="text-lg font-black text-charcoal">{new Date(shift.date).getDate()}</span>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-charcoal">{shift.shift} Shift</p>
                                                    <p className="text-xs text-[#B8A99A]">{shift.location}</p>
                                                </div>
                                            </div>
                                            <div className="px-3 py-1 rounded-full bg-white border border-[#B8A99A]/10 text-xs font-bold text-[#2D2D2D]">
                                                {shift.department}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-12 text-center border-2 border-dashed border-[#B8A99A]/10 rounded-2xl">
                                    <p className="text-sm font-bold text-[#B8A99A]">No shift records found</p>
                                </div>
                            )}
                        </div>

                        {/* Stats / Performance */}
                        <div className="grid grid-cols-2 gap-6">
                            <div className="bg-white rounded-[24px] p-6 border border-[#B8A99A]/10 shadow-sm">
                                <p className="text-xs font-black text-[#B8A99A] uppercase tracking-widest mb-2">Total Shifts</p>
                                <p className="text-3xl font-black text-charcoal">{shifts.length}</p>
                            </div>
                            <div className="bg-white rounded-[24px] p-6 border border-[#B8A99A]/10 shadow-sm">
                                <p className="text-xs font-black text-[#B8A99A] uppercase tracking-widest mb-2">Departments</p>
                                <p className="text-3xl font-black text-charcoal">{Array.from(new Set(shifts.map(s => s.department))).length || 1}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
