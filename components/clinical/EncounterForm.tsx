"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { FileText, Save, Mic, Pill } from "lucide-react"

export default function EncounterForm({ appointmentId }: { appointmentId: string }) {
    const [isRecording, setIsRecording] = useState(false)
    const { register, handleSubmit } = useForm()

    const onSubmit = (data: any) => {
        alert("Encounter Saved! (Mock)")
        console.log(data)
    }

    return (
        <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-foreground">Clinical Notes (SOAP)</h2>
                <button
                    type="button"
                    onClick={() => setIsRecording(!isRecording)}
                    className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-300 ${isRecording ? 'bg-red-50 text-red-600 ring-1 ring-red-200 animate-pulse' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
                >
                    <Mic className="h-3.5 w-3.5" />
                    {isRecording ? "Recording..." : "Dictate Note"}
                </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Chief Complaint & History</label>
                    <textarea
                        {...register("history")}
                        rows={4}
                        className="w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all duration-200 resize-none"
                        placeholder="Patient complains of..."
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Diagnosis (ICD-10)</label>
                    <div className="relative">
                        <input
                            {...register("diagnosis")}
                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all duration-200"
                            placeholder="Type to search ICD codes..."
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-muted-foreground">e-Prescription</label>
                        <button type="button" className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors">+ Add Medication</button>
                    </div>
                    <div className="rounded-lg border border-dashed border-border/60 bg-muted/20 p-8 text-center transition-all hover:bg-muted/30">
                        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-background shadow-sm">
                            <Pill className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <p className="text-xs font-medium text-muted-foreground">No medications added yet</p>
                    </div>
                </div>

                <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-serif font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg"
                >
                    <Save className="h-4 w-4" />
                    Finalize Encounter
                </button>
            </form>
        </div>
    )
}
