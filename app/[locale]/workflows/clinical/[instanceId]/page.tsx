"use client"

import { use } from "react"
import { PatientPathwayDetail } from "@/components/workflows/clinical/PatientPathwayDetail"

export default function PathwayDetailPage({ params }: { params: Promise<{ instanceId: string }> }) {
    const { instanceId } = use(params)
    return <PatientPathwayDetail instanceId={instanceId} />
}
