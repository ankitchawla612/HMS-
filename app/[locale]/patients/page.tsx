"use client"

import { PatientDirectory } from "@/components/patients/PatientDirectory"
import { PatientInsightsSidebar } from "@/components/patients/PatientInsightsSidebar"

export default function PatientsDashboard() {
    return (
        <div className="relative flex min-h-screen bg-[#FDFCFB]/50 transition-all duration-500 overflow-hidden">
            <div className="flex-1 p-8 overflow-y-auto">
                <div className="max-w-[1400px] mx-auto">
                    <PatientDirectory />
                </div>
            </div>
            {/* The Intelligence Tab on the Right */}
            <PatientInsightsSidebar />
        </div>
    )
}
