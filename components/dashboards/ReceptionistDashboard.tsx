"use client"

import { useState } from "react"
import { useScopedData } from "@/hooks/useScopedData"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { Users, CalendarCheck, UserPlus, ListChecks, ShieldCheck, CheckCircle2 } from "lucide-react"
import { Dialog } from "@/components/ui/Dialog"
import { PatientRegistrationModal } from "@/components/front-desk/PatientRegistrationModal"
import { CheckInModal } from "@/components/front-desk/CheckInModal"
import { toast } from "sonner"
import { updateAppointmentStatus, verifyInsurance } from "@/lib/data/supabase-queries"
import { cn } from "@/lib/utils"

export function ReceptionistDashboard() {
    const { scopedPatients, scopedAppointments, refresh } = useScopedData()
    const [selectedAppointment, setSelectedAppointment] = useState<any>(null)
    const [isCheckInOpen, setIsCheckInOpen] = useState(false)
    const [isCheckingIn, setIsCheckingIn] = useState(false)
    const [isRegistrationOpen, setIsRegistrationOpen] = useState(false)
    const [verifiedIds, setVerifiedIds] = useState<Set<string>>(new Set())

    const handleVerifyInsurance = async (e: React.MouseEvent, patientId: string) => {
        e.preventDefault()
        e.stopPropagation()
        try {
            await verifyInsurance(patientId)
            setVerifiedIds(prev => new Set(prev).add(patientId))
            toast.success("Insurance verified successfully")
        } catch (error) {
            toast.error("Failed to verify insurance")
        }
    }

    const todayAppts = scopedAppointments.filter(a => a.status === 'scheduled').length
    const checkedIn = scopedAppointments.filter(a => a.status === 'in-progress').length

    // Queue status by department
    const deptQueue = scopedAppointments.reduce((acc: Record<string, number>, a) => {
        acc[a.department] = (acc[a.department] || 0) + 1
        return acc
    }, {})
    const topDepts = Object.entries(deptQueue).sort((a, b) => b[1] - a[1]).slice(0, 5)

    // Insurance verification
    const patientsNeedingVerification = scopedPatients.filter(p => p.insurance).slice(0, 4)

    const handleOpenCheckIn = (apt: any) => {
        // Prevent opening if already checked in (though button is hidden/disabled usually)
        if (apt.status !== 'scheduled') return;
        setSelectedAppointment(apt)
        setIsCheckInOpen(true)
    }



    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Front Desk</h1>
                <p className="text-[#B8A99A]">Registration & Scheduling</p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-[20px] border border-[#E2D9D0] shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><CalendarCheck size={20} /></div>
                        <span className="text-xs font-bold text-gray-400">TODAY</span>
                    </div>
                    <div className="text-2xl font-black text-[#2D2D2D]">{todayAppts}</div>
                    <div className="text-xs text-[#B8A99A]">Standard Appts</div>
                </div>
                <div className="bg-white p-5 rounded-[20px] border border-[#E2D9D0] shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                        <div className="p-2 bg-green-50 text-green-600 rounded-lg"><Users size={20} /></div>
                        <span className="text-xs font-bold text-gray-400">WAITING</span>
                    </div>
                    <div className="text-2xl font-black text-[#2D2D2D]">{checkedIn}</div>
                    <div className="text-xs text-[#B8A99A]">Checked In</div>
                </div>
                <div
                    onClick={() => setIsRegistrationOpen(true)}
                    className="bg-white p-5 rounded-[20px] border border-[#E2D9D0] shadow-sm cursor-pointer hover:border-blue-300 transition-colors group"
                >
                    <div className="flex justify-between items-start mb-2">
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg group-hover:bg-purple-100"><UserPlus size={20} /></div>
                    </div>
                    <div className="text-lg font-bold text-[#2D2D2D] mt-2">New Patient</div>
                    <div className="text-xs text-[#B8A99A]">Register Walk-in</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Upcoming Appointments */}
                <div className="lg:col-span-2 bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <h3 className="font-bold text-[#2D2D2D] mb-4">Upcoming Appointments</h3>
                    <div className="space-y-3">
                        {scopedAppointments.slice(0, 6).map(apt => (
                            <div
                                key={apt.id}
                                className="flex items-center gap-4 p-3 border rounded-xl hover:bg-gray-50 transition-colors"
                            >
                                <div className="text-center w-14">
                                    <div className="font-bold text-[#2D2D2D]">{apt.startTime}</div>
                                </div>
                                <div className={cn("h-10 w-1 rounded-full",
                                    apt.status === 'in-progress' ? "bg-green-500" : "bg-gray-200"
                                )}></div>
                                <Link href={routes.appointmentDetail(apt.id)} className="flex-1 block group">
                                    <div className="font-bold text-[#2D2D2D] group-hover:text-blue-600 transition-colors">{apt.patientName}</div>
                                    <div className="text-xs text-gray-500">{apt.doctorName} • {apt.department}</div>
                                </Link>
                                {apt.status === 'scheduled' ? (
                                    <button
                                        onClick={() => handleOpenCheckIn(apt)}
                                        className="text-xs font-bold px-3 py-1 bg-[#2D2D2D] text-white rounded-lg hover:bg-black transition-colors shadow-lg shadow-black/10"
                                    >
                                        Check In
                                    </button>
                                ) : (
                                    <span className="text-[10px] font-black uppercase tracking-widest text-[#B8A99A] px-2">
                                        {apt.status === 'in-progress' ? 'Checked In' : apt.status}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Patient Queue Status */}
                <div className="space-y-6">
                    <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><ListChecks size={18} /></div>
                            <h3 className="font-bold text-[#2D2D2D]">Queue by Department</h3>
                        </div>
                        <div className="space-y-3">
                            {topDepts.map(([dept, count], i) => (
                                <div key={i} className="flex items-center justify-between">
                                    <span className="text-sm text-[#2D2D2D] font-medium">{dept}</span>
                                    <div className="flex items-center gap-2">
                                        <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-blue-400 rounded-full" style={{ width: `${Math.min(100, (count / Math.max(...topDepts.map(d => d[1]))) * 100)}%` }} />
                                        </div>
                                        <span className="text-xs font-bold text-gray-500 w-6 text-right">{count}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Insurance Verification */}
                    <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-green-50 text-green-600 rounded-lg"><ShieldCheck size={18} /></div>
                            <h3 className="font-bold text-[#2D2D2D]">Insurance Verification</h3>
                        </div>
                        <div className="space-y-3">
                            {patientsNeedingVerification.map((p, i) => (
                                <Link
                                    href={routes.patientChart(p.id)}
                                    key={i}
                                    className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                                >
                                    <div>
                                        <div className="font-bold text-sm text-[#2D2D2D]">{p.name}</div>
                                        <div className="text-xs text-gray-500">{p.insurance}</div>
                                    </div>
                                    {(i % 3 === 0 || verifiedIds.has(p.id)) ? (
                                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full uppercase bg-green-100 text-green-700">
                                            Verified
                                        </span>
                                    ) : (
                                        <button
                                            onClick={(e) => handleVerifyInsurance(e, p.id)}
                                            className="text-[10px] font-bold px-3 py-1 bg-[#FF9B85] text-white rounded-full hover:bg-[#FF8060] transition-colors shadow-sm"
                                        >
                                            Verify
                                        </button>
                                    )}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Check-In Dialog */}
            <CheckInModal
                isOpen={isCheckInOpen}
                onClose={() => setIsCheckInOpen(false)}
                appointment={selectedAppointment}
                onCheckInComplete={async () => {
                    await refresh()
                    toast.success(`Patient checked in successfully`, {
                        icon: <CheckCircle2 className="text-green-600" />
                    })
                    setIsCheckInOpen(false)
                }}
            />

            <PatientRegistrationModal
                isOpen={isRegistrationOpen}
                onClose={() => setIsRegistrationOpen(false)}
            />
        </div>
    )
}
