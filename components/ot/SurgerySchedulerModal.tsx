"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { Dialog } from "@/components/ui/Dialog"
import { Input, Select } from "@/components/ui/FormField"
import { Calendar, Users, Home, Activity, Loader2 } from "lucide-react"

interface SurgerySchedulerModalProps {
    isOpen: boolean
    onClose: () => void
    onScheduled?: () => void
}

export function SurgerySchedulerModal({ isOpen, onClose, onScheduled }: SurgerySchedulerModalProps) {
    const [patients, setPatients] = useState<any[]>([])
    const [surgeons, setSurgeons] = useState<any[]>([])
    const [anesthetists, setAnesthetists] = useState<any[]>([])
    const [rooms, setRooms] = useState<any[]>([])

    const [isLoading, setIsLoading] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const [formData, setFormData] = useState({
        patient_id: "",
        surgeon_id: "",
        anesthetist_id: "",
        room_id: "",
        procedure_name: "",
        scheduled_start: ""
    })

    useEffect(() => {
        if (isOpen) {
            fetchFormData()
        }
    }, [isOpen])

    async function fetchFormData() {
        setIsLoading(true)
        try {
            const [
                { data: patientsData },
                { data: doctorsData },
                { data: roomsData }
            ] = await Promise.all([
                supabase.from('patients').select('id, full_name').order('full_name'),
                supabase.from('doctors').select('id, name, specialty').order('name'),
                supabase.from('operating_theater_rooms').select('id, name').order('name')
            ])

            setPatients(patientsData || [])
            setSurgeons(doctorsData?.filter(d =>
                d.specialty?.toLowerCase().includes('surgeon') ||
                d.specialty?.toLowerCase().includes('cardio') ||
                d.specialty?.toLowerCase().includes('ortho')
            ) || [])
            setAnesthetists(doctorsData || []) // Usually all doctors can be anesthetists in mock, or filtered by specialty
            setRooms(roomsData || [])
        } catch (err) {
            console.error("Error fetching scheduler data:", err)
        } finally {
            setIsLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            // Get hospital_id from profile
            const { data: { user } } = await supabase.auth.getUser()
            if (!user?.id) throw new Error("Not authenticated")

            const { data: profile } = await supabase
                .from('profiles')
                .select('hospital_id')
                .eq('id', user.id)
                .single()

            if (!profile?.hospital_id) throw new Error("Hospital ID not found")

            const { error } = await supabase
                .from('surgeries')
                .insert({
                    ...formData,
                    hospital_id: profile.hospital_id,
                    status: 'Scheduled'
                })

            if (error) throw error

            if (onScheduled) onScheduled()
            onClose()
        } catch (err) {
            console.error("Error scheduling surgery:", err)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            title="Schedule New Surgery"
            description="Allocate staff and rooms for upcoming surgical procedures."
            size="md"
        >
            {isLoading ? (
                <div className="h-64 flex items-center justify-center">
                    <Loader2 className="animate-spin text-[#FF9B85]" size={32} />
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Select
                            label="Patient"
                            placeholder="Select Patient"
                            required
                            value={formData.patient_id}
                            onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                            options={patients.map(p => ({ label: p.full_name, value: p.id }))}
                        />

                        <Input
                            label="Procedure Name"
                            placeholder="e.g. Laparoscopic Appendectomy"
                            required
                            value={formData.procedure_name}
                            onChange={(e) => setFormData({ ...formData, procedure_name: e.target.value })}
                        />

                        <Select
                            label="Lead Surgeon"
                            placeholder="Select Surgeon"
                            required
                            value={formData.surgeon_id}
                            onChange={(e) => setFormData({ ...formData, surgeon_id: e.target.value })}
                            options={surgeons.map(d => ({ label: d.name, value: d.id }))}
                        />

                        <Select
                            label="Anesthetist"
                            placeholder="Select Anesthetist"
                            value={formData.anesthetist_id}
                            onChange={(e) => setFormData({ ...formData, anesthetist_id: e.target.value })}
                            options={anesthetists.map(d => ({ label: d.name, value: d.id }))}
                        />

                        <Select
                            label="OT Room"
                            placeholder="Select Room"
                            required
                            value={formData.room_id}
                            onChange={(e) => setFormData({ ...formData, room_id: e.target.value })}
                            options={rooms.map(r => ({ label: r.name, value: r.id }))}
                        />

                        <Input
                            label="Scheduled Start"
                            type="datetime-local"
                            required
                            value={formData.scheduled_start}
                            onChange={(e) => setFormData({ ...formData, scheduled_start: e.target.value })}
                        />
                    </div>

                    <div className="pt-6 border-t border-[#B8A99A]/10 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-3 bg-[#F5F2F0] text-[#5C5C5C] rounded-xl text-xs font-bold hover:bg-[#E2D9D0] transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-8 py-3 bg-[#2D2D2D] text-white rounded-xl text-xs font-bold hover:bg-black transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
                        >
                            {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Calendar size={14} />}
                            Confirm Schedule
                        </button>
                    </div>
                </form>
            )}
        </Dialog>
    )
}
