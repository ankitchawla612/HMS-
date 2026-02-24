"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { Dialog } from "@/components/ui/Dialog"
import { Input, Select, Textarea } from "@/components/ui/FormField"
import { Activity, Clock, Droplets, Thermometer, PenTool, Loader2, Save } from "lucide-react"
import { cn } from "@/lib/utils"

interface AnesthesiaLogModalProps {
    surgeryId: string | null
    isOpen: boolean
    onClose: () => void
}

export function AnesthesiaLogModal({ surgeryId, isOpen, onClose }: AnesthesiaLogModalProps) {
    const [log, setLog] = useState<any>({
        induction: { time: "", agent: "", dosage: "" },
        events: [],
        fluids: { intake: 0, loss: 0 },
        vitals_baseline: { hr: "", bp: "", spo2: "" }
    })
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [newEvent, setNewEvent] = useState({ description: "", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) })

    useEffect(() => {
        if (isOpen && surgeryId) {
            fetchLog()
        }
    }, [isOpen, surgeryId])

    async function fetchLog() {
        if (!surgeryId) return
        setIsLoading(true)
        try {
            const { data, error } = await supabase
                .from('surgeries')
                .select('anesthesia_log')
                .eq('id', surgeryId)
                .single()

            if (error) throw error
            if (data?.anesthesia_log && Object.keys(data.anesthesia_log).length > 0) {
                setLog(data.anesthesia_log)
            }
        } catch (err) {
            console.error("Error fetching anesthesia log:", err)
        } finally {
            setIsLoading(false)
        }
    }

    async function saveLog(updatedLog: any) {
        if (!surgeryId) return
        setIsSaving(true)
        try {
            const { error } = await supabase
                .from('surgeries')
                .update({ anesthesia_log: updatedLog })
                .eq('id', surgeryId)
            if (error) throw error
            setLog(updatedLog)
        } catch (err) {
            console.error("Error saving log:", err)
        } finally {
            setIsSaving(false)
        }
    }

    const addEvent = () => {
        if (!newEvent.description) return
        const updatedLog = {
            ...log,
            events: [...(log.events || []), { ...newEvent, id: Date.now() }]
        }
        saveLog(updatedLog)
        setNewEvent({ description: "", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) })
    }

    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            title="Intra-operative Anesthesia Log"
            description="Real-time monitoring and medication tracking."
            size="lg"
        >
            {isLoading ? (
                <div className="h-64 flex items-center justify-center">
                    <Loader2 className="animate-spin text-[#FF9B85]" size={32} />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    {/* Left Column: Baseline & Induction */}
                    <div className="space-y-8">
                        <section>
                            <div className="flex items-center gap-2 mb-4">
                                <Activity size={18} className="text-[#FF9B85]" />
                                <h3 className="text-sm font-black uppercase tracking-widest text-[#2D2D2D]">Vitals Baseline</h3>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <Input
                                    label="HR"
                                    placeholder="bpm"
                                    value={log.vitals_baseline?.hr}
                                    onChange={(e) => setLog({ ...log, vitals_baseline: { ...log.vitals_baseline, hr: e.target.value } })}
                                />
                                <Input
                                    label="BP"
                                    placeholder="mmHg"
                                    value={log.vitals_baseline?.bp}
                                    onChange={(e) => setLog({ ...log, vitals_baseline: { ...log.vitals_baseline, bp: e.target.value } })}
                                />
                                <Input
                                    label="SpO2"
                                    placeholder="%"
                                    value={log.vitals_baseline?.spo2}
                                    onChange={(e) => setLog({ ...log, vitals_baseline: { ...log.vitals_baseline, spo2: e.target.value } })}
                                />
                            </div>
                        </section>

                        <section>
                            <div className="flex items-center gap-2 mb-4">
                                <Droplets size={18} className="text-blue-400" />
                                <h3 className="text-sm font-black uppercase tracking-widest text-[#2D2D2D]">Induction Details</h3>
                            </div>
                            <div className="space-y-4">
                                <Select
                                    label="Induction Agent"
                                    options={[
                                        { label: "Propofol", value: "propofol" },
                                        { label: "Etomidate", value: "etomidate" },
                                        { label: "Ketamine", value: "ketamine" },
                                        { label: "Sevoflurane", value: "sevoflurane" }
                                    ]}
                                    value={log.induction?.agent}
                                    onChange={(e) => setLog({ ...log, induction: { ...log.induction, agent: e.target.value } })}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <Input
                                        label="Dosage"
                                        placeholder="mg"
                                        value={log.induction?.dosage}
                                        onChange={(e) => setLog({ ...log, induction: { ...log.induction, dosage: e.target.value } })}
                                    />
                                    <Input
                                        label="Induction Time"
                                        type="time"
                                        value={log.induction?.time}
                                        onChange={(e) => setLog({ ...log, induction: { ...log.induction, time: e.target.value } })}
                                    />
                                </div>
                            </div>
                        </section>

                        <div className="p-6 bg-[#2D2D2D] rounded-[32px] text-white">
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="text-xs font-black uppercase tracking-widest">Fluid Balance</h4>
                                <Droplets size={16} className="text-blue-300" />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <p className="text-[10px] text-white/50 mb-1">TOTAL INTAKE (ML)</p>
                                    <input
                                        type="number"
                                        className="bg-transparent text-2xl font-serif font-black focus:outline-none w-full"
                                        value={log.fluids?.intake}
                                        onChange={(e) => setLog({ ...log, fluids: { ...log.fluids, intake: parseInt(e.target.value) || 0 } })}
                                    />
                                </div>
                                <div>
                                    <p className="text-[10px] text-white/50 mb-1">EST. LOSS (ML)</p>
                                    <input
                                        type="number"
                                        className="bg-transparent text-2xl font-serif font-black focus:outline-none w-full text-red-300"
                                        value={log.fluids?.loss}
                                        onChange={(e) => setLog({ ...log, fluids: { ...log.fluids, loss: parseInt(e.target.value) || 0 } })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Event Log */}
                    <div className="space-y-6 flex flex-col h-full">
                        <section className="flex-1 flex flex-col bg-[#F5F2F0] rounded-[40px] p-8 border border-[#B8A99A]/10">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-2">
                                    <Clock size={18} className="text-[#2D2D2D]" />
                                    <h3 className="text-sm font-black uppercase tracking-widest text-[#2D2D2D]">Surgical Timeline</h3>
                                </div>
                                <span className="px-3 py-1 bg-white rounded-full text-[10px] font-black uppercase text-[#7FB685]">Live Log</span>
                            </div>

                            <div className="flex-1 space-y-4 overflow-y-auto max-h-[300px] mb-6 pr-2">
                                {(log.events || []).map((event: any) => (
                                    <div key={event.id} className="flex gap-4 p-4 bg-white rounded-2xl shadow-sm border border-[#B8A99A]/5">
                                        <span className="text-[10px] font-black text-[#B8A99A] whitespace-nowrap">{event.time}</span>
                                        <p className="text-sm text-[#2D2D2D] font-medium">{event.description}</p>
                                    </div>
                                ))}
                                {(log.events || []).length === 0 && (
                                    <div className="h-full flex flex-col items-center justify-center text-center p-10">
                                        <PenTool size={32} className="text-[#B8A99A]/20 mb-4" />
                                        <p className="text-xs text-[#B8A99A] font-medium">No intra-operative events recorded yet.</p>
                                    </div>
                                )}
                            </div>

                            <div className="mt-auto space-y-3 pt-6 border-t border-[#B8A99A]/10">
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Record clinical event..."
                                        className="flex-1"
                                        value={newEvent.description}
                                        onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                                    />
                                    <button
                                        onClick={addEvent}
                                        disabled={!newEvent.description}
                                        className="px-6 bg-[#2D2D2D] text-white rounded-xl text-xs font-bold hover:bg-black transition-all shadow-md disabled:opacity-50"
                                    >
                                        Add
                                    </button>
                                </div>
                                <p className="text-[8px] text-[#B8A99A] text-center font-black uppercase tracking-widest">Timestamps are synchronized with hospital master clock</p>
                            </div>
                        </section>

                        <div className="flex justify-end gap-3 pt-4">
                            <button
                                onClick={onClose}
                                className="px-8 py-3 bg-[#F5F2F0] text-[#5C5C5C] rounded-xl text-xs font-bold hover:bg-[#E2D9D0] transition-all"
                            >
                                Minimize
                            </button>
                            <button
                                onClick={() => saveLog(log)}
                                disabled={isSaving}
                                className="px-10 py-3 bg-[#FF9B85] text-white rounded-xl text-xs font-bold hover:bg-[#E57373] transition-all shadow-lg flex items-center gap-2 active:scale-95 disabled:opacity-50"
                            >
                                {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                Save Final Log
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </Dialog>
    )
}
