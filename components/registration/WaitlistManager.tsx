"use client"

import { useState, useEffect } from "react"
import {
    Clock,
    AlertCircle,
    CheckCircle2,
    XCircle,
    User,
    CalendarPlus,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
import { getWaitlist, updateWaitlistStatus } from "@/lib/data/supabase-queries"
import { toast } from "sonner"

interface WaitlistEntry {
    id: string
    hospital_id: string
    patient_id: string
    preferred_department: string
    preferred_doctor_id: string | null
    priority: string
    status: string
    created_at: string
    patient?: { full_name: string }
    doctor?: { name: string }
}

export default function WaitlistManager() {
    const [entries, setEntries] = useState<WaitlistEntry[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchWaitlist()
    }, [])

    const fetchWaitlist = async () => {
        setLoading(true)
        try {
            const { data: session } = await supabase.auth.getSession()
            const user = session?.session?.user
            if (!user) return

            const { data: profile } = await supabase.from('profiles').select('hospital_id').eq('id', user.id).single()
            if (!profile?.hospital_id) return

            const data = await getWaitlist(profile.hospital_id)
            setEntries(data as unknown as WaitlistEntry[])
        } catch (error) {
            console.error("Error fetching waitlist:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleUpdateStatus = async (id: string, status: string) => {
        try {
            await updateWaitlistStatus(id, status)
            toast.success(`Waitlist entry marked as ${status}`)
            fetchWaitlist() // Refresh list
        } catch (error) {
            toast.error("Failed to update status")
        }
    }

    const getPriorityColor = (priority: string) => {
        switch (priority.toLowerCase()) {
            case 'urgent': return 'bg-red-50 text-red-600 border-red-200'
            case 'high': return 'bg-amber-50 text-amber-600 border-amber-200'
            case 'normal': return 'bg-emerald-50 text-emerald-600 border-emerald-200'
            default: return 'bg-gray-50 text-gray-600 border-gray-200'
        }
    }

    return (
        <div className="bg-white rounded-[24px] p-6 border border-[#B8A99A]/20 shadow-sm animate-in fade-in">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-serif font-bold text-[#2D2D2D]">Waitlist Manager</h2>
                    <p className="text-[10px] uppercase tracking-widest text-[#B8A99A] font-bold mt-1">
                        Fill cancelled slots
                    </p>
                </div>
                <div className="h-10 w-10 rounded-full bg-[#FFF8F0] text-[#FF9B85] flex items-center justify-center">
                    <Clock size={20} />
                </div>
            </div>

            {loading ? (
                <div className="h-48 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[#FFCDA2]" />
                </div>
            ) : entries.length === 0 ? (
                <div className="h-48 flex flex-col items-center justify-center text-center border-2 border-dashed border-[#B8A99A]/20 rounded-2xl">
                    <p className="text-sm font-bold text-[#2D2D2D]">No patients waiting</p>
                    <p className="text-xs text-[#B8A99A]">The waitlist is currently empty.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {entries.map(entry => (
                        <div key={entry.id} className="p-4 rounded-xl border border-[#B8A99A]/10 hover:border-[#FFCDA2]/50 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 group bg-[#FDFCFB]">
                            <div className="flex items-center gap-3 w-full sm:w-auto">
                                <div className="h-10 w-10 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">
                                    <User size={18} />
                                </div>
                                <div className="overflow-hidden">
                                    <div className="text-sm font-bold text-[#2D2D2D] truncate">
                                        {entry.patient?.full_name || 'Unknown Patient'}
                                    </div>
                                    <div className="text-[10px] text-[#B8A99A] flex items-center gap-2">
                                        <span>Dept: <span className="font-bold text-[#2D2D2D]">{entry.preferred_department}</span></span>
                                        {entry.doctor?.name && (
                                            <>
                                                <span>•</span>
                                                <span>Dr. {entry.doctor.name}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                                <div className={cn(
                                    "px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border",
                                    getPriorityColor(entry.priority)
                                )}>
                                    {entry.priority}
                                </div>

                                <div className="flex gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                    {entry.status === 'Waiting' && (
                                        <>
                                            <button
                                                onClick={() => handleUpdateStatus(entry.id, 'Fulfilled')}
                                                className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 flex items-center justify-center transition-colors"
                                                title="Assign Slot (Fulfilled)"
                                            >
                                                <CalendarPlus size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleUpdateStatus(entry.id, 'Cancelled')}
                                                className="h-8 w-8 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors"
                                                title="Cancel Request"
                                            >
                                                <XCircle size={16} />
                                            </button>
                                        </>
                                    )}
                                    {entry.status !== 'Waiting' && (
                                        <span className={cn(
                                            "text-xs font-bold uppercase",
                                            entry.status === 'Fulfilled' ? "text-emerald-500" : "text-[#B8A99A]"
                                        )}>
                                            {entry.status}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
