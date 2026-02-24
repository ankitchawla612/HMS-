"use client"

import { useState, useEffect } from "react"
import { Clock, AlertTriangle, User, Search, Filter } from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
import { toast } from "sonner"

export interface PatientQueueItem {
    id: string; // appointment id
    patient_id: string;
    patient_name: string;
    status: 'scheduled' | 'arrived' | 'in_progress' | 'completed' | 'cancelled';
    appointment_time: string;
    reason_for_visit?: string;
    triage_priority?: 'normal' | 'urgent' | 'emergency';
}

interface PatientQueueProps {
    onSelectPatient: (patientId: string, appointmentId: string) => void;
    selectedAppointmentId?: string;
}

export default function PatientQueue({ onSelectPatient, selectedAppointmentId }: PatientQueueProps) {
    const [queue, setQueue] = useState<PatientQueueItem[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')

    useEffect(() => {
        fetchQueue()

        // Initial setup for realtime subscription to appointments
        const channel = supabase.channel('opd_queue')
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'appointments' },
                () => {
                    fetchQueue() // Refetch if anything changes
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [])

    const fetchQueue = async () => {
        setLoading(true)
        try {
            const todayDate = new Date().toISOString().split('T')[0]

            // Appointments table uses: date (DATE), time (TIME), reason (TEXT)
            // NOT appointment_time or reason_for_visit
            const { data, error } = await supabase
                .from('appointments')
                .select('id, date, time, status, reason, patient_id')
                .eq('date', todayDate)
                .in('status', ['scheduled', 'arrived', 'in_progress', 'emergency'])
                .order('time', { ascending: true })

            if (error) throw error

            const apts = (data as any[]) || []

            // patient_id in appointments is a custom text ID (e.g. 'P-1523'),
            // matching patients.patient_id — not the UUID patients.id
            const patientIds = [...new Set(apts.map((a: any) => a.patient_id).filter(Boolean))]
            const patientMap = new Map<string, string>()
            if (patientIds.length > 0) {
                const { data: pts } = await supabase
                    .from('patients')
                    .select('patient_id, full_name')
                    .in('patient_id', patientIds)
                for (const p of (pts || [])) {
                    patientMap.set(p.patient_id, p.full_name)
                }
            }

            const formattedQueue: PatientQueueItem[] = apts.map((apt: any) => ({
                id: apt.id,
                patient_id: apt.patient_id,
                patient_name: patientMap.get(apt.patient_id) || 'Unknown Patient',
                status: apt.status as any,
                appointment_time: apt.time ? `${apt.date}T${apt.time}` : `${apt.date}T00:00:00`,
                reason_for_visit: apt.reason,
                triage_priority: apt.status === 'emergency' ? 'emergency' : apt.status === 'arrived' ? 'urgent' : 'normal',
            }))

            setQueue(formattedQueue)

        } catch (err: any) {
            console.error('Error fetching queue:', err?.message ?? err)
            toast.error('Failed to load patient queue')
        } finally {
            setLoading(false)
        }
    }

    const formatTime = (isoString: string) => {
        return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    const filteredQueue = queue.filter(item =>
        item.patient_name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    if (loading && queue.length === 0) {
        return <div className="p-6 text-center text-[#B8A99A]">Loading Queue...</div>
    }

    return (
        <div className="flex flex-col h-full bg-white rounded-[32px] border border-[#B8A99A]/10 shadow-[0_8px_40px_rgba(0,0,0,0.04)] overflow-hidden">
            {/* Header & Search */}
            <div className="p-6 border-b border-[#B8A99A]/10 space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-serif font-bold text-[#2D2D2D]">Patient Queue</h2>
                    <div className="px-3 py-1 rounded-full bg-[#FFCDA2]/20 text-[#FF9B85] text-xs font-bold">
                        {queue.length} Total
                    </div>
                </div>

                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search patients..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full h-10 pl-10 pr-4 bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl text-sm focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent outline-none transition-all placeholder:text-[#B8A99A]/50"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B8A99A]/50" size={16} />
                </div>
            </div>

            {/* Queue List */}
            <div className="flex-1 overflow-y-auto w-full">
                {filteredQueue.length === 0 ? (
                    <div className="p-8 text-center text-[#B8A99A] text-sm">
                        No patients currently waiting.
                    </div>
                ) : (
                    <div className="divide-y divide-[#B8A99A]/10">
                        {filteredQueue.map(item => (
                            <div
                                key={item.id}
                                onClick={() => onSelectPatient(item.patient_id, item.id)}
                                className={cn(
                                    "p-5 cursor-pointer transition-all hover:bg-[#FDFCFB]",
                                    selectedAppointmentId === item.id
                                        ? "bg-[#FFF8F0] border-l-4 border-[#FFCDA2]"
                                        : "border-l-4 border-transparent"
                                )}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className={cn(
                                        "font-bold truncate max-w-[180px]",
                                        selectedAppointmentId === item.id ? "text-[#2D2D2D]" : "text-[#4A4A4A]"
                                    )}>
                                        {item.patient_name}
                                    </h3>
                                    <span className="text-xs font-bold text-[#B8A99A] whitespace-nowrap">
                                        {formatTime(item.appointment_time)}
                                    </span>
                                </div>

                                <div className="flex items-center gap-2 mb-3">
                                    <span className={cn(
                                        "px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider font-bold",
                                        item.status === 'arrived' ? "bg-[#FFCDA2]/20 text-[#FF9B85]" :
                                            item.status === 'in_progress' ? "bg-[#7FB685]/20 text-[#5a8a60]" :
                                                "bg-[#B8A99A]/10 text-[#B8A99A]"
                                    )}>
                                        {item.status.replace('_', ' ')}
                                    </span>
                                    {item.triage_priority === 'urgent' && (
                                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-[10px] uppercase tracking-wider font-bold flex items-center gap-1">
                                            <AlertTriangle size={10} /> Urgent
                                        </span>
                                    )}
                                </div>

                                <p className="text-xs text-[#B8A99A] truncate">
                                    {item.reason_for_visit || 'Routine checkup'}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
