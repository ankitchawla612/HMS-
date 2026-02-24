"use client"

import { useState, useEffect } from "react"
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd"
import { Clock, ShieldAlert, FileText, User, AlertTriangle, Activity } from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
import { toast } from "sonner"

// Acuity Levels (ESI 1-5) mapped to columns
const COLUMNS = [
    { id: "Resuscitation", title: "Resuscitation (ESI-1)", color: "bg-red-500/10 border-red-500/20", headerText: "text-red-600" },
    { id: "Emergent", title: "Emergent (ESI-2)", color: "bg-[#FF9B85]/10 border-[#FF9B85]/20", headerText: "text-[#FF9B85]" },
    { id: "Urgent", title: "Urgent (ESI-3)", color: "bg-[#FFCDA2]/10 border-[#FFCDA2]/20", headerText: "text-[#D98A44]" },
    { id: "Non-Urgent", title: "Non-Urgent (ESI-4/5)", color: "bg-[#7FB685]/10 border-[#7FB685]/20", headerText: "text-[#5A8A60]" },
]

interface PatientCard {
    id: string; // encounter id
    patient_id: string;
    patient_name: string;
    triage_level: string; // "Resuscitation", "Emergent", etc
    chief_complaint: string;
    arrival_time: string;
    age: number | string;
    gender: string;
    ews_score?: number;
}

