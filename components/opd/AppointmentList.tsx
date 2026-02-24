"use client"

import { useState } from "react"
import { Clock, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { useScopedData } from "@/hooks/useScopedData"
import { Dialog } from "@/components/ui/Dialog"
import { toast } from "sonner"
import { updateAppointmentStatus } from "@/lib/data/supabase-queries"
import Link from "next/link"

export default function AppointmentList() {
    const { scopedAppointments, refresh } = useScopedData()
    const [selectedAppointment, setSelectedAppointment] = useState<any>(null)
    const [isCheckInOpen, setIsCheckInOpen] = useState(false)
    const [isCheckingIn, setIsCheckingIn] = useState(false)

    // Filter relevant appointments (e.g. scheduled or in-progress)
    const appointments = scopedAppointments
        .filter(a => ['scheduled', 'in-progress', 'completed'].includes(a.status))
        .slice(0, 8) // Limit logic

    const handleOpenCheckIn = (apt: any) => {
        if (apt.status !== 'scheduled') return
        setSelectedAppointment(apt)
        setIsCheckInOpen(true)
    }

    const confirmCheckIn = async () => {
        if (!selectedAppointment) return

        setIsCheckingIn(true)
        try {
            await updateAppointmentStatus(selectedAppointment.id, 'in-progress')
            toast.success(`Patient ${selectedAppointment.patientName} checked in`, {
                description: `Assigned to ${selectedAppointment.doctorName}`,
                icon: <CheckCircle2 className="text-green-600" />
            })
            await refresh()
            setIsCheckInOpen(false)
        } catch (error: any) {
            console.error("Check-in error:", error)
            const isMockDataError = error.status === 404 || error.code === 'PGRST116' || error.code === '22P02'

            toast.error("Failed to check in patient", {
                description: isMockDataError
                    ? "Database mismatch. (Demo Mode: Mocks are incompatible with UUID updates)"
                    : "Database update failed. Please check connection."
            })
        } finally {
            setIsCheckingIn(false)
        }
    }

    return (
        <div className="rounded-2xl border border-[#E2D9D0] bg-white shadow-sm overflow-hidden">
            <div className="border-b border-[#E2D9D0] bg-[#FDFCFB] px-6 py-5">
                <h2 className="font-serif text-xl font-bold text-[#2D2D2D]">Today&apos;s OPD Queue</h2>
                <p className="text-xs text-[#B8A99A] uppercase tracking-wider mt-1">Live Clinical Queue</p>
            </div>
            <div className="divide-y divide-[#E2D9D0]">
                {appointments.map((apt) => (
                    <div key={apt.id} className="group flex items-center justify-between px-6 py-5 transition-all hover:bg-[#FFF8F0]">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFCDA2] text-[#2D2D2D] font-serif font-bold text-lg shadow-sm">
                                {apt.patientName.charAt(0)}
                            </div>
                            <div>
                                <p className="font-serif text-lg font-bold text-[#2D2D2D] transition-colors">{apt.patientName}</p>
                                <div className="flex items-center gap-2 text-sm text-[#B8A99A] font-sans">
                                    <Clock className="h-3.5 w-3.5" />
                                    {apt.startTime} <span className="text-[#E2D9D0]">•</span> {apt.reason || "Consultation"}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className={cn(
                                "inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider border",
                                apt.status === "completed" ? "bg-[#7FB685] text-white border-[#7FB685]" :
                                    apt.status === "in-progress" ? "bg-[#FFCDA2] text-[#2D2D2D] border-[#FFCDA2]" :
                                        "bg-[#FFF8F0] text-[#B8A99A] border-[#E2D9D0]"
                            )}>
                                {apt.status === 'in-progress' ? 'Checked In' : apt.status}
                            </span>

                            {apt.status === 'scheduled' && (
                                <button
                                    onClick={() => handleOpenCheckIn(apt)}
                                    className="text-xs font-bold px-3 py-1 bg-[#2D2D2D] text-white rounded-lg hover:bg-black transition-colors shadow-sm opacity-0 group-hover:opacity-100"
                                >
                                    Check In
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            <div className="p-4 bg-[#FDFCFB] border-t border-[#E2D9D0]">
                <Link href="/appointments" className="block w-full text-center text-xs font-bold text-[#B8A99A] uppercase tracking-widest hover:text-[#2D2D2D] transition-colors">
                    View Full Clinical Roster
                </Link>
            </div>

            <Dialog
                isOpen={isCheckInOpen}
                onClose={() => setIsCheckInOpen(false)}
                title="Confirm Check-In"
                description="Verify patient for OPD admission."
                size="sm"
            >
                {selectedAppointment && (
                    <div className="space-y-6">
                        <div className="bg-[#FFF8F0] p-4 rounded-xl border border-[#FFCDA2]/30">
                            <h4 className="font-bold text-[#2D2D2D] text-lg">{selectedAppointment.patientName}</h4>
                            <p className="text-sm text-[#5C5C5C] mt-1">{selectedAppointment.department} • {selectedAppointment.doctorName}</p>
                        </div>
                        <div className="flex justify-end gap-3 pt-4 border-t border-[#E2D9D0]">
                            <button onClick={() => setIsCheckInOpen(false)} className="px-4 py-2 rounded-xl text-sm font-bold text-[#5C5C5C] hover:bg-[#F5F2F0]">Cancel</button>
                            <button onClick={confirmCheckIn} disabled={isCheckingIn} className="px-6 py-2 rounded-xl bg-[#2D2D2D] text-white text-sm font-bold hover:bg-black flex items-center gap-2">
                                {isCheckingIn ? "Processing..." : "Confirm"}
                            </button>
                        </div>
                    </div>
                )}
            </Dialog>
        </div>
    )
}
