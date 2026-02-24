"use client"

import { use } from "react"
import dynamic from "next/dynamic"
import { Loader2 } from "lucide-react"

const PatientEMRChart = dynamic(() => import("@/components/patients/PatientEMRChart").then(mod => mod.PatientEMRChart), {
    ssr: false,
    loading: () => (
        <div className="flex items-center justify-center h-screen w-full text-[#B8A99A]">
            <Loader2 className="animate-spin" size={32} />
            <span className="ml-3 font-medium text-lg">Loading Patient Chart...</span>
        </div>
    )
})

export default function PatientChartPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params)

    return (
        <main className="min-h-screen bg-[#FDFCFB]">
            <PatientEMRChart patientId={id} />
        </main>
    )
}
