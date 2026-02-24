"use client"

import { useState } from "react"
import PatientQueue from "@/components/opd/PatientQueue"
import ClinicalWorkspace from "@/components/opd/ClinicalWorkspace"
import SmartTriageModal from "@/components/opd/SmartTriageModal"

export default function OPDPage() {
    const [isIntakeOpen, setIsIntakeOpen] = useState(false)
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null)
    const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null)

    const handleSelectPatient = (patientId: string, appointmentId: string) => {
        setSelectedPatientId(patientId)
        setSelectedAppointmentId(appointmentId)
    }

    const handleNoteSaved = () => {
        // Clear selection down the line or keep it to review
        setSelectedPatientId(null)
        setSelectedAppointmentId(null)
    }

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)] max-w-[1600px] mx-auto gap-6 pb-6">
            <div className="flex items-center justify-between shrink-0">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight text-[#2D2D2D]">OPD Clinical Workspace</h1>
                    <p className="text-[#B8A99A] mt-1 font-sans">Command center for outpatient consultations and SOAP charting.</p>
                </div>
                <button
                    onClick={() => setIsIntakeOpen(true)}
                    className="rounded-xl bg-[#2D2D2D] px-6 py-3 text-sm font-bold text-[#FDFCFB] hover:bg-black transition-all shadow-md"
                >
                    + New Clinical Intake
                </button>
            </div>

            <SmartTriageModal
                isOpen={isIntakeOpen}
                onClose={() => setIsIntakeOpen(false)}
            />

            {/* Split Pane Layout */}
            <div className="flex flex-1 gap-6 min-h-0">
                {/* Left Pane: Queue (30%) */}
                <div className="w-[380px] shrink-0 h-full">
                    <PatientQueue
                        onSelectPatient={handleSelectPatient}
                        selectedAppointmentId={selectedAppointmentId || undefined}
                    />
                </div>

                {/* Right Pane: Clinical Workspace (70%) */}
                <div className="flex-1 min-w-0 h-full">
                    <ClinicalWorkspace
                        patientId={selectedPatientId || ''}
                        appointmentId={selectedAppointmentId || ''}
                        onNoteSaved={handleNoteSaved}
                    />
                </div>
            </div>
        </div>
    )
}
