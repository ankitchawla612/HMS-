"use client"

import { useState } from "react"
import { Dialog } from "@/components/ui/Dialog"
import { Activity, AlertTriangle, ShieldAlert } from "lucide-react"

interface SmartTriageModalProps {
    isOpen: boolean
    onClose: () => void
}

export default function SmartTriageModal({ isOpen, onClose }: SmartTriageModalProps) {
    const [symptoms, setSymptoms] = useState("")
    const [vitals, setVitals] = useState({
        bp_systolic: "",
        bp_diastolic: "",
        pulse: "",
        spo2: "",
        temp: ""
    })

    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [triageResult, setTriageResult] = useState<{ priority: string, suggested_alerts: any[] } | null>(null)

    const handleVitalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setVitals(prev => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const analyzeIntake = async () => {
        setIsAnalyzing(true)
        setTriageResult(null)

        try {
            const parsedVitals = {
                bp_systolic: vitals.bp_systolic ? Number(vitals.bp_systolic) : undefined,
                bp_diastolic: vitals.bp_diastolic ? Number(vitals.bp_diastolic) : undefined,
                pulse: vitals.pulse ? Number(vitals.pulse) : undefined,
                spo2: vitals.spo2 ? Number(vitals.spo2) : undefined,
                temp: vitals.temp ? Number(vitals.temp) : undefined,
            }

            const res = await fetch('/api/clinical/triage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    symptoms,
                    vitals: parsedVitals
                })
            })

            const data = await res.json()
            if (data.success) {
                setTriageResult(data)
            }
        } catch (error) {
            console.error("Failed to analyze triage", error)
        } finally {
            setIsAnalyzing(false)
        }
    }

    const handleSaveIntake = () => {
        // In a full implementation, this would save to triage_entries or opd_queue table
        // For this phase, we demonstrate the AI CDSS triage and then close.
        onClose()
    }

    return (
        <Dialog
            isOpen={isOpen}
            onClose={onClose}
            title="Smart Clinical Intake & Triage"
            description="Enter patient vitals and chief complaints. AI CDSS will suggest priority and flag risks."
            size="lg"
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">

                {/* Left Column: Input Form */}
                <div className="space-y-4 border-r border-[#E2D9D0] pr-6">
                    <div>
                        <label className="block text-xs font-bold text-[#5C5C5C] uppercase tracking-wider mb-2">Chief Complaint & Symptoms</label>
                        <textarea
                            className="w-full bg-[#F5F2F0] border-none rounded-xl p-4 text-[#2D2D2D] text-sm focus:ring-2 focus:ring-[#7FB685] transition-all resize-none h-32"
                            placeholder="e.g. Patient complains of severe chest pain radiating to left arm, shortness of breath..."
                            value={symptoms}
                            onChange={(e) => setSymptoms(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-[#5C5C5C] uppercase tracking-wider mb-2">Vital Signs</label>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <span className="text-[10px] text-[#B8A99A] uppercase tracking-wider font-bold">BP (Sys/Dia)</span>
                                <div className="flex gap-2">
                                    <input type="number" name="bp_systolic" value={vitals.bp_systolic} onChange={handleVitalChange} placeholder="120" className="w-full bg-[#F5F2F0] border-none rounded-lg p-2 text-sm text-center" />
                                    <span className="text-[#B8A99A] pt-2">/</span>
                                    <input type="number" name="bp_diastolic" value={vitals.bp_diastolic} onChange={handleVitalChange} placeholder="80" className="w-full bg-[#F5F2F0] border-none rounded-lg p-2 text-sm text-center" />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <span className="text-[10px] text-[#B8A99A] uppercase tracking-wider font-bold">Heart Rate (BPM)</span>
                                <input type="number" name="pulse" value={vitals.pulse} onChange={handleVitalChange} placeholder="72" className="w-full bg-[#F5F2F0] border-none rounded-lg p-2 text-sm text-center" />
                            </div>
                            <div className="space-y-1">
                                <span className="text-[10px] text-[#B8A99A] uppercase tracking-wider font-bold">SpO2 (%)</span>
                                <input type="number" name="spo2" value={vitals.spo2} onChange={handleVitalChange} placeholder="98" className="w-full bg-[#F5F2F0] border-none rounded-lg p-2 text-sm text-center" />
                            </div>
                            <div className="space-y-1">
                                <span className="text-[10px] text-[#B8A99A] uppercase tracking-wider font-bold">Temp (°C)</span>
                                <input type="number" name="temp" value={vitals.temp} onChange={handleVitalChange} placeholder="37.0" className="w-full bg-[#F5F2F0] border-none rounded-lg p-2 text-sm text-center" />
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={analyzeIntake}
                        disabled={isAnalyzing || (!symptoms && !vitals.bp_systolic && !vitals.pulse)}
                        className="w-full mt-4 flex items-center justify-center gap-2 bg-[#2D2D2D] text-white py-3 rounded-xl font-bold text-sm hover:bg-black transition-all disabled:opacity-50"
                    >
                        <Activity className="h-4 w-4" />
                        {isAnalyzing ? "Analyzing..." : "Analyze with AI CDSS"}
                    </button>
                </div>

                {/* Right Column: AI Analysis Results */}
                <div className="space-y-4">
                    <label className="block text-xs font-bold text-[#5C5C5C] uppercase tracking-wider mb-2">AI Assessment Details</label>

                    {!triageResult && !isAnalyzing && (
                        <div className="h-full flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-[#E2D9D0] rounded-xl bg-[#FDFCFB]">
                            <Activity className="h-8 w-8 text-[#E2D9D0] mb-3" />
                            <p className="text-sm font-bold text-[#B8A99A]">Awaiting Data</p>
                            <p className="text-xs text-[#B8A99A] mt-1">Enter patient vitals and symptoms, then click analyze to see AI triage suggestions.</p>
                        </div>
                    )}

                    {isAnalyzing && (
                        <div className="h-full flex flex-col items-center justify-center space-y-4">
                            <div className="h-8 w-8 rounded-full border-4 border-[#7FB685] border-t-transparent animate-spin"></div>
                            <p className="text-sm text-[#7FB685] font-bold animate-pulse">Computing Risk Score...</p>
                        </div>
                    )}

                    {triageResult && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                            {/* Priority Badge */}
                            <div className={`p-4 rounded-xl flex items-center justify-between border ${triageResult.priority === 'Emergency' ? 'bg-[#FFF0F0] border-[#FFB3B3] text-[#D93030]' :
                                    triageResult.priority === 'Urgent' ? 'bg-[#FFF8F0] border-[#FFCDA2] text-[#D97706]' :
                                        'bg-[#F2FCE2] border-[#7FB685]/50 text-[#3C8A4F]'
                                }`}>
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider opacity-70">Suggested Triage Priority</p>
                                    <h4 className="text-2xl font-black">{triageResult.priority}</h4>
                                </div>
                                {triageResult.priority === 'Emergency' && <ShieldAlert className="h-8 w-8" />}
                            </div>

                            {/* CDSS Alerts List */}
                            {triageResult.suggested_alerts.length > 0 ? (
                                <div className="space-y-3">
                                    <p className="text-xs font-bold text-[#5C5C5C] uppercase tracking-wider">Clinical Alerts Triggered</p>
                                    {triageResult.suggested_alerts.map((alert: any, i: number) => (
                                        <div key={i} className={`p-3 rounded-lg border flex gap-3 ${alert.severity === 'Critical' ? 'bg-white border-[#D93030] text-[#D93030]' :
                                                alert.severity === 'High' ? 'bg-white border-[#FF9900] text-[#D97706]' :
                                                    'bg-white border-[#B8A99A] text-[#2D2D2D]'
                                            }`}>
                                            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                                            <div>
                                                <p className="font-bold text-sm">{alert.type}</p>
                                                <p className="text-xs opacity-80 mt-1 leading-relaxed">{alert.message}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-4 rounded-xl bg-[#FDFCFB] border border-[#E2D9D0] text-center">
                                    <p className="text-sm font-bold text-[#7FB685]">No critical alerts detected.</p>
                                    <p className="text-xs text-[#B8A99A] mt-1">Patient vitals and symptoms appear stable.</p>
                                </div>
                            )}

                        </div>
                    )}
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-[#E2D9D0]">
                <button onClick={onClose} className="px-5 py-2.5 rounded-xl text-sm font-bold text-[#5C5C5C] hover:bg-[#F5F2F0] transition-colors">Cancel</button>
                <button
                    onClick={handleSaveIntake}
                    className="px-6 py-2.5 rounded-xl bg-[#7FB685] text-white text-sm font-bold hover:bg-[#6CA573] transition-colors shadow-sm disabled:opacity-50"
                    disabled={!triageResult}
                >
                    Route Patient to Queue
                </button>
            </div>
        </Dialog>
    )
}