export default function TriageBoard() {
    const [cards, setCards] = useState<PatientCard[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchTriageQueue()

        // Realtime subscription to ER encounters
        const channel = supabase.channel('er_triage')
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'encounters', filter: 'department_id=eq.b5e32a67-4e01-443b-81d3-61fcbdc0bed1' }, // Cardiology/ER
                () => {
                    fetchTriageQueue()
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [])

    const calculateAge = (dob: string | null) => {
        if (!dob) return '?'
        const diff = Date.now() - new Date(dob).getTime()
        const ageDT = new Date(diff)
        return Math.abs(ageDT.getUTCFullYear() - 1970)
    }

    const fetchTriageQueue = async () => {
        setLoading(true)
        try {
            // Find the Emergency Department ID - hardcoding for this demo or assuming we fetch it
            // Assuming we are just pulling active encounters that haven't been discharged
            const { data, error } = await supabase
                .from('encounters')
                .select(`
                    id,
                    patient_id,
                    chief_complaint,
                    created_at,
                    triage_level,
                    status,
                    patients ( full_name, dob, gender )
                `)
                .in('status', ['triage', 'in_progress', 'waiting'])
                .order('created_at', { ascending: false })

            if (error) throw error

            const formattedCards: PatientCard[] = ((data as any[]) || []).map((enc: any) => ({
                id: enc.id,
                patient_id: enc.patient_id,
                patient_name: (enc.patients as any)?.full_name || 'Unknown',
                triage_level: enc.triage_level || 'Non-Urgent', // default fallback
                chief_complaint: enc.chief_complaint || 'Pending Triage',
                arrival_time: enc.created_at,
                age: calculateAge((enc.patients as any)?.dob),
                gender: (enc.patients as any)?.gender || 'U',
                // Mocking an EWS score occasionally for ESI-1/2
                ews_score: (enc.triage_level === 'Resuscitation' || enc.triage_level === 'Emergent') ? Math.floor(Math.random() * 5) + 5 : undefined
            }))

            setCards(formattedCards)
        } catch (err: any) {
            console.error("Error fetching ER data:", err)
            toast.error("Failed to load ER Triage Board")
        } finally {
            setLoading(false)
        }
    }

    const onDragEnd = async (result: DropResult) => {
        const { destination, source, draggableId } = result

        if (!destination) return

        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) {
            return
        }

        const newTriageLevel = destination.droppableId

        // Optimistic UI Update
        const updatedCards = cards.map(c =>
            c.id === draggableId ? { ...c, triage_level: newTriageLevel } : c
        )
        setCards(updatedCards)

        // Database Update
        try {
            const { error } = await supabase
                .from('encounters')
                // @ts-ignore
                .update({ triage_level: newTriageLevel })
                .eq('id', draggableId)

            if (error) throw error
            toast.success(`Patient moved to ${newTriageLevel}`)
        } catch (err: any) {
            console.error("Failed to update triage level:", err)
            toast.error("Failed to transition patient.")
            fetchTriageQueue() // Revert UI
        }
    }

    const getWaitTime = (isoString: string) => {
        const diffMs = Date.now() - new Date(isoString).getTime()
        const diffMins = Math.floor(diffMs / 60000)
        if (diffMins < 60) return `${diffMins}m`
        const hrs = Math.floor(diffMins / 60)
        const mins = diffMins % 60
        return `${hrs}h ${mins}m`
    }

    if (loading && cards.length === 0) {
        return <div className="h-64 flex items-center justify-center text-[#B8A99A]">Loading Triage Board...</div>
    }

    return (
        <div className="w-full overflow-x-auto pb-4">
            <DragDropContext onDragEnd={onDragEnd}>
                <div className="flex gap-6 min-w-max h-[calc(100vh-320px)] min-h-[600px]">

                    {COLUMNS.map(column => {
                        const columnCards = cards.filter(c => c.triage_level === column.id)

                        return (
                            <div key={column.id} className="w-[340px] flex flex-col shrink-0">
                                {/* Column Header */}
                                <div className={cn("p-4 mb-4 rounded-2xl border bg-white shadow-sm flex items-center justify-between", column.color)}>
                                    <h3 className={cn("font-bold", column.headerText)}>{column.title}</h3>
                                    <span className="px-2.5 py-1 bg-white/50 rounded-full text-xs font-bold text-black/50">
                                        {columnCards.length}
                                    </span>
                                </div>

                                {/* Droppable Area */}
                                <Droppable droppableId={column.id}>
                                    {(provided, snapshot) => (
                                        <div
                                            ref={provided.innerRef}
                                            {...provided.droppableProps}
                                            className={cn(
                                                "flex-1 rounded-3xl p-3 border-2 border-dashed transition-colors overflow-y-auto space-y-3",
                                                snapshot.isDraggingOver ? "border-[#FFCDA2] bg-[#FFCDA2]/5" : "border-[#B8A99A]/20 bg-[#FDFCFB]"
                                            )}
                                        >
                                            {columnCards.map((card, index) => (
                                                <Draggable key={card.id} draggableId={card.id} index={index}>
                                                    {(provided, snapshot) => (
                                                        <div
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            className={cn(
                                                                "bg-white p-4 rounded-2xl border shadow-sm transition-all",
                                                                snapshot.isDragging ? "shadow-xl border-[#FFCDA2] rotate-2 scale-105" : "border-[#B8A99A]/10 hover:border-[#B8A99A]/30 hover:shadow-md"
                                                            )}
                                                            style={{
                                                                ...provided.draggableProps.style,
                                                            }}
                                                        >
                                                            {/* Card Header: Patient & Wait time */}
                                                            <div className="flex items-start justify-between mb-3">
                                                                <div>
                                                                    <h4 className="font-bold text-[#2D2D2D] line-clamp-1">{card.patient_name}</h4>
                                                                    <div className="flex items-center gap-2 mt-1 text-[11px] font-bold text-[#B8A99A] uppercase tracking-wider">
                                                                        <span>{card.age}y {card.gender}</span>
                                                                        <span>•</span>
                                                                        <span>MRN {card.patient_id.split('-')[0].substring(0, 6)}</span>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-1 text-xs font-bold bg-[#FDFCFB] px-2 py-1 rounded-lg text-[#4A4A4A] border border-[#B8A99A]/10">
                                                                    <Clock size={12} className="text-[#B8A99A]" />
                                                                    {getWaitTime(card.arrival_time)}
                                                                </div>
                                                            </div>

                                                            {/* Chief Complaint */}
                                                            <div className="bg-[#FFF8F0] p-3 rounded-xl mb-3 border border-[#FFCDA2]/20">
                                                                <p className="text-sm font-medium text-[#D98A44] leading-snug line-clamp-2">
                                                                    "{card.chief_complaint}"
                                                                </p>
                                                            </div>

                                                            {/* Metrics/Badges */}
                                                            <div className="flex items-center justify-between mt-4 pb-1">
                                                                {card.ews_score && card.ews_score > 6 ? (
                                                                    <div className="flex items-center gap-1.5 px-2 py-1 bg-red-50 text-red-600 rounded-md text-[10px] font-bold uppercase tracking-widest">
                                                                        <AlertTriangle size={12} /> NEWS: {card.ews_score}
                                                                    </div>
                                                                ) : (
                                                                    <div className="flex items-center gap-1.5 px-2 py-1 bg-[#FDFCFB] text-[#B8A99A] rounded-md text-[10px] font-bold uppercase tracking-widest">
                                                                        <Activity size={12} /> Standard Vitals
                                                                    </div>
                                                                )}

                                                                <button className="text-[#B8A99A] hover:text-[#2D2D2D] transition-colors">
                                                                    <FileText size={16} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                            </div>
                        )
                    })}
                </div>
            </DragDropContext>
        </div>
    )
}
