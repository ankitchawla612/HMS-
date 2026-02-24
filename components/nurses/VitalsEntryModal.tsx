"use client"

import { useState } from "react"
import {
    X,
    Activity,
    Heart,
    Thermometer,
    Wind,
    Scale,
    Save
} from "lucide-react"
import { recordVitals } from "@/lib/data/supabase-queries"
import { toast } from "sonner"
import { useAuth } from "@/context/AuthContext"

interface VitalsEntryModalProps {
    isOpen: boolean
    onClose: () => void
    patientId: string
    patientName: string
    onVitalsRecorded?: () => void
}

export function VitalsEntryModal({ isOpen, onClose, patientId, patientName, onVitalsRecorded }: VitalsEntryModalProps) {
    const { user } = useAuth()
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Vitals State
    const [bpSystolic, setBpSystolic] = useState("")
    const [bpDiastolic, setBpDiastolic] = useState("")
    const [pulse, setPulse] = useState("")
    const [temp, setTemp] = useState("")
    const [spo2, setSpo2] = useState("")
    const [respiratoryRate, setRespiratoryRate] = useState("")
    const [weight, setWeight] = useState("")
    const [height, setHeight] = useState("")

    const handleSaveVitals = async () => {
        if (!bpSystolic && !pulse && !temp) {
            toast.error("Please enter at least one vital sign")
            return
        }

        setIsSubmitting(true)
        try {
            await recordVitals({
                patient_id: patientId,
                recorded_by: user?.id,
                bp_systolic: bpSystolic ? parseInt(bpSystolic) : null,
                bp_diastolic: bpDiastolic ? parseInt(bpDiastolic) : null,
                pulse: pulse ? parseInt(pulse) : null,
                temp: temp ? parseFloat(temp) : null,
                spo2: spo2 ? parseInt(spo2) : null,
                resp_rate: respiratoryRate ? parseInt(respiratoryRate) : null,
                weight: weight ? parseFloat(weight) : null,
                height: height ? parseFloat(height) : null,
                recorded_at: new Date().toISOString()
            })

            toast.success("Vitals recorded successfully")
            if (onVitalsRecorded) onVitalsRecorded()
            onClose()

            // Reset form
            setBpSystolic("")
            setBpDiastolic("")
            setPulse("")
            setTemp("")
            setSpo2("")
            setRespiratoryRate("")
            setWeight("")
            setHeight("")
        } catch (error) {
            console.error(error)
            toast.error("Failed to record vitals")
        } finally {
            setIsSubmitting(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-[#2D2D2D]/40 backdrop-blur-md animate-in fade-in duration-300"
                onClick={onClose}
            />

            {/* Modal Container */}
            <div className="relative w-full max-w-lg bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">

                {/* Header */}
                <div className="px-8 py-6 border-b border-[#B8A99A]/10 flex items-center justify-between bg-[#FDFCFB]">
                    <div>
                        <h2 className="text-xl font-serif font-bold text-[#2D2D2D]">Record Vitals</h2>
                        <p className="text-[10px] text-[#B8A99A] font-bold uppercase tracking-widest">
                            {patientName}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="h-10 w-10 rounded-full hover:bg-gray-100 flex items-center justify-center text-[#B8A99A] transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-8 space-y-6 bg-[#F9F7F5]">

                    {/* BP */}
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#B8A99A]/10">
                        <div className="flex items-center gap-2 mb-3">
                            <Heart size={16} className="text-rose-500" />
                            <span className="text-xs font-bold text-[#2D2D2D] uppercase">Blood Pressure</span>
                        </div>
                        <div className="flex gap-4 items-center">
                            <div className="flex-1">
                                <label className="text-[9px] font-bold text-[#B8A99A] uppercase tracking-wider block mb-1">Systolic</label>
                                <input
                                    type="number"
                                    value={bpSystolic}
                                    onChange={(e) => setBpSystolic(e.target.value)}
                                    className="w-full h-10 px-3 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-rose-200 outline-none font-bold text-sm"
                                    placeholder="120"
                                />
                            </div>
                            <span className="text-2xl text-[#B8A99A] font-light">/</span>
                            <div className="flex-1">
                                <label className="text-[9px] font-bold text-[#B8A99A] uppercase tracking-wider block mb-1">Diastolic</label>
                                <input
                                    type="number"
                                    value={bpDiastolic}
                                    onChange={(e) => setBpDiastolic(e.target.value)}
                                    className="w-full h-10 px-3 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-rose-200 outline-none font-bold text-sm"
                                    placeholder="80"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Pulse */}
                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#B8A99A]/10">
                            <div className="flex items-center gap-2 mb-3">
                                <Activity size={16} className="text-emerald-500" />
                                <span className="text-xs font-bold text-[#2D2D2D] uppercase">Pulse Rate</span>
                            </div>
                            <input
                                type="number"
                                value={pulse}
                                onChange={(e) => setPulse(e.target.value)}
                                className="w-full h-10 px-3 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-emerald-200 outline-none font-bold text-sm"
                                placeholder="72"
                            />
                            <span className="text-[9px] text-[#B8A99A] font-bold uppercase mt-1 block text-right">BPM</span>
                        </div>

                        {/* Temp */}
                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#B8A99A]/10">
                            <div className="flex items-center gap-2 mb-3">
                                <Thermometer size={16} className="text-amber-500" />
                                <span className="text-xs font-bold text-[#2D2D2D] uppercase">Temperature</span>
                            </div>
                            <input
                                type="number"
                                value={temp}
                                onChange={(e) => setTemp(e.target.value)}
                                className="w-full h-10 px-3 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-amber-200 outline-none font-bold text-sm"
                                placeholder="98.6"
                            />
                            <span className="text-[9px] text-[#B8A99A] font-bold uppercase mt-1 block text-right">°F</span>
                        </div>

                        {/* SpO2 */}
                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#B8A99A]/10">
                            <div className="flex items-center gap-2 mb-3">
                                <Wind size={16} className="text-blue-500" />
                                <span className="text-xs font-bold text-[#2D2D2D] uppercase">SpO2</span>
                            </div>
                            <input
                                type="number"
                                value={spo2}
                                onChange={(e) => setSpo2(e.target.value)}
                                className="w-full h-10 px-3 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-blue-200 outline-none font-bold text-sm"
                                placeholder="98"
                            />
                            <span className="text-[9px] text-[#B8A99A] font-bold uppercase mt-1 block text-right">%</span>
                        </div>

                        {/* Weight */}
                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#B8A99A]/10">
                            <div className="flex items-center gap-2 mb-3">
                                <Scale size={16} className="text-indigo-500" />
                                <span className="text-xs font-bold text-[#2D2D2D] uppercase">Weight</span>
                            </div>
                            <input
                                type="number"
                                value={weight}
                                onChange={(e) => setWeight(e.target.value)}
                                className="w-full h-10 px-3 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-indigo-200 outline-none font-bold text-sm"
                                placeholder="70"
                            />
                            <span className="text-[9px] text-[#B8A99A] font-bold uppercase mt-1 block text-right">kg</span>
                        </div>
                    </div>

                </div>

                {/* Footer */}
                <div className="px-8 py-6 bg-white border-t border-[#B8A99A]/10 flex justify-end gap-4">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 rounded-xl text-xs font-bold text-[#B8A99A] hover:bg-gray-50 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSaveVitals}
                        disabled={isSubmitting}
                        className="px-8 py-2.5 rounded-xl bg-[#2D2D2D] text-white text-xs font-bold shadow-xl shadow-[#2D2D2D]/20 hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100 flex items-center gap-2"
                    >
                        {isSubmitting ? "Saving..." : <> <Save size={16} /> Save Vitals </>}
                    </button>
                </div>

            </div>
        </div>
    )
}
